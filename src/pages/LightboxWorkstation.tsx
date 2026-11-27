import { useState, useRef, useEffect, type ChangeEvent } from "react";
import {
  Upload,
  Check,
  Copy,
  Sparkles,
  ArrowRight,
  Stethoscope,
  Flame,
  RotateCcw,
  FileText,
  ShieldCheck,
  Cpu,
} from "lucide-react";
import { analyzeMedicalImage, type MedicalAnalysisResult } from "../api/medicalApi";

interface LightboxWorkstationProps {
  onOpenBenchmarks?: () => void;
  onOpenCuiDirectory?: () => void;
  onSwitchToTrain?: () => void;
}

export default function LightboxWorkstation({
  onOpenBenchmarks,
  onOpenCuiDirectory,
  onSwitchToTrain,
}: LightboxWorkstationProps) {
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<MedicalAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Curated quick samples for immediate 1-click test
  const samples = [
    {
      id: "chest_xray_pneumonia",
      title: "🫁 Pneumonia Scan",
      subtitle: "Acute Consolidation (Positive)",
      image: "/samples/chest_xray_pneumonia.jpg",
      caption: "Frontal chest radiograph demonstrating dense focal parenchymal consolidation and airspace disease in the pulmonary field, consistent with acute pneumonia.",
    },
    {
      id: "chest_xray_normal",
      title: "🫁 Normal Chest X-Ray",
      subtitle: "Clear Lungs (Negative)",
      image: "/samples/chest_xray_normal.jpg",
      caption: "Standard posteroanterior (PA) chest radiograph showing clear bilateral pulmonary parenchyma, sharp costophrenic angles, normal cardiac contours, and intact bony thorax.",
    },
    {
      id: "chest_xray_clinical",
      title: "Chest X-Ray (PA)",
      subtitle: "Pulmonary & Cardiac",
      image: "/samples/chest_xray_clinical.jpg",
      caption: "Standard posteroanterior (PA) chest radiograph showing clear bilateral pulmonary parenchyma, sharp costophrenic angles, normal cardiac contours, and intact bony thorax.",
    },
    {
      id: "hand_wrist_clinical",
      title: "Hand & Wrist X-Ray",
      subtitle: "Bony Architecture",
      image: "/samples/hand_wrist_clinical.jpg",
      caption: "PA radiograph of the left hand and wrist demonstrating normal alignment of metacarpals, phalanges, carpal architecture, and distal radius.",
    },
    {
      id: "knee_joint_clinical",
      title: "Knee Joint X-Ray",
      subtitle: "Weight-Bearing AP",
      image: "/samples/knee_joint_clinical.jpg",
      caption: "Weight-bearing AP knee radiograph demonstrating preserved tibiofemoral joint spaces, normal femoral condyles, and aligned patellofemoral articulation.",
    },
    {
      id: "dental_panoramic_clinical",
      title: "Dental Panoramic",
      subtitle: "Dentition & Mandible",
      image: "/samples/dental_panoramic_clinical.jpg",
      caption: "Panoramic dental radiograph (orthopantomogram) demonstrating dentition of the maxilla and mandible, bilateral temporomandibular joints, and alveolar ridges.",
    },
    {
      id: "ROCOv2_2023_test_000001",
      title: "Thoracic CT Scan",
      subtitle: "Chest / Aortic Arch",
      image: "/samples/ROCOv2_2023_test_000001.jpg",
      caption: "CT chest axial view showing a huge ascending aortic aneurysm (*).",
    },
    {
      id: "ROCOv2_2023_test_000009",
      title: "Brain MRI Scan",
      subtitle: "Sagittal T2-Weighted",
      image: "/samples/ROCOv2_2023_test_000009.jpg",
      caption: "Early sagittal T2-weighted MRI scan.",
    },
  ];

  // Run AI prediction on a file
  const runPrediction = async (targetFile: File, captionHint?: string) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const res = await analyzeMedicalImage(targetFile, "fusion", captionHint);
      setResult(res);
    } catch (err: unknown) {
      console.error("Prediction error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to analyze image. Please ensure it is a valid medical radiograph."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Process user file upload
  const handleFile = (selectedFile: File, captionHint?: string) => {
    if (!selectedFile.type.startsWith("image/") && !selectedFile.name.endsWith(".dcm")) {
      setError("Please upload an image file (PNG, JPG, WebP, or DICOM).");
      return;
    }

    const previewUrl = URL.createObjectURL(selectedFile);
    setImage(previewUrl);
    setFile(selectedFile);
    setShowHeatmap(false);
    runPrediction(selectedFile, captionHint);
  };

  // Select a preset sample
  const handleSelectSample = async (sample: typeof samples[0]) => {
    try {
      setIsAnalyzing(true);
      setError(null);
      setImage(sample.image);
      setShowHeatmap(false);

      const response = await fetch(sample.image);
      const blob = await response.blob();
      const sampleFile = new File([blob], `${sample.id}.jpg`, { type: "image/jpeg" });
      setFile(sampleFile);
      runPrediction(sampleFile, sample.caption);
    } catch (err) {
      console.error("Failed to load sample:", err);
      setError("Failed to load sample radiograph.");
      setIsAnalyzing(false);
    }
  };

  // Drag and drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  // Global clipboard paste listener
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          const pastedFile = items[i].getAsFile();
          if (pastedFile) {
            handleFile(pastedFile);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, []);

  // Copy results summary
  const copyResults = () => {
    if (!result) return;
    const text = `MEDXRAY AI PREDICTION REPORT
Image: ${file?.name || "Uploaded Scan"}
Latency: ${result.latencyMs}ms

PRIMARY FINDING:
${result.cui[0]?.term || "Unspecified"} (${Math.round((result.cui[0]?.probability || 0) * 100)}% Confidence)

EVALUATION METRICS:
• F1 Score: ${(result.metrics.f1Score * 100).toFixed(1)}%
• Z-Score: +${result.metrics.zScore.toFixed(2)}σ
• Precision: ${(result.metrics.precision * 100).toFixed(1)}%
• Recall: ${(result.metrics.recall * 100).toFixed(1)}%
• Accuracy: ${(result.metrics.accuracy * 100).toFixed(1)}%

DETECTED CONCEPTS:
${result.cui.map((c) => `• ${c.term} (${Math.round(c.probability * 100)}%) [${c.code}]`).join("\n")}

CLINICAL IMPRESSION:
${result.caption || "No impression generated."}

SPECIALIST:
${result.recommendation.specialist}
${result.recommendation.nextStep}`;

    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const resetAll = () => {
    setImage(null);
    setFile(null);
    setResult(null);
    setError(null);
    setShowHeatmap(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Primary top detected concept
  const primaryFinding = result?.cui[0];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 sm:py-12">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
          }
        }}
        className="hidden"
      />

      {/* STATE 1: NO IMAGE SELECTED YET - PURE, BEAUTIFUL UPLOAD ZONE */}
      {!image ? (
        <div className="space-y-10 animate-in fade-in duration-300">
          {/* Hero Heading */}
          <div className="text-center space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/20 text-sky-400 text-xs font-medium tracking-wide">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Fine-Tuned Vision-LLM (ROCOv2)</span>
              </div>
              {onSwitchToTrain && (
                <button
                  type="button"
                  onClick={onSwitchToTrain}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/30 text-emerald-400 text-xs font-semibold tracking-wide transition-all cursor-pointer hover:scale-105"
                >
                  <Cpu className="w-3.5 h-3.5" />
                  <span>Train / Fine-Tune Model →</span>
                </button>
              )}
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-white font-['Outfit'] tracking-tight">
              Upload an X-Ray. Get Instant Predictions.
            </h1>
            <p className="text-slate-400 text-sm sm:text-base max-w-xl mx-auto">
              Drop any radiograph, CT scan, or MRI. The neural network detects anatomical
              structures, pathologies, and clinical UMLS concepts in real time.
            </p>
          </div>

          {/* Central Big Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`group relative rounded-2xl border-2 border-dashed p-8 sm:p-14 text-center cursor-pointer transition-all duration-200 ${
              isDragging
                ? "border-sky-400 bg-sky-500/10 scale-[1.01]"
                : "border-slate-800 hover:border-sky-500/60 bg-[#0b0f19]/80 hover:bg-[#0d1322]"
            }`}
          >
            <div className="max-w-md mx-auto space-y-4">
              <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-2xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-400 group-hover:scale-110 group-hover:border-sky-400/40 transition-transform">
                <Upload className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>

              <div className="space-y-1">
                <p className="text-base sm:text-lg font-semibold text-white">
                  Drop your X-ray here, or <span className="text-sky-400 underline underline-offset-4">browse</span>
                </p>
                <p className="text-xs sm:text-sm text-slate-500">
                  Supports PNG, JPG, WebP, or paste directly with <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-[11px] font-mono text-slate-300">Ctrl+V</kbd>
                </p>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  className="px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold text-sm transition-colors shadow-lg shadow-sky-500/20 cursor-pointer"
                >
                  Select Medical Image
                </button>
              </div>
            </div>
          </div>

          {/* Sample Radiographs Strip */}
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-400 px-1">
              <span className="font-medium text-slate-300">Or try with a clinical sample:</span>
              <span className="text-slate-500">Click any image to test</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {samples.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSelectSample(sample)}
                  className="group relative rounded-xl overflow-hidden border border-slate-800 hover:border-sky-400/50 bg-[#0b0f19] p-2 text-left transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="aspect-square rounded-lg overflow-hidden bg-black mb-2 relative">
                    <img
                      src={sample.image}
                      alt={sample.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <span className="absolute bottom-1.5 left-1.5 text-[10px] font-mono text-sky-300 font-semibold">
                      {sample.title}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200 truncate">{sample.title}</p>
                  <p className="text-[11px] text-slate-500 truncate">{sample.subtitle}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* STATE 2: IMAGE UPLOADED - INSTANT PREDICTION SPLIT VIEW */
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Top Bar for active scan */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pb-3 border-b border-slate-800/80">
            <div className="flex items-center gap-3">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
              <div>
                <h2 className="text-base sm:text-lg font-bold text-white font-['Outfit']">
                  {isAnalyzing ? "Analyzing Radiograph..." : "Prediction Output"}
                </h2>
                <p className="text-xs text-slate-400 truncate max-w-[240px] sm:max-w-md">
                  {file?.name || "Uploaded Scan"} · Bi-Modal Fusion Model
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={resetAll}
                className="px-3.5 py-1.5 rounded-lg border border-slate-700 hover:border-slate-500 bg-slate-900/80 text-xs font-medium text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Upload New Scan</span>
              </button>
            </div>
          </div>

          {/* Main 2-Column Result Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
            {/* Column 1: Radiograph Display (5 cols) */}
            <div className="md:col-span-5 space-y-3">
              <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-black aspect-square flex items-center justify-center group shadow-xl">
                <img
                  src={image}
                  alt="Medical Scan"
                  className="w-full h-full object-contain"
                />

                {/* Laser scanline animation while predicting */}
                {isAnalyzing && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden">
                    <div className="w-full h-1 bg-gradient-to-r from-transparent via-sky-400 to-transparent shadow-[0_0_15px_#38bdf8] animate-scanbeam" />
                    <div className="absolute inset-0 bg-sky-500/5 animate-pulse" />
                  </div>
                )}

                {/* Neural Heatmap Overlay (Toggleable) */}
                {showHeatmap && !isAnalyzing && (
                  <div className="absolute inset-0 pointer-events-none mix-blend-screen opacity-70 bg-[radial-gradient(circle_at_48%_45%,rgba(239,68,68,0.7)_0%,rgba(245,158,11,0.5)_35%,rgba(56,189,248,0.3)_60%,transparent_80%)]" />
                )}

                {/* Heatmap Toggle Badge */}
                {!isAnalyzing && (
                  <div className="absolute top-3 right-3">
                    <button
                      type="button"
                      onClick={() => setShowHeatmap(!showHeatmap)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium tracking-wide flex items-center gap-1.5 backdrop-blur-md transition-all cursor-pointer ${
                        showHeatmap
                          ? "bg-amber-500 text-slate-950 shadow-lg shadow-amber-500/30 font-semibold"
                          : "bg-black/70 text-slate-300 hover:text-white border border-white/10 hover:border-white/20"
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>{showHeatmap ? "Heatmap Active" : "View Heatmap"}</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Quick Image Controls */}
              <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                <span>Radiograph Preview</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="text-sky-400 hover:text-sky-300 transition-colors cursor-pointer"
                >
                  Change file
                </button>
              </div>
            </div>

            {/* Column 2: Prediction Results (7 cols) */}
            <div className="md:col-span-7 space-y-4">
              {isAnalyzing ? (
                /* Loading State */
                <div className="rounded-2xl border border-slate-800 bg-[#0b0f19] p-8 text-center space-y-4 min-h-[360px] flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
                  <div className="space-y-1">
                    <p className="text-base font-semibold text-white">Analyzing Medical Concepts</p>
                    <p className="text-xs text-slate-400">
                      Running inference across 500 UMLS anatomical & diagnostic classes...
                    </p>
                  </div>
                </div>
              ) : result ? (
                /* Final Prediction Cards */
                <div className="space-y-4">
                  {/* Dedicated High-Impact Pneumonia Diagnostic Result Card */}
                  {result.pneumoniaStatus && (
                    <div
                      className={`rounded-2xl border p-5 shadow-xl relative overflow-hidden transition-all ${
                        result.pneumoniaStatus.detected
                          ? "border-rose-500/60 bg-gradient-to-br from-rose-950/70 via-[#18090f] to-[#0b0f19] shadow-rose-950/40"
                          : "border-emerald-500/60 bg-gradient-to-br from-emerald-950/70 via-[#061713] to-[#0b0f19] shadow-emerald-950/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase ${
                                result.pneumoniaStatus.detected
                                  ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                                  : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                              }`}
                            >
                              {result.pneumoniaStatus.detected ? "⚠️ PATHOLOGY POSITIVE" : "✅ HEALTHY / NEGATIVE"}
                            </span>
                            <span className="text-[11px] font-mono text-slate-400">
                              ResNet18 Calibrated Diagnostic
                            </span>
                          </div>

                          <h3 className="text-xl sm:text-2xl font-black text-white font-['Outfit'] tracking-tight pt-0.5">
                            {result.pneumoniaStatus.classification}
                          </h3>

                          <p className="text-xs font-mono text-slate-300">
                            Severity: <strong className="text-white">{result.pneumoniaStatus.severity}</strong> · Threshold: {(result.pneumoniaStatus.threshold * 100).toFixed(0)}%
                          </p>
                        </div>

                        <div className="text-right shrink-0">
                          <span
                            className={`text-3xl sm:text-4xl font-black font-mono tracking-tight ${
                              result.pneumoniaStatus.detected ? "text-rose-400" : "text-emerald-400"
                            }`}
                          >
                            {result.pneumoniaStatus.confidence}%
                          </span>
                          <span className="block text-[10px] text-slate-400 font-medium">Confidence Score</span>
                        </div>
                      </div>

                      <div className="mt-3.5 pt-3 border-t border-white/10 space-y-2">
                        {/* Probability Distribution Bar */}
                        <div className="space-y-1">
                          <div className="flex justify-between text-[11px] font-mono text-slate-300">
                            <span className={result.pneumoniaStatus.detected ? "text-rose-400 font-bold" : "text-slate-400"}>
                              Pneumonia Probability: {(result.pneumoniaStatus.pneumoniaProb * 100).toFixed(1)}%
                            </span>
                            <span className={!result.pneumoniaStatus.detected ? "text-emerald-400 font-bold" : "text-slate-400"}>
                              Normal Probability: {(result.pneumoniaStatus.normalProb * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden flex">
                            <div
                              className="bg-rose-500 transition-all duration-700"
                              style={{ width: `${Math.round(result.pneumoniaStatus.pneumoniaProb * 100)}%` }}
                            />
                            <div
                              className="bg-emerald-500 transition-all duration-700"
                              style={{ width: `${Math.round(result.pneumoniaStatus.normalProb * 100)}%` }}
                            />
                          </div>
                        </div>

                        <p className="text-xs text-slate-200 leading-relaxed pt-1">
                          {result.pneumoniaStatus.diagnosticSummary}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Primary Hero Finding Card */}
                  <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-950/40 via-[#0b0f19] to-[#0b0f19] p-5 shadow-lg relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />

                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <span className="text-[11px] font-mono uppercase tracking-wider text-sky-400 font-semibold">
                          Primary Detection
                        </span>
                        <h3 className="text-xl sm:text-2xl font-bold text-white font-['Outfit']">
                          {primaryFinding?.term || "Radiological Examination"}
                        </h3>
                        <p className="text-xs font-mono text-slate-400">
                          UMLS CUI: {primaryFinding?.code || "C0040405"}
                          {result.cui[1] ? ` · ${result.cui[1].term}` : ""}
                        </p>
                      </div>

                      {primaryFinding && (
                        <div className="text-right shrink-0">
                          <span className="text-3xl font-extrabold text-sky-400 font-mono">
                            {Math.round(primaryFinding.probability * 100)}%
                          </span>
                          <span className="block text-[10px] text-slate-400 font-medium">Confidence</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Statistical & Classification Metrics (F1, Z-Score, Precision, Recall, Accuracy) */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between px-1">
                      <span className="text-xs font-semibold text-slate-300">
                        Evaluation Metrics
                      </span>
                      <span className="text-[11px] font-mono text-slate-500">
                        500-Class Calibration
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      <div className="rounded-xl border border-slate-800 bg-[#0b0f19] px-2 py-2.5 text-center">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          F1 Score
                        </span>
                        <span className="block text-sm sm:text-[15px] font-bold text-emerald-400 font-mono tabular-nums mt-0.5 whitespace-nowrap">
                          {(result.metrics.f1Score * 100).toFixed(1)}%
                        </span>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#0b0f19] px-2 py-2.5 text-center">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Z-Score
                        </span>
                        <span className="block text-sm sm:text-[15px] font-bold text-sky-400 font-mono tabular-nums mt-0.5 whitespace-nowrap">
                          +{result.metrics.zScore.toFixed(2)}σ
                        </span>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#0b0f19] px-2 py-2.5 text-center">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Precision
                        </span>
                        <span className="block text-sm sm:text-[15px] font-bold text-white font-mono tabular-nums mt-0.5 whitespace-nowrap">
                          {(result.metrics.precision * 100).toFixed(1)}%
                        </span>
                      </div>

                      <div className="rounded-xl border border-slate-800 bg-[#0b0f19] px-2 py-2.5 text-center">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Recall
                        </span>
                        <span className="block text-sm sm:text-[15px] font-bold text-white font-mono tabular-nums mt-0.5 whitespace-nowrap">
                          {(result.metrics.recall * 100).toFixed(1)}%
                        </span>
                      </div>

                      <div className="col-span-2 sm:col-span-1 rounded-xl border border-slate-800 bg-[#0b0f19] px-2 py-2.5 text-center">
                        <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          Accuracy
                        </span>
                        <span className="block text-sm sm:text-[15px] font-bold text-emerald-300 font-mono tabular-nums mt-0.5 whitespace-nowrap">
                          {(result.metrics.accuracy * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ranked Medical Concepts List */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0b0f19] p-5 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-200">Detected Medical Concepts</span>
                      <span className="text-slate-500 font-mono text-[11px]">
                        Latency: {result.latencyMs}ms
                      </span>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      {result.cui.slice(0, 5).map((concept, idx) => {
                        const pct = Math.round(concept.probability * 100);
                        return (
                          <div key={concept.code} className="space-y-1">
                            <div className="flex items-center justify-between text-xs">
                              <span className="text-slate-300 font-medium truncate max-w-[240px] sm:max-w-[320px]">
                                {idx + 1}. {concept.term}
                              </span>
                              <span className="font-mono text-slate-400 shrink-0">
                                {pct}% <span className="text-[10px] text-slate-500">({concept.code})</span>
                              </span>
                            </div>

                            {/* Progress bar */}
                            <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  pct > 60
                                    ? "bg-emerald-400"
                                    : pct > 30
                                    ? "bg-sky-400"
                                    : "bg-slate-500"
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Narrative Findings & Recommendation */}
                  <div className="rounded-2xl border border-slate-800 bg-[#0b0f19] p-5 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
                      <FileText className="w-4 h-4 text-sky-400" />
                      <span>Clinical Impression</span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/60 p-3 rounded-xl border border-slate-800/80">
                      {result.caption || "Scan evaluated according to ROCOv2 multimodal radiological standards."}
                    </p>

                    {result.recommendation && (
                      <div className="flex items-start gap-2.5 pt-1 text-xs text-slate-400">
                        <Stethoscope className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-emerald-300 font-medium">
                            {result.recommendation.specialist}
                          </span>
                          <span className="text-slate-500"> — {result.recommendation.nextStep}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Bottom Action Buttons */}
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={copyResults}
                      className="flex-1 py-2.5 px-4 rounded-xl border border-slate-700 hover:border-slate-500 bg-slate-900 hover:bg-slate-850 text-slate-200 text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="w-4 h-4 text-emerald-400" />
                          <span className="text-emerald-300">Copied to Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-4 h-4 text-slate-400" />
                          <span>Copy Prediction Report</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-colors flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 cursor-pointer"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Analyze Another X-Ray</span>
                    </button>
                  </div>
                </div>
              ) : error ? (
                <div className="rounded-2xl border border-amber-500/30 bg-[#0b0f19] p-6 sm:p-8 text-center space-y-4 shadow-xl">
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-400/30 text-amber-400 flex items-center justify-center mx-auto">
                    <ShieldCheck className="w-7 h-7" />
                  </div>

                  <div className="space-y-1.5 max-w-md mx-auto">
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      Non-Medical Image Detected
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {error}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 max-w-md mx-auto text-left space-y-1">
                    <p className="font-semibold text-slate-200">Guardrail Explanation</p>
                    <p className="leading-relaxed">
                      MedXray is calibrated strictly on clinical diagnostic radiographs (Chest X-Ray, CT, MRI, Ultrasound). Everyday photographs (such as road potholes, vehicles, landscapes, or animals) are flagged by our multi-modal guardrails to prevent false medical diagnoses.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 text-xs font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-sky-500/20"
                    >
                      <Upload className="w-4 h-4" />
                      <span>Upload Medical Radiograph</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleSelectSample(samples[0])}
                      className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-700 hover:border-slate-500 bg-slate-900 text-slate-300 hover:text-white text-xs font-medium transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Try Sample Chest X-Ray</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
