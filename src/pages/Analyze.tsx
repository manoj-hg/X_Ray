import { useState, useRef, type ChangeEvent } from "react";
import {
  Upload,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  Sliders,
  Crosshair,
  Check,
  Copy,
  AlertTriangle,
  FileText,
  Activity,
  Layers,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { analyzeMedicalImage, type MedicalAnalysisResult } from "../api/medicalApi";

interface AnalyzeProps {
  onGoToBenchmarks?: () => void;
}

export default function Analyze({ onGoToBenchmarks }: AnalyzeProps) {
  const [image, setImage] = useState<string | null>("/samples/ROCOv2_2023_test_000001.jpg");
  const [file, setFile] = useState<File | null>(null);
  const [activeSampleTitle, setActiveSampleTitle] = useState<string>("Thoracic CT Scan (Aortic Aneurysm)");
  const [caption, setCaption] = useState<string>(
    "CT chest axial view showing a huge ascending aortic aneurysm (*)."
  );
  const [selectedModel, setSelectedModel] = useState<"fusion" | "vit" | "resnet50" | "cnn">("fusion");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<MedicalAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  // DICOM Viewer State
  const [windowPreset, setWindowPreset] = useState<"normal" | "high-contrast" | "bone" | "invert" | "soft-tissue">("normal");
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [crosshairActive, setCrosshairActive] = useState<boolean>(false);
  const [cursorCoords, setCursorCoords] = useState<{ x: number; y: number } | null>(null);
  const [copiedReport, setCopiedReport] = useState<boolean>(false);

  const imageContainerRef = useRef<HTMLDivElement>(null);

  const models = [
    {
      value: "fusion" as const,
      label: "ViT + Text Fusion",
      arch: "ViT-B/16 + TF-IDF MLP",
      params: "88.5M",
      desc: "Optimal Multimodal Accuracy (F1 61.3%)",
    },
    {
      value: "vit" as const,
      label: "ViT-B/16",
      arch: "Vision Transformer",
      params: "86.2M",
      desc: "Pure Vision Patch Attention (F1 28.0%)",
    },
    {
      value: "resnet50" as const,
      label: "ResNet-50",
      arch: "Pretrained Deep Residual",
      params: "24.5M",
      desc: "Convolutional Baseline (F1 22.4%)",
    },
    {
      value: "cnn" as const,
      label: "Simple CNN",
      arch: "5-Block Custom CNN",
      params: "2.5M",
      desc: "Trained from Scratch (F1 37.1%)",
    },
  ];

  const sampleLibrary = [
    {
      id: "chest_xray_pneumonia",
      title: "🫁 Pneumonia Scan",
      sub: "Acute Consolidation (Positive)",
      url: "/samples/chest_xray_pneumonia.jpg",
      caption: "Frontal chest radiograph demonstrating marked focal parenchymal consolidation in the right pulmonary field consistent with acute pneumonia.",
      modality: "Chest Radiography (PA)",
    },
    {
      id: "chest_xray_normal",
      title: "🫁 Normal Chest X-Ray",
      sub: "Clear Lungs (Negative)",
      url: "/samples/chest_xray_normal.jpg",
      caption: "Standard posteroanterior (PA) chest radiograph showing clear bilateral pulmonary parenchyma, sharp costophrenic angles, normal cardiac contours, and intact bony thorax.",
      modality: "Chest Radiography (PA)",
    },
    {
      id: "ROCOv2_2023_test_000001",
      title: "🫁 Thoracic CT",
      sub: "Ascending Aorta Aneurysm",
      url: "/samples/ROCOv2_2023_test_000001.jpg",
      caption: "CT chest axial view showing a huge ascending aortic aneurysm (*).",
      modality: "Computed Tomography",
    },
    {
      id: "ROCOv2_2023_test_000009",
      title: "🧠 Brain MRI",
      sub: "Sagittal T2-Weighted",
      url: "/samples/ROCOv2_2023_test_000009.jpg",
      caption: "Early sagittal T2-weighted MRI scan.",
      modality: "Magnetic Resonance",
    },
    {
      id: "ROCOv2_2023_test_000003",
      title: "🩸 DSA Angiogram",
      sub: "Rectal Artery Extravasation",
      url: "/samples/ROCOv2_2023_test_000003.jpg",
      caption: "Digitally subtracted angiogram demonstrates active extravasation of the superior rectal artery into the ileal-conduit.",
      modality: "Angiography",
    },
    {
      id: "ROCOv2_2023_test_000011",
      title: "🔬 Pelvic Ultrasound",
      sub: "Ovary Follicle Assessment",
      url: "/samples/ROCOv2_2023_test_000011.jpg",
      caption: "Transverse US image of the left ovary demonstrates the 'string of pearls' sign.",
      modality: "Ultrasonography",
    },
    {
      id: "ROCOv2_2023_test_000006",
      title: "🏥 Abdominal CT",
      sub: "Iliopsoas Hematoma Followup",
      url: "/samples/ROCOv2_2023_test_000006.jpg",
      caption: "Follow-up enhanced computed tomography on day 26 revealed no apparent progression of left iliopsoas hematoma.",
      modality: "Computed Tomography",
    },
    {
      id: "non_medical_test",
      title: "⚠️ Non-Medical Photo",
      sub: "Domain Guardrail Test",
      url: "/samples/non_medical_test.jpg",
      caption: "Standard color photograph to evaluate out-of-distribution guardrail.",
      modality: "Non-Medical (OOD)",
      isNonMedical: true,
    },
  ];

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (!selectedFile) return;

    const allowedTypes = ["image/jpeg", "image/png"];
    if (!allowedTypes.includes(selectedFile.type)) {
      setError("Invalid file format. Please upload a clinical radiograph in JPG or PNG format.");
      event.target.value = "";
      return;
    }

    if (selectedFile.size > 15 * 1024 * 1024) {
      setError("Image file exceeds 15 MB limit. Please select a compressed diagnostic study.");
      event.target.value = "";
      return;
    }

    setFile(selectedFile);
    setImage(URL.createObjectURL(selectedFile));
    setActiveSampleTitle(selectedFile.name);
    setResult(null);
    setError(null);
    setZoomLevel(100);
  };

  const loadSample = async (sample: typeof sampleLibrary[0]) => {
    try {
      setError(null);
      setResult(null);
      setImage(sample.url);
      setCaption(sample.caption);
      setActiveSampleTitle(sample.title);
      setZoomLevel(100);

      // Fetch blob to pass as File for uniform client processing
      const res = await fetch(sample.url);
      const blob = await res.blob();
      const sampleFile = new File([blob], `${sample.id}.jpg`, { type: "image/jpeg" });
      setFile(sampleFile);
    } catch (e) {
      console.error("Failed to load sample scan:", e);
      setError("Unable to load the clinical sample. Please try selecting another scan.");
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!crosshairActive || !imageContainerRef.current) return;
    const rect = imageContainerRef.current.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    setCursorCoords({ x, y });
  };

  const handleAnalyze = async () => {
    let targetFile = file;

    // If no File object yet but active image string exists, load as File first
    if (!targetFile && image) {
      try {
        const res = await fetch(image);
        const blob = await res.blob();
        targetFile = new File([blob], "study.jpg", { type: "image/jpeg" });
        setFile(targetFile);
      } catch {
        setError("Please upload or select a clinical radiograph.");
        return;
      }
    }

    if (!targetFile) {
      setError("Please select or upload a radiograph first.");
      return;
    }

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysisResult = await analyzeMedicalImage(targetFile, selectedModel, caption);
      setResult(analysisResult);
    } catch (err: unknown) {
      console.error("Analysis failed:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Medical image analysis failed. Please verify that the radiograph is a valid clinical modality."
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const copyDiagnosticSummary = () => {
    if (!result) return;
    const text = `MED_XRAY CLINICAL DIAGNOSTIC REPORT\n` +
      `Model: ${result.model.toUpperCase()} (Latency: ${result.latencyMs}ms)\n` +
      `Study: ${activeSampleTitle}\n` +
      `Findings: ${result.caption}\n\n` +
      `IDENTIFIED CONCEPTS (UMLS CUI):\n` +
      result.cui.map((c) => `• [${c.code}] ${c.term}: ${(c.probability * 100).toFixed(1)}%`).join("\n") +
      `\n\nRECOMMENDED SPECIALIST: ${result.recommendation.specialist}\n` +
      `NEXT STEPS: ${result.recommendation.nextStep}\n` +
      `URGENCY: ${result.recommendation.urgency}`;

    navigator.clipboard.writeText(text);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2000);
  };

  return (
    <section id="analyze" className="py-12 lg:py-16 bg-[#070a12] text-slate-100 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-sky-400 font-semibold">DIAGNOSTIC WORKSTATION</span>
              <span aria-hidden="true">·</span>
              <span>ROCOv2 Multimodal Inference</span>
              <span aria-hidden="true">·</span>
              <span>DICOM Radiography Inspection</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-['Outfit']">
              Clinical Radiography Analysis Console
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <label className="px-3.5 py-2 text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap">
              <Upload className="w-3.5 h-3.5 text-sky-400" />
              <span>Upload Custom Scan</span>
              <input
                type="file"
                accept="image/jpeg, image/png"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Quick Sample Modality Selector Strip */}
        <div className="space-y-2">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Clinical Benchmark Studies (Click to inspect):</span>
            <span className="text-[11px] text-slate-400">CT · MRI · DSA · Ultrasound</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
            {sampleLibrary.map((sample) => {
              const isSelected = image === sample.url;
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => loadSample(sample)}
                  className={`p-2.5 rounded-lg border text-left transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? "border-sky-400 bg-sky-500/10 shadow-sm shadow-sky-500/20"
                      : "border-white/10 bg-slate-900/60 hover:border-white/20 hover:bg-slate-900"
                  }`}
                >
                  <div className="font-semibold text-xs text-white truncate">
                    {sample.title}
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 truncate mt-0.5">
                    {sample.sub}
                  </div>
                  <div className="text-[10px] text-sky-400/90 font-mono mt-2 flex items-center justify-between">
                    <span>{sample.modality}</span>
                    {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Domain Out-Of-Distribution Guardrail Notice */}
        {error && (
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-sm font-semibold text-rose-200">
                  Clinical Modality Calibration Guardrail
                </h4>
                <p className="text-xs text-rose-300 leading-relaxed font-mono">
                  {error}
                </p>
              </div>
            </div>
            <div className="pl-8 pt-1">
              <button
                type="button"
                onClick={() => loadSample(sampleLibrary[0])}
                className="px-3.5 py-1.5 rounded-md text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <span>Load Verified Clinical Thoracic CT Scan</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* 2-Column Clinical Console Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (7 cols): Radiograph Stage & DICOM Inspection HUD */}
          <div className="lg:col-span-7 space-y-4">
            <div className="rounded-xl border border-white/15 bg-slate-950 p-3 shadow-xl space-y-3">
              {/* Inspection Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3 text-xs">
                {/* Contrast Windowing Presets */}
                <div className="flex items-center gap-1">
                  <span className="text-[11px] font-mono text-slate-400 mr-1.5 flex items-center gap-1">
                    <Sliders className="w-3 h-3 text-sky-400" />
                    <span>WINDOW:</span>
                  </span>
                  {(
                    [
                      { id: "normal", label: "Default" },
                      { id: "high-contrast", label: "High Contrast" },
                      { id: "bone", label: "Bone Window" },
                      { id: "invert", label: "Invert Film" },
                      { id: "soft-tissue", label: "Soft Tissue" },
                    ] as const
                  ).map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setWindowPreset(preset.id)}
                      className={`px-2 py-1 rounded text-[11px] font-mono transition-colors cursor-pointer ${
                        windowPreset === preset.id
                          ? "bg-sky-500 text-white font-semibold"
                          : "text-slate-400 hover:text-white hover:bg-white/5"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {/* Zoom & Probe Affordances */}
                <div className="flex items-center gap-1.5 ml-auto">
                  <button
                    type="button"
                    title="Zoom In"
                    onClick={() => setZoomLevel((z) => Math.min(220, z + 20))}
                    className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono text-[11px] text-slate-300 w-10 text-center tabular-nums">
                    {zoomLevel}%
                  </span>
                  <button
                    type="button"
                    title="Zoom Out"
                    onClick={() => setZoomLevel((z) => Math.max(80, z - 20))}
                    className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Reset Zoom"
                    onClick={() => setZoomLevel(100)}
                    className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer ml-1"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    title="Toggle Crosshair Inspector"
                    onClick={() => setCrosshairActive((a) => !a)}
                    className={`p-1.5 rounded transition-colors cursor-pointer ${
                      crosshairActive
                        ? "bg-sky-500/20 text-sky-400 border border-sky-400/40"
                        : "text-slate-400 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Crosshair className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Radiograph Viewport */}
              <div
                ref={imageContainerRef}
                onMouseMove={handleMouseMove}
                className={`relative aspect-[4/3] rounded-lg overflow-hidden bg-black flex items-center justify-center border border-white/5 select-none ${
                  crosshairActive ? "reticle-cursor" : ""
                }`}
              >
                {image ? (
                  <div className="w-full h-full flex items-center justify-center overflow-hidden">
                    <img
                      src={image}
                      alt={activeSampleTitle}
                      referrerPolicy="no-referrer"
                      style={{
                        transform: `scale(${zoomLevel / 100})`,
                        transition: "transform 0.2s cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                      className={`max-w-full max-h-full object-contain dicom-${windowPreset}`}
                    />
                  </div>
                ) : (
                  <div className="text-center space-y-2 p-6 text-slate-400">
                    <Upload className="w-8 h-8 mx-auto text-slate-400" />
                    <p className="text-xs">No radiograph loaded. Select a sample above or upload a study.</p>
                  </div>
                )}

                {/* DICOM Telemetry Corner Overlays */}
                <div className="absolute top-2 left-2 text-[10px] font-mono text-slate-400 bg-black/60 px-2 py-0.5 rounded border border-white/10 pointer-events-none">
                  {activeSampleTitle}
                </div>
                <div className="absolute top-2 right-2 text-[10px] font-mono text-emerald-400 bg-black/60 px-2 py-0.5 rounded border border-white/10 pointer-events-none">
                  SCALE: {zoomLevel}% · {windowPreset.toUpperCase()}
                </div>
                {crosshairActive && cursorCoords && (
                  <div className="absolute bottom-2 left-2 text-[10px] font-mono text-sky-400 bg-black/80 px-2 py-0.5 rounded border border-sky-400/40 pointer-events-none tabular-nums">
                    PROBE X: {cursorCoords.x}px · Y: {cursorCoords.y}px
                  </div>
                )}
              </div>

              {/* Viewport Status Footer */}
              <div className="flex items-center justify-between text-xs text-slate-400 px-1 pt-1 font-mono">
                <span>Modality: Calibrated Radiography / CT / MRI</span>
                <span>Window Presets: DICOM Standard</span>
              </div>
            </div>
          </div>

          {/* Right Column (5 cols): Parameter Controls & Inference Results */}
          <div className="lg:col-span-5 space-y-5">
            {/* Model Architecture Selector */}
            <div className="rounded-xl border border-white/15 bg-slate-900/60 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Target Deep Learning Model:
                </span>
                <span className="text-xs font-mono text-sky-400">ROCOv2 Trained</span>
              </div>

              <div className="grid grid-cols-1 gap-2">
                {models.map((m) => {
                  const isChecked = selectedModel === m.value;
                  return (
                    <button
                      key={m.value}
                      type="button"
                      onClick={() => setSelectedModel(m.value)}
                      className={`p-3 rounded-lg border text-left transition-all cursor-pointer flex items-center justify-between ${
                        isChecked
                          ? "border-sky-400 bg-sky-500/10 shadow-sm shadow-sky-500/20"
                          : "border-white/10 bg-slate-950 hover:border-white/20"
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-semibold text-white">
                            {m.label}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {m.params} params
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {m.desc}
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ml-3 ${
                          isChecked
                            ? "border-sky-400 bg-sky-400 text-slate-950"
                            : "border-white/20"
                        }`}
                      >
                        {isChecked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Clinical Caption / Radiologist Notes Input */}
            <div className="rounded-xl border border-white/15 bg-slate-900/60 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                  Radiologist Clinical Findings:
                </span>
                <span className="text-[11px] font-mono text-slate-400">Optional text token input</span>
              </div>

              <textarea
                rows={3}
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="e.g. CT chest axial view showing aortic aneurysm with mediastinal displacement..."
                className="w-full rounded-lg border border-white/15 bg-slate-950 px-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400 font-['Plus_Jakarta_Sans'] transition-colors resize-none"
              />
              <p className="text-[11px] text-slate-400">
                The multimodal Fusion model processes both visual patch tokens and textual findings
                to elevate classification accuracy.
              </p>
            </div>

            {/* Run Analysis Trigger Button */}
            <button
              type="button"
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className={`w-full py-3.5 px-4 rounded-xl text-sm font-semibold text-white transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer ${
                isAnalyzing
                  ? "bg-slate-700 cursor-not-allowed opacity-80"
                  : "bg-sky-600 hover:bg-sky-500 shadow-sky-600/30"
              }`}
            >
              <Activity className={`w-4 h-4 ${isAnalyzing ? "animate-spin" : ""}`} />
              <span>
                {isAnalyzing
                  ? "Running Multimodal Inference..."
                  : `Analyze with ${selectedModel.toUpperCase()} Model →`}
              </span>
            </button>

            {/* Diagnostic Inference Results Card */}
            {result && (
              <div className="rounded-xl border border-white/20 bg-slate-900 p-5 space-y-5 shadow-2xl animate-in fade-in duration-300">
                {/* Result Header */}
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[10px] font-mono text-emerald-400 font-semibold tracking-wider block">
                      ANALYSIS COMPLETE
                    </span>
                    <h3 className="text-sm font-bold text-white font-['Outfit']">
                      Diagnostic Concept Summary
                    </h3>
                  </div>

                  <div className="text-right font-mono text-xs">
                    <span className="text-sky-400 font-semibold">
                      {result.model.toUpperCase()}
                    </span>
                    <span className="text-slate-400 ml-1.5 tabular-nums">
                      {result.latencyMs}ms
                    </span>
                  </div>
                </div>

                {/* Dedicated High-Impact Pneumonia Diagnostic Result Card */}
                {result.pneumoniaStatus && (
                  <div
                    className={`rounded-xl border p-4 shadow-lg relative overflow-hidden transition-all ${
                      result.pneumoniaStatus.detected
                        ? "border-rose-500/60 bg-gradient-to-br from-rose-950/70 via-[#18090f] to-[#0b0f19]"
                        : "border-emerald-500/60 bg-gradient-to-br from-emerald-950/70 via-[#061713] to-[#0b0f19]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase ${
                            result.pneumoniaStatus.detected
                              ? "bg-rose-500/20 text-rose-300 border border-rose-500/40"
                              : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                          }`}
                        >
                          {result.pneumoniaStatus.detected ? "⚠️ PATHOLOGY POSITIVE" : "✅ NORMAL / HEALTHY (NEGATIVE)"}
                        </span>
                        <h4 className="text-lg font-bold text-white font-['Outfit']">
                          {result.pneumoniaStatus.classification}
                        </h4>
                        <p className="text-[11px] font-mono text-slate-300">
                          Severity: <strong className="text-white">{result.pneumoniaStatus.severity}</strong> · Threshold: {(result.pneumoniaStatus.threshold * 100).toFixed(0)}%
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`text-2xl font-black font-mono ${
                            result.pneumoniaStatus.detected ? "text-rose-400" : "text-emerald-400"
                          }`}
                        >
                          {result.pneumoniaStatus.confidence}%
                        </span>
                        <span className="block text-[10px] text-slate-400 font-medium">Confidence</span>
                      </div>
                    </div>
                    <div className="mt-2.5 pt-2 border-t border-white/10 text-xs text-slate-200">
                      {result.pneumoniaStatus.diagnosticSummary}
                    </div>
                  </div>
                )}

                {/* Primary AI Caption */}
                <div className="space-y-1 bg-slate-950/80 p-3 rounded-lg border border-white/10">
                  <div className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                    Radiographic Finding Statement
                  </div>
                  <p className="text-xs text-slate-200 leading-relaxed font-medium">
                    {result.caption}
                  </p>
                </div>

                {/* UMLS CUI Concept Predictions */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>DETECTED CUI CONCEPTS</span>
                    <span>CONFIDENCE</span>
                  </div>

                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {result.cui.map((item) => {
                      const pct = Math.round(item.probability * 100);
                      const isHigh = pct >= 70;
                      const isMed = pct >= 40 && pct < 70;

                      return (
                        <div
                          key={item.code}
                          className="p-2 rounded bg-slate-950 border border-white/5 space-y-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2 truncate">
                              <span className="font-mono text-[11px] text-sky-400 font-bold shrink-0">
                                {item.code}
                              </span>
                              <span className="text-slate-200 font-medium truncate text-[11px]">
                                {item.term}
                              </span>
                            </div>
                            <span className="font-mono text-xs font-bold text-white tabular-nums shrink-0 ml-2">
                              {item.probability.toFixed(3)}
                            </span>
                          </div>

                          {/* Confidence Progress Bar */}
                          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full rounded-full transition-all duration-500 ${
                                isHigh
                                  ? "bg-emerald-400"
                                  : isMed
                                  ? "bg-sky-400"
                                  : "bg-slate-500"
                              }`}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Clinical Specialist Referral & Next Steps */}
                <div className="rounded-lg border border-sky-400/30 bg-sky-500/10 p-4 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-sky-300">
                    <Stethoscope className="w-4 h-4 text-sky-400" />
                    <span>Specialist Referral: {result.recommendation.specialist}</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">
                    {result.recommendation.nextStep}
                  </p>

                  <div className="space-y-1 pt-1">
                    {result.recommendation.actions.map((act, i) => (
                      <div key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                        <span className="text-sky-400 shrink-0">→</span>
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-[11px] font-mono text-slate-400 pt-1">
                    Urgency: {result.recommendation.urgency}
                  </div>
                </div>

                {/* Report Actions */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={copyDiagnosticSummary}
                    className="flex-1 py-2 rounded-lg text-xs font-semibold text-white bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {copiedReport ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Report Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Diagnostic Summary</span>
                      </>
                    )}
                  </button>

                  {onGoToBenchmarks && (
                    <button
                      type="button"
                      onClick={onGoToBenchmarks}
                      className="py-2 px-3 rounded-lg text-xs font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                    >
                      Compare in Benchmark Suite →
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}