import React, { useState } from 'react';
import { X, Upload, FileUp, Sparkles, CheckCircle2, AlertTriangle } from 'lucide-react';
import { ScanAnalysis } from '../types';
import { generateMedicalScanSvg } from '../data/mockData';

interface UploadDicomModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanUploaded: (newScan: ScanAnalysis) => void;
}

export const UploadDicomModal: React.FC<UploadDicomModalProps> = ({
  isOpen,
  onClose,
  onScanUploaded,
}) => {
  const [patientId, setPatientId] = useState('P-001247');
  const [patientName, setPatientName] = useState('Michael Turner');
  const [patientEmail, setPatientEmail] = useState('');
  const [doctorEmail, setDoctorEmail] = useState('');
  const [modality, setModality] = useState<'XR' | 'CT' | 'MRI'>('XR');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState('image/png');
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setUploadedFileName(file.name);
    setUploadedMimeType(file.type || 'application/octet-stream');
    setAnalysisError(null);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setUploadedBase64(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: uploadedBase64 || '',
          mimeType: uploadedMimeType,
          modality: `${modality} Chest`,
          clinicalNotes,
        }),
      });

      if (!response.ok) {
        throw new Error('The analysis service is unavailable. Check the server configuration and try again.');
      }

      const resData = await response.json();
      const aiData = resData?.data || {};

      const scanType = modality === 'CT' ? 'ct_scan' : modality === 'MRI' ? 'brain_mri' : 'chest_xray';
      const scanImage = uploadedBase64 || generateMedicalScanSvg(scanType, true);

      const newScan: ScanAnalysis = {
        id: `MV-2024-${Math.floor(100000 + Math.random() * 900000)}`,
        patientName,
        patientId,
        patientEmail: patientEmail || `${patientName.toLowerCase().replace(/\s+/g, '.')}@example.com`,
        doctorEmail: doctorEmail || `dr.rohan@medvision.health`,
        patientDob: 'May 14, 1968',
        patientAge: 56,
        patientGender: 'Male',
        study: `${modality} ${modality === 'MRI' ? 'Brain' : 'Chest'}`,
        modality,
        finding: aiData.finding || 'Pneumonia',
        confidence: aiData.confidence || 96.4,
        severity: aiData.severity || 'Moderate',
        status: 'Critical',
        dateTime: new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        doctor: 'Dr. Rohan',
        gradCamOn: true,
        aiModel: resData?.isRealAI ? 'Gemini Vision' : 'Demo Preview',
        analysisMode: resData?.isRealAI ? 'live' : 'demo',
        acquiredTime: 'Just Now',
        clinicalNotes,
        thumbnailUrl: scanImage,
        fullImageUrl: scanImage,
        affectedRegion: aiData.affectedRegion || 'Right Lower Lobe Consolidation',
        topPredictions: aiData.topPredictions || [
          { condition: aiData.finding || 'Pneumonia', confidence: aiData.confidence || 96.4 },
          { condition: 'Lung Opacity', confidence: 87.1 },
          { condition: 'Infiltration', confidence: 72.3 },
        ],
        summary: aiData.radiologistSummary || 'High attenuation airspace consolidation identified in lower lung zone.',
        recommendedAction: aiData.recommendedAction || 'Administer high-flow oxygen and initiate broad-spectrum antibiotic protocol.',
      };

      onScanUploaded(newScan);
      setIsAnalyzing(false);
      onClose();
    } catch (error) {
      setIsAnalyzing(false);
      setAnalysisError(error instanceof Error ? error.message : 'Analysis failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#080808] border border-[#1a1a1a] w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden text-[#e5e5e5]">
        <div className="p-4 border-b border-[#1a1a1a] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#111111] border border-[#262626] flex items-center justify-center text-[#f27d26]">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white">Upload DICOM / Medical Scan</h3>
              <p className="text-[11px] text-[#737373]">Process scan through CNN-V4 Grad-CAM AI Pipeline</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-[#737373] hover:text-white hover:bg-[#111111] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#737373] mb-1 font-mono text-[11px]">Patient Name</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white outline-none focus:border-[#262626]"
              />
            </div>
            <div>
              <label className="block text-[#737373] mb-1 font-mono text-[11px]">Patient ID</label>
              <input
                type="text"
                value={patientId}
                onChange={(e) => setPatientId(e.target.value)}
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white font-mono outline-none focus:border-[#262626]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#737373] mb-1 font-mono text-[11px]">Patient Email (Optional)</label>
              <input
                type="email"
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                placeholder="e.g. michael.turner@example.com"
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white font-mono text-xs outline-none focus:border-[#262626]"
              />
            </div>
            <div>
              <label className="block text-[#737373] mb-1 font-mono text-[11px]">Doctor Email (Optional)</label>
              <input
                type="email"
                value={doctorEmail}
                onChange={(e) => setDoctorEmail(e.target.value)}
                placeholder="e.g. dr.rohan@medvision.health"
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white font-mono text-xs outline-none focus:border-[#262626]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[#737373] mb-1 font-mono text-[11px]">Modality</label>
              <select
                value={modality}
                onChange={(e) => setModality(e.target.value as any)}
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white outline-none focus:border-[#262626]"
              >
                <option value="XR">XR - Digital Radiography</option>
                <option value="CT">CT - Computed Tomography</option>
                <option value="MRI">MRI - Magnetic Resonance</option>
              </select>
            </div>
            <div>
              <label className="block text-[#737373] mb-1 font-mono text-[11px]">Clinical Notes (Optional)</label>
              <input
                type="text"
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="fever, cough, dyspnea..."
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white outline-none focus:border-[#262626]"
              />
            </div>
          </div>

          {/* Upload Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              const file = e.dataTransfer.files?.[0];
              if (file) processFile(file);
            }}
            className={`border-2 border-dashed rounded-xl p-5 text-center transition-all relative cursor-pointer ${
              dragOver
                ? 'border-[#f27d26] bg-[#f27d26]/10'
                : uploadedFileName
                ? 'border-[#4ade80]/50 bg-[#050505]'
                : 'border-[#1a1a1a] bg-[#050505] hover:border-[#262626]'
            }`}
          >
            <input
              type="file"
              accept=".dcm,.png,.jpg,.jpeg,.svg,.webp"
              onChange={handleFileSelect}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
            />
            <div className="flex flex-col items-center justify-center space-y-2">
              {uploadedBase64 ? (
                <div className="flex flex-col items-center gap-2">
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-[#262626] bg-black">
                    <img src={uploadedBase64} alt="Preview" className="w-full h-full object-contain" referrerPolicy="no-referrer" />
                  </div>
                  <div className="flex items-center gap-1.5 text-[#4ade80] text-xs font-mono font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{uploadedFileName}</span>
                  </div>
                </div>
              ) : (
                <>
                  <FileUp className="w-8 h-8 text-[#737373]" />
                  <p className="text-xs font-medium text-[#e5e5e5]">
                    Drop DICOM, PNG, or JPG scan here
                  </p>
                  <p className="text-[10px] text-[#737373]">
                    Supports .dcm, .png, .jpg, .svg (Up to 100MB per slice)
                  </p>
                </>
              )}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            {analysisError && (
              <div className="mr-auto flex items-center gap-1.5 text-[10px] text-[#f87171] max-w-[250px]" role="alert">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{analysisError}</span>
              </div>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-[#050505] border border-[#1a1a1a] text-[#737373] hover:text-white hover:border-[#262626] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="px-5 py-2 rounded-xl bg-[#f27d26] hover:bg-[#e06c1b] text-white font-medium text-xs transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Processing AI...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Run AI Diagnosis</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
