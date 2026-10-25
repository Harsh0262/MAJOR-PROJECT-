import React, { useState } from 'react';
import { Sparkles, Upload, FileUp, CheckCircle2, Sliders, Layers, RefreshCw, Cpu, AlertTriangle } from 'lucide-react';
import { ScanAnalysis } from '../types';
import { generateMedicalScanSvg } from '../data/mockData';
import { SpotlightCard } from '../components/SpotlightCard';
import { AiIngestionPipelineModal } from '../components/AiIngestionPipelineModal';

interface NewScanViewProps {
  onAddScan: (scan: ScanAnalysis) => void;
}

export const NewScanView: React.FC<NewScanViewProps> = ({ onAddScan }) => {
  const [patientName, setPatientName] = useState('Michael Turner');
  const [patientId, setPatientId] = useState('P-001247');
  const [modality, setModality] = useState<'XR' | 'CT' | 'MRI'>('XR');
  const [anatomicalRegion, setAnatomicalRegion] = useState<'Chest' | 'Leg' | 'Knee'>('Chest');
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showPipelineModal, setShowPipelineModal] = useState(false);
  const [pendingScan, setPendingScan] = useState<ScanAnalysis | null>(null);
  const [uploadedBase64, setUploadedBase64] = useState<string | null>(null);
  const [uploadedMimeType, setUploadedMimeType] = useState('image/png');
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [sampleType, setSampleType] = useState<'chest_xray' | 'leg_xray' | 'ct_scan' | 'brain_mri'>('chest_xray');
  const [analysisError, setAnalysisError] = useState<string | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      setUploadedMimeType(file.type || 'image/png');
      setAnalysisError(null);
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (ev.target?.result) setUploadedBase64(ev.target.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRunAiAnalysis = async () => {
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: uploadedBase64 || '',
          mimeType: uploadedMimeType,
          modality: `${modality} ${modality === 'MRI' ? 'Brain' : modality === 'XR' ? anatomicalRegion : 'Chest'}`,
          clinicalNotes,
        }),
      });

      if (!response.ok) {
        throw new Error('The analysis service is unavailable. Check the server configuration and try again.');
      }

      const resData = await response.json();
      const aiData = resData.data;

      const scanImage = uploadedBase64 || generateMedicalScanSvg(sampleType, true);

      const newScan: ScanAnalysis = {
        id: `MV-2024-${Math.floor(100000 + Math.random() * 900000)}`,
        patientName,
        patientId,
        patientDob: 'May 14, 1968',
        patientAge: 56,
        patientGender: 'Male',
        study: `${modality} ${modality === 'MRI' ? 'Brain' : modality === 'XR' ? anatomicalRegion : 'Chest'}`,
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
        ],
        summary: aiData.radiologistSummary,
        recommendedAction: aiData.recommendedAction,
      };

      setPendingScan(newScan);
      setIsAnalyzing(false);
      setShowPipelineModal(true);
    } catch (error) {
      setIsAnalyzing(false);
      setAnalysisError(error instanceof Error ? error.message : 'Analysis failed. Please try again.');
    }
  };

  const handlePipelineComplete = () => {
    if (pendingScan) {
      onAddScan(pendingScan);
      setPendingScan(null);
    }
    setShowPipelineModal(false);
  };

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-6 text-[#e5e5e5]">
      <div className="flex items-center justify-between border-b border-[#1a1a1a] pb-3">
        <div>
          <h2 className="text-2xl font-serif italic text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#f27d26]" />
            <span>AI Diagnostic Workstation</span>
          </h2>
          <p className="text-xs text-[#737373] mt-0.5">
            Upload DICOM imaging or select a clinical dataset to trigger neural network inference
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Settings (5 cols) */}
        <div className="lg:col-span-5 bg-[#080808] border border-[#1a1a1a] rounded-2xl p-5 space-y-4">
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#737373] border-b border-[#1a1a1a] pb-2">
            1. Patient & Study Details
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <label className="block text-[#737373] mb-1">Patient Name</label>
              <input
                type="text"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white outline-none focus:border-[#262626]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[#737373] mb-1">Patient ID</label>
                <input
                  type="text"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                  className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white font-mono outline-none focus:border-[#262626]"
                />
              </div>
              <div>
                <label className="block text-[#737373] mb-1">Modality</label>
                <select
                  value={modality === 'XR' ? `XR_${anatomicalRegion.toUpperCase()}` : modality}
                  onChange={(e) => {
                    const selection = e.target.value;
                    const nextModality = selection === 'CT' ? 'CT' : selection === 'MRI' ? 'MRI' : 'XR';
                    setModality(nextModality);
                    setAnatomicalRegion(selection === 'XR_LEG' ? 'Leg' : selection === 'XR_KNEE' ? 'Knee' : 'Chest');
                    setSampleType(nextModality === 'CT' ? 'ct_scan' : nextModality === 'MRI' ? 'brain_mri' : 'chest_xray');
                  }}
                  className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white outline-none focus:border-[#262626]"
                >
                  <option value="XR_CHEST">XR - Chest Radiography</option>
                  <option value="XR_LEG">XR - Leg Radiography</option>
                  <option value="XR_KNEE">XR - Knee Radiography</option>
                  <option value="CT">CT - Computed Tomography</option>
                  <option value="MRI">MRI - Brain Neuro</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[#737373] mb-1">Clinical Indication / Symptoms</label>
              <textarea
                rows={3}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                placeholder="e.g. Acute dyspnea, fever, crackles in right lower base..."
                className="w-full bg-[#050505] border border-[#1a1a1a] rounded-xl p-2.5 text-white outline-none focus:border-[#262626] resize-none"
              />
            </div>
          </div>

          {/* Sample Selectors */}
          <div className="pt-3 border-t border-[#1a1a1a] space-y-2">
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#737373]">Select Sample Image:</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <button
                onClick={() => {
                  setSampleType('chest_xray');
                  setModality('XR');
                  setAnatomicalRegion('Chest');
                  setUploadedFileName(null);
                  setUploadedBase64(null);
                  setUploadedMimeType('image/png');
                }}
                className={`p-2 rounded-xl border text-[11px] font-mono text-center cursor-pointer transition-colors ${
                  sampleType === 'chest_xray' && !uploadedFileName
                    ? 'border-[#f27d26] bg-[#111111] text-[#f27d26]'
                    : 'border-[#1a1a1a] bg-[#050505] text-[#737373] hover:border-[#262626]'
                }`}
              >
                Chest XR
              </button>
              <button
                onClick={() => {
                  setSampleType('leg_xray');
                  setModality('XR');
                  setAnatomicalRegion('Leg');
                  setUploadedFileName(null);
                  setUploadedBase64(null);
                  setUploadedMimeType('image/png');
                }}
                className={`p-2 rounded-xl border text-[11px] font-mono text-center cursor-pointer transition-colors ${
                  sampleType === 'leg_xray' && anatomicalRegion === 'Leg' && !uploadedFileName
                    ? 'border-[#f27d26] bg-[#111111] text-[#f27d26]'
                    : 'border-[#1a1a1a] bg-[#050505] text-[#737373] hover:border-[#262626]'
                }`}
              >
                Leg XR
              </button>
              <button
                onClick={() => {
                  setSampleType('leg_xray');
                  setModality('XR');
                  setAnatomicalRegion('Knee');
                  setUploadedFileName(null);
                  setUploadedBase64(null);
                  setUploadedMimeType('image/png');
                }}
                className={`p-2 rounded-xl border text-[11px] font-mono text-center cursor-pointer transition-colors ${
                  sampleType === 'leg_xray' && anatomicalRegion === 'Knee' && !uploadedFileName
                    ? 'border-[#f27d26] bg-[#111111] text-[#f27d26]'
                    : 'border-[#1a1a1a] bg-[#050505] text-[#737373] hover:border-[#262626]'
                }`}
              >
                Knee XR
              </button>
              <button
                onClick={() => {
                  setSampleType('ct_scan');
                  setModality('CT');
                  setAnatomicalRegion('Chest');
                  setUploadedFileName(null);
                  setUploadedBase64(null);
                  setUploadedMimeType('image/png');
                }}
                className={`p-2 rounded-xl border text-[11px] font-mono text-center cursor-pointer transition-colors ${
                  sampleType === 'ct_scan' && !uploadedFileName
                    ? 'border-[#f27d26] bg-[#111111] text-[#f27d26]'
                    : 'border-[#1a1a1a] bg-[#050505] text-[#737373] hover:border-[#262626]'
                }`}
              >
                Chest CT
              </button>
              <button
                onClick={() => {
                  setSampleType('brain_mri');
                  setModality('MRI');
                  setAnatomicalRegion('Chest');
                  setUploadedFileName(null);
                  setUploadedBase64(null);
                  setUploadedMimeType('image/png');
                }}
                className={`p-2 rounded-xl border text-[11px] font-mono text-center cursor-pointer transition-colors ${
                  sampleType === 'brain_mri' && !uploadedFileName
                    ? 'border-[#f27d26] bg-[#111111] text-[#f27d26]'
                    : 'border-[#1a1a1a] bg-[#050505] text-[#737373] hover:border-[#262626]'
                }`}
              >
                Brain MRI
              </button>
            </div>
          </div>

          {analysisError && (
            <div className="flex items-center gap-2 text-xs text-[#f87171]" role="alert">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{analysisError}</span>
            </div>
          )}

          <button
            onClick={handleRunAiAnalysis}
            disabled={isAnalyzing}
            className="w-full py-3 bg-[#f27d26] text-white font-medium text-xs rounded-xl hover:bg-[#e06c1b] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isAnalyzing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-white" />
                <span>Running Inference...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Execute Diagnostic Pipeline</span>
              </>
            )}
          </button>
        </div>

        {/* Right Scan Preview Area (7 cols) */}
        <div className="lg:col-span-7 bg-[#080808] border border-[#1a1a1a] rounded-2xl p-5 flex flex-col justify-between">
          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#737373] border-b border-[#1a1a1a] pb-2 flex items-center justify-between">
            <span>2. Imaging Preview & Upload</span>
            <span className="text-[10px] font-mono text-[#4ade80]">CNN-V4 Ready</span>
          </h3>

          <div className="flex-1 bg-[#050505] rounded-xl border border-[#1a1a1a] p-4 my-4 relative flex items-center justify-center min-h-[350px]">
            <img
              src={uploadedBase64 || generateMedicalScanSvg(sampleType, true)}
              alt="Scan Preview"
              className="max-h-[350px] object-contain rounded-lg"
            />
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
            }}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) {
                setUploadedFileName(file.name);
                setUploadedMimeType(file.type || 'image/png');
                const reader = new FileReader();
                reader.onload = (ev) => {
                  if (ev.target?.result) setUploadedBase64(ev.target.result as string);
                };
                reader.readAsDataURL(file);
              }
            }}
            className="border border-dashed border-[#262626] hover:border-[#f27d26] bg-[#050505] rounded-xl p-4 text-center relative cursor-pointer transition-colors"
          >
            <input
              type="file"
              accept=".dcm,.png,.jpg,.jpeg,.svg,.webp"
              onChange={handleFileUpload}
              className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
            />
            <div className="flex items-center justify-center gap-3 text-xs text-[#737373]">
              <Upload className="w-5 h-5 text-[#f27d26]" />
              {uploadedFileName ? (
                <span className="text-[#4ade80] font-medium font-mono">{uploadedFileName} loaded</span>
              ) : (
                <span>Drop custom DICOM, PNG, or JPG scan to analyze</span>
              )}
            </div>
          </div>
        </div>
      </div>

      <AiIngestionPipelineModal
        isOpen={showPipelineModal}
        onClose={() => setShowPipelineModal(false)}
        onComplete={handlePipelineComplete}
        patientName={patientName}
        modality={modality}
      />
    </div>
  );
};
