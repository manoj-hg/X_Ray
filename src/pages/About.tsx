import { ShieldCheck, Stethoscope, FileCode, ExternalLink } from "lucide-react";

export default function About() {
  return (
    <section id="about" className="py-16 lg:py-24 bg-[#070a12] text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-sky-400 font-semibold">ABOUT & CLINICAL ETHICS</span>
            <span aria-hidden="true">·</span>
            <span>Radiologist-in-the-Loop</span>
            <span aria-hidden="true">·</span>
            <span>Multimodal Diagnostic AI</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-['Outfit']">
            Empirical Rigor for Medical Machine Learning
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed font-['Plus_Jakarta_Sans']">
            Med_Xray was engineered as an assistive clinical decision-support engine. By transforming
            unstructured medical pixel data into standardized UMLS medical concepts, the platform
            bridges raw diagnostic scans with clinical knowledge systems.
          </p>
        </div>

        {/* 3 Ethical Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="rounded-xl border border-white/15 bg-slate-900/60 p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Stethoscope className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white font-['Outfit']">
              Assistive Clinical Verification
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Designed not to replace clinical judgment, but to serve as a fast second-look audit tool
              that highlights potentially overlooked anatomical findings and subtle pathological markers.
            </p>
          </div>

          <div className="rounded-xl border border-white/15 bg-slate-900/60 p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white font-['Outfit']">
              Out-of-Distribution Guardrails
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Equipped with active domain validation that detects non-radiological inputs (such as everyday
              consumer photos) and gracefully informs clinicians rather than hallucinating false pathology.
            </p>
          </div>

          <div className="rounded-xl border border-white/15 bg-slate-900/60 p-6 space-y-3">
            <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-400">
              <FileCode className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white font-['Outfit']">
              Open Research Reproducibility
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              All 4 model configurations (SimpleCNN, ResNet50, ViT, Fusion), training loss histories, and
              test evaluation metrics are open, auditable, and downloadable directly from the benchmark suite.
            </p>
          </div>
        </div>

        {/* Footer info strip */}
        <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-slate-400">
          <div>
            Med_Xray Radiology Platform · Calibrated on ROCOv2 Benchmark
          </div>
          <div className="flex items-center gap-4">
            <span>UMLS Concept Taxonomy</span>
            <span aria-hidden="true">·</span>
            <span>Vision Transformer Patch Architecture</span>
          </div>
        </div>
      </div>
    </section>
  );
}