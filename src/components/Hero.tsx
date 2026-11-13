import { ArrowRight, Cpu, Layers, Sparkles, Zap, ShieldCheck } from "lucide-react";

interface HeroProps {
  onAnalyzeClick: () => void;
  onBenchmarkClick: () => void;
}

export default function Hero({ onAnalyzeClick, onBenchmarkClick }: HeroProps) {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-24 border-b border-white/10 bg-[#070a12]">
      {/* Background radial glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-sky-500/10 blur-[130px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* 2-Column Split Console */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Descriptive & CTAs */}
          <div className="lg:col-span-7 space-y-6">
            {/* Unboxed Metadata Header (No static pills) */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
              <span className="text-sky-400 font-semibold">ROCOv2 MULTIMODAL SUITE</span>
              <span aria-hidden="true">·</span>
              <span>Vision Transformer & Text Fusion</span>
              <span aria-hidden="true">·</span>
              <span>500 CUI Vocabulary</span>
            </div>

            {/* Headline with balanced wrap */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white font-['Outfit'] leading-[1.15] text-balance">
              Diagnostic Radiography Intelligence at{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-400">
                Clinical Resolution
              </span>
            </h1>

            {/* Description */}
            <p className="text-base text-slate-300 leading-relaxed max-w-2xl font-['Plus_Jakarta_Sans']">
              Trained on extensive clinical radiography datasets, Med_Xray performs multimodal
              radiographic concept detection across CT, MRI, X-Ray, Ultrasound, and Angiography.
              By fusing Vision Transformer spatial tokens with clinical language embeddings, it
              maps observations directly to standardized UMLS CUI identifiers with calibrated
              probabilities.
            </p>

            {/* Action Button Strip */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={onAnalyzeClick}
                className="px-5 py-3 rounded-lg text-sm font-semibold text-white bg-sky-600 hover:bg-sky-500 transition-all shadow-lg shadow-sky-600/25 flex items-center gap-2 cursor-pointer"
              >
                <span>Launch Diagnostic Console</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onBenchmarkClick}
                className="px-5 py-3 rounded-lg text-sm font-medium text-slate-300 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 transition-all flex items-center gap-2 cursor-pointer"
              >
                <span>Compare 4 Deep Learning Models</span>
              </button>
            </div>

            {/* Domain Verification Guarantee */}
            <div className="flex items-center gap-2 text-xs text-slate-400 pt-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Strictly calibrated for medical imaging modalities · Includes automated non-medical photo guardrails</span>
            </div>
          </div>

          {/* Right Column: High-Fidelity Medical Workstation Preview */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border border-white/15 bg-slate-900/60 p-2 shadow-2xl overflow-hidden backdrop-blur-sm group">
              {/* Corner Reticle Accents */}
              <div className="absolute top-3 left-3 w-3 h-3 border-t-2 border-l-2 border-sky-400/80 pointer-events-none" />
              <div className="absolute top-3 right-3 w-3 h-3 border-t-2 border-r-2 border-sky-400/80 pointer-events-none" />
              <div className="absolute bottom-3 left-3 w-3 h-3 border-b-2 border-l-2 border-sky-400/80 pointer-events-none" />
              <div className="absolute bottom-3 right-3 w-3 h-3 border-b-2 border-r-2 border-sky-400/80 pointer-events-none" />

              {/* High-Fidelity Diagnostic Suite Asset */}
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-slate-950">
                <img
                  src="/src/assets/images/hero_radiology_suite_1793944031095.jpg"
                  alt="Modern Hospital Diagnostic Radiology Suite with DICOM Workstation"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                />

                {/* Technical HUD Overlay Bar */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 flex items-end justify-between">
                  <div className="font-mono text-xs text-slate-300 space-y-0.5">
                    <div className="text-[10px] text-sky-400 font-bold tracking-wider">
                      RADIOLOGY READING SUITE 04
                    </div>
                    <div>AXIAL CHEST CT · SLICE #142</div>
                  </div>
                  <div className="font-mono text-[11px] text-right text-emerald-400 bg-black/60 px-2 py-1 rounded border border-emerald-500/30">
                    CALIBRATED 0.5mm
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width Quantitative KPI Strip */}
        <div className="mt-14 pt-8 border-t border-white/10 grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">
              61.3<span className="text-sky-400 text-lg ml-0.5">%</span>
            </div>
            <div className="text-xs uppercase font-mono text-slate-400 tracking-wider">
              Multimodal Fusion F1
            </div>
            <p className="text-xs text-slate-400">Outperforms vision-only ViT (28.0%) and CNN</p>
          </div>

          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">
              500
            </div>
            <div className="text-xs uppercase font-mono text-slate-400 tracking-wider">
              UMLS CUI Concepts
            </div>
            <p className="text-xs text-slate-400">Anatomy, modalities & pathological entities</p>
          </div>

          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">
              88.5<span className="text-sky-400 text-lg ml-0.5">M</span>
            </div>
            <div className="text-xs uppercase font-mono text-slate-400 tracking-wider">
              Parameters Architecture
            </div>
            <p className="text-xs text-slate-400">ViT-B/16 (768d) + Text MLP (4000→512→256)</p>
          </div>

          <div className="space-y-1">
            <div className="text-2xl sm:text-3xl font-bold font-mono text-white tabular-nums">
              &lt; 45<span className="text-emerald-400 text-lg ml-0.5">ms</span>
            </div>
            <div className="text-xs uppercase font-mono text-slate-400 tracking-wider">
              Inference Latency
            </div>
            <p className="text-xs text-slate-400">Real-time clinical throughput per study</p>
          </div>
        </div>
      </div>
    </section>
  );
}