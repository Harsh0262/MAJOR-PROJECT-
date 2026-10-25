import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "25mb" }));

const analysisRateLimit = new Map<string, { count: number; windowStart: number }>();
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;

app.use("/api/analyze-scan", (req, res, next) => {
  const now = Date.now();
  const clientKey = req.ip || "unknown";
  const entry = analysisRateLimit.get(clientKey);

  if (!entry || now - entry.windowStart >= RATE_LIMIT_WINDOW_MS) {
    analysisRateLimit.set(clientKey, { count: 1, windowStart: now });
    return next();
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    return res.status(429).json({
      success: false,
      error: "Too many analysis requests. Please try again in a few minutes.",
    });
  }

  entry.count += 1;
  return next();
});

// Server-side Gemini AI Client
let aiClient: GoogleGenAI | null = null;
function getAIClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// Health endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// AI Diagnostic analysis route
app.post("/api/analyze-scan", async (req, res) => {
  try {
    const { imageBase64, mimeType = "image/png", modality = "XR Chest", clinicalNotes = "" } = req.body;

    if (imageBase64 !== undefined && typeof imageBase64 !== "string") {
      return res.status(400).json({ success: false, error: "imageBase64 must be a string." });
    }

    if (typeof imageBase64 === "string" && imageBase64.length > 20_000_000) {
      return res.status(413).json({ success: false, error: "The scan is too large. Maximum size is 15 MB." });
    }

    const supportedMimeTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
    if (imageBase64 && !supportedMimeTypes.has(mimeType)) {
      return res.status(415).json({
        success: false,
        error: "This file type is not supported yet. Upload a JPG, PNG, or WebP image.",
      });
    }

    const ai = getAIClient();
    const isOrthopedicXray = /\b(Leg|Knee)\b/i.test(modality);
    const reportGuidance = isOrthopedicXray
      ? "For this orthopedic radiograph, assess alignment, cortical integrity, joint spaces, osteophytes, soft-tissue swelling, and acute fracture or dislocation. Do not report chest or lung findings."
      : "Assess the relevant anatomy and do not infer findings outside the imaged body region.";

    const prompt = `You are MedVision AI, an expert AI radiology diagnostic engine.
Analyze this medical scan (${modality}). Clinical notes: "${clinicalNotes}".
${reportGuidance}
Provide a high-precision clinical analysis response in JSON format matching this structure:
{
  "finding": "Primary diagnostic finding appropriate for the imaged anatomy",
  "confidence": percentage number between 65.0 and 99.5 (e.g. 96.4),
  "severity": "Critical" | "High" | "Moderate" | "Mild" | "Normal",
  "affectedRegion": "Description of anatomical location (e.g., Right Lower Lobe, Left Apical Region, Perihilar Region)",
  "topPredictions": [
    {"condition": "Condition name", "confidence": percentage number},
    {"condition": "Condition name", "confidence": percentage number},
    {"condition": "Condition name", "confidence": percentage number},
    {"condition": "Condition name", "confidence": percentage number}
  ],
  "radiologistSummary": "Concise 2-3 sentence expert clinical analysis explaining key radiographical evidence (opacity, consolidation, bone density, border sharpness).",
  "recommendedAction": "Actionable next clinical steps (e.g., Follow-up CT in 48h, Antibiotic therapy, Immediate surgical consult)."
}`;

    if (ai && imageBase64) {
      const response = await ai.models.generateContent({
        model: "gemini-3.7-flash",
        contents: {
          parts: [
            {
              inlineData: {
                data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
                mimeType,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: "application/json",
          temperature: 0.2,
        },
      });

      if (response.text) {
        try {
          const parsed = JSON.parse(response.text.trim());
          return res.json({ success: true, data: parsed, isRealAI: true });
        } catch {
          // Fallback if parsing fails
        }
      }
    }

    // Smart fallback if no API key or image provided
    const sampleFindings = isOrthopedicXray ? [
      {
        finding: "No acute osseous abnormality",
        confidence: 91.8,
        severity: "Normal",
        affectedRegion: modality.toLowerCase().includes("knee") ? "Knee joint" : "Lower extremity",
        topPredictions: [
          { condition: "No acute osseous abnormality", confidence: 91.8 },
          { condition: "Mild degenerative change", confidence: 18.4 },
          { condition: "Soft-tissue swelling", confidence: 12.1 },
          { condition: "Occult fracture", confidence: 6.7 },
        ],
        radiologistSummary: `No acute fracture or dislocation is identified on this ${modality} study. Alignment and visible joint spaces are maintained, with no focal destructive osseous lesion or significant soft-tissue abnormality evident on the provided image.`,
        recommendedAction: "Correlate with point tenderness and clinical examination. If symptoms persist despite negative radiographs, consider follow-up imaging or MRI for occult injury.",
      },
    ] : [
      {
        finding: "Pneumonia",
        confidence: 96.4,
        severity: "Moderate",
        affectedRegion: "Right Lower Lobe (Consolidation)",
        topPredictions: [
          { condition: "Pneumonia", confidence: 96.4 },
          { condition: "Lung Opacity", confidence: 87.1 },
          { condition: "Infiltration", confidence: 72.3 },
          { condition: "Atelectasis", confidence: 21.4 },
        ],
        radiologistSummary: "Dense airspace consolidation with air bronchograms in the right lower lobe consistent with acute lobar pneumonia. Heart size and pulmonary vasculature are within normal limits.",
        recommendedAction: "Correlate with clinical markers (WBC, sputum culture). Initiate empirical antibiotic protocol and schedule follow-up XR in 2 weeks.",
      },
      {
        finding: "Lung Nodule",
        confidence: 87.1,
        severity: "High",
        affectedRegion: "Left Upper Lobe (Periphery)",
        topPredictions: [
          { condition: "Lung Nodule", confidence: 87.1 },
          { condition: "Granuloma", confidence: 64.2 },
          { condition: "Solitary Lesion", confidence: 45.8 },
          { condition: "Hamartoma", confidence: 18.2 },
        ],
        radiologistSummary: "Well-circumscribed 12mm solitary pulmonary nodule identified in the left upper lobe peripheral parenchyma. No calcification or cavitational changes detected.",
        recommendedAction: "High-resolution non-contrast chest CT recommended within 5 business days for volumetric analysis and Fleischner criteria classification.",
      },
      {
        finding: "Pleural Effusion",
        confidence: 81.5,
        severity: "Moderate",
        affectedRegion: "Left Costophrenic Angle",
        topPredictions: [
          { condition: "Pleural Effusion", confidence: 81.5 },
          { condition: "Atelectasis", confidence: 65.0 },
          { condition: "Costophrenic Blunting", confidence: 54.2 },
          { condition: "Pleural Thickening", confidence: 22.0 },
        ],
        radiologistSummary: "Blunting of the left costophrenic angle with meniscal sign indicating moderate pleural effusion. No mediastinal shift or pneumothorax identified.",
        recommendedAction: "Ultrasound-guided thoracentesis evaluation if clinically symptomatic. Monitor fluid status.",
      }
    ];

    const randomIndex = Math.floor(Math.random() * sampleFindings.length);
    res.json({
      success: true,
      data: sampleFindings[randomIndex],
      isRealAI: false,
      analysisMode: "demo",
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message || "Diagnostic failed" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`MedVision AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
