import { Layers, Network, Zap, CheckCircle2, ShieldCheck, Microscope } from "lucide-react";

export default function Features() {
  return (
    <section id="features" className="py-16 lg:py-24 bg-[#070a12] border-b border-white/10 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Heading */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-sky-400 font-semibold">NEURAL ARCHITECTURE</span>
            <span aria-hidden="true">·</span>
            <span>Multimodal Vision & Clinical NLP</span>
            <span aria-hidden="true">·</span>
            <span>ROCOv2 Evaluation</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-['Outfit'] text-balance">
            Engineered for Precision Across Clinical Imaging Modalities
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed font-['Plus_Jakarta_Sans']">
            Radiology interpretation requires resolving subtle density gradations and anatomical
            correlations. Med_Xray deploys an asymmetric multimodal transformer that synergizes
            radiograph visual features with clinical language semantics.
          </p>
        </div>

        {/* 3-Column Architecture Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1: Multimodal Fusion Engine */}
          <div className="rounded-2xl border border-white/15 bg-slate-900/60 overflow-hidden shadow-xl flex flex-col group hover:border-sky-400/50 transition-all">
            <div className="relative aspect-[4/3] bg-slate-950 overflow-hidden">
              <img
                src="/src/assets/images/multimodal_ai_fusion_1793944031521.jpg"
                alt="Multimodal AI Fusion Architecture with Brain MRI and Attention Tokens"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-black/70 text-sky-400 border border-sky-400/40">
                FUSION F1: 61.3%
              </div>
            </div>

            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold">
                  <Network className="w-4 h-4" />
                  <span>ViT-B/16 + CLINICAL TEXT</span>
                </div>

                <h3 className="text-lg font-bold text-white font-['Outfit']">
                  Joint Cross-Modal Embedding
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Vision Transformer patch tokens (768-dim) are concatenated with deep text MLP
                  embeddings (4000 → 512 → 256) to resolve radiological ambiguities that vision-only
                  models miss.
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-slate-400 space-y-1">
                <div>• Precision Micro: 69.1%</div>
                <div>• Recall Micro: 50.7%</div>
              </div>
            </div>
          </div>

          {/* Card 2: Volumetric Anatomic Localization */}
          <div className="rounded-2xl border border-white/15 bg-slate-900/60 overflow-hidden shadow-xl flex flex-col group hover:border-emerald-400/50 transition-all">
            <div className="relative aspect-[4/3] bg-slate-950 overflow-hidden">
              <img
                src="/src/assets/images/thoracic_ct_rendering_1793944031240.jpg"
                alt="Volumetric Thoracic Chest CT Radiograph Anatomic Localization"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
              />
              <div className="absolute top-3 left-3 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-black/70 text-emerald-400 border border-emerald-400/40">
                500 CUI TAXONOMY
              </div>
            </div>

            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-semibold">
                  <Microscope className="w-4 h-4" />
                  <span>UMLS ONTOLOGY MAPPING</span>
                </div>

                <h3 className="text-lg font-bold text-white font-['Outfit']">
                  Standardized Anatomic Entities
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Every detected radiographic finding maps to an authenticated UMLS Concept Unique
                  Identifier (CUI), facilitating seamless EHR interoperability and clinical
                  auditing.
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-slate-400 space-y-1">
                <div>• Calibrated Multi-Label Sigmoid Output</div>
                <div>• Verified Anatomical Hierarchy</div>
              </div>
            </div>
          </div>

          {/* Card 3: Real-Time PACS Workstation Integration */}
          <div className="rounded-2xl border border-white/15 bg-slate-900/60 overflow-hidden shadow-xl flex flex-col group hover:border-sky-400/50 transition-all">
            <div className="relative aspect-[4/3] bg-slate-950 p-6 flex flex-col justify-between border-b border-white/10">
              <div className="flex items-center justify-between font-mono text-xs text-slate-400">
                <span>BENCHMARK COMPARISON</span>
                <span className="text-sky-400">ROCOv2 TEST SET</span>
              </div>

              <div className="space-y-3 py-2">
                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-white font-semibold">Multimodal Fusion</span>
                    <span className="text-emerald-400 tabular-nums">0.613 F1</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-emerald-400 h-full w-[61%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-300">Simple CNN</span>
                    <span className="text-sky-400 tabular-nums">0.371 F1</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-sky-400 h-full w-[37%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-400">ViT-B/16 Vision</span>
                    <span className="text-slate-400 tabular-nums">0.280 F1</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-slate-500 h-full w-[28%]" />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-mono mb-1">
                    <span className="text-slate-400">ResNet-50</span>
                    <span className="text-slate-400 tabular-nums">0.224 F1</span>
                  </div>
                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="bg-slate-600 h-full w-[22%]" />
                  </div>
                </div>
              </div>

              <div className="text-[10px] font-mono text-slate-400">
                Sample-averaged F1 evaluated on held-out test splits.
              </div>
            </div>

            <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-semibold">
                  <Zap className="w-4 h-4" />
                  <span>HIGH-THROUGHPUT RUNTIME</span>
                </div>

                <h3 className="text-lg font-bold text-white font-['Outfit']">
                  Sub-45ms Decision Support
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Optimized tensor inference pipeline designed for zero-lag radiologist interaction,
                  allowing instantaneous second-opinion verification during clinical review.
                </p>
              </div>

              <div className="pt-3 border-t border-white/10 text-[11px] font-mono text-slate-400 space-y-1">
                <div>• Single-Study GPU/CPU Latency: &lt; 45ms</div>
                <div>• Automated OOD Guardrail Included</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}