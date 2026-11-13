import { useState, useMemo } from "react";
import { Database, Search, Download, FileSpreadsheet, Layers, CheckCircle2 } from "lucide-react";

const SAMPLE_CUIS = [
  { cui: "C0040405", name: "X-Ray Computed Tomography", category: "Imaging Modality" },
  { cui: "C0024485", name: "Magnetic Resonance Imaging", category: "Imaging Modality" },
  { cui: "C0041618", name: "Ultrasonography", category: "Imaging Modality" },
  { cui: "C0002978", name: "Angiogram", category: "Imaging Modality" },
  { cui: "C1306645", name: "Plain X-Ray", category: "Imaging Modality" },
  { cui: "C0034052", name: "Pulmonary Artery Structure", category: "Cardiopulmonary Anatomy" },
  { cui: "C0003483", name: "Aorta", category: "Cardiopulmonary Anatomy" },
  { cui: "C0025066", name: "Mediastinum", category: "Cardiopulmonary Anatomy" },
  { cui: "C0032227", name: "Pleural Effusion", category: "Pulmonary Pathology" },
  { cui: "C0032285", name: "Pneumonia", category: "Pulmonary Pathology" },
  { cui: "C0040053", name: "Thrombosis", category: "Vascular Pathology" },
  { cui: "C0018944", name: "Hematoma", category: "Vascular Pathology" },
  { cui: "C0027651", name: "Neoplasms", category: "Oncology" },
  { cui: "C0024204", name: "Lymph Nodes", category: "Lymphatic Anatomy" },
  { cui: "C0027540", name: "Necrosis", category: "Cellular Pathology" },
  { cui: "C0013609", name: "Localized Edema", category: "Fluid Pathology" },
  { cui: "C0224417", name: "Structure of Iliopsoas Muscle", category: "Musculoskeletal Anatomy" },
  { cui: "C0016658", name: "Fractures, Bone", category: "Orthopedic Pathology" },
];

export default function Dataset() {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredCuis = useMemo(() => {
    if (!searchQuery.trim()) return SAMPLE_CUIS;
    const q = searchQuery.toLowerCase();
    return SAMPLE_CUIS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.cui.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  return (
    <section id="dataset" className="py-16 lg:py-24 bg-[#070a12] border-b border-white/10 text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="max-w-3xl space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
            <span className="text-sky-400 font-semibold">ROCOv2 DATASET</span>
            <span aria-hidden="true">·</span>
            <span>Radiology Objects in Context</span>
            <span aria-hidden="true">·</span>
            <span>UMLS Metathesaurus</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white font-['Outfit']">
            Comprehensive Multimodal Radiology Benchmark
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed font-['Plus_Jakarta_Sans']">
            The ROCOv2 dataset standardizes multimodal medical machine learning by coupling diverse
            radiological imaging modalities (CT, MRI, Ultrasound, DSA) with verified clinical captions
            and curated Concept Unique Identifiers (CUI).
          </p>
        </div>

        {/* Dataset Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="rounded-xl border border-white/15 bg-slate-900/60 p-6 space-y-2">
            <div className="text-3xl font-bold font-mono text-white">03 Splits</div>
            <div className="text-xs uppercase font-mono text-sky-400 font-semibold">
              Train · Validation · Test
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Standardized independent evaluation splits ensuring zero data leakage across patient studies.
            </p>
          </div>

          <div className="rounded-xl border border-white/15 bg-slate-900/60 p-6 space-y-2">
            <div className="text-3xl font-bold font-mono text-white">500 Labels</div>
            <div className="text-xs uppercase font-mono text-emerald-400 font-semibold">
              Target Vocabulary Size
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              The 500 highest-frequency clinical concepts indexed according to UMLS medical taxonomies.
            </p>
          </div>

          <div className="rounded-xl border border-white/15 bg-slate-900/60 p-6 space-y-2">
            <div className="text-3xl font-bold font-mono text-white">Multimodal</div>
            <div className="text-xs uppercase font-mono text-cyan-400 font-semibold">
              Pixel Grids + Radiology Reports
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Images aligned with detailed radiographic findings, organ measurements, and clinical notes.
            </p>
          </div>
        </div>

        {/* Interactive CUI Explorer & Search Tool */}
        <div className="rounded-2xl border border-white/15 bg-slate-900/80 p-6 lg:p-8 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-white font-['Outfit']">
                UMLS CUI Concept Taxonomy Explorer
              </h3>
              <p className="text-xs text-slate-400">
                Search mapped medical concept identifiers and their clinical canonical names.
              </p>
            </div>

            <div className="relative w-full md:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CUI, term, or modality..."
                className="w-full rounded-lg border border-white/15 bg-slate-950 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400 font-mono transition-colors"
              />
            </div>
          </div>

          {/* CUI Table */}
          <div className="overflow-x-auto border border-white/10 rounded-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-slate-950 text-slate-400 font-mono text-[11px]">
                  <th className="py-3 px-4 font-semibold">CUI CODE</th>
                  <th className="py-3 px-4 font-semibold">CANONICAL MEDICAL TERM</th>
                  <th className="py-3 px-4 font-semibold">ONTOLOGY DOMAIN</th>
                  <th className="py-3 px-4 font-semibold text-right">MAPPING STATUS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-mono">
                {filteredCuis.map((item) => (
                  <tr key={item.cui} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 text-sky-400 font-bold">{item.cui}</td>
                    <td className="py-3 px-4 text-white font-sans font-medium">{item.name}</td>
                    <td className="py-3 px-4 text-slate-400 font-sans">{item.category}</td>
                    <td className="py-3 px-4 text-right">
                      <span className="text-[11px] text-emerald-400">● Calibrated</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Download Artifact Strip */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10 text-xs">
            <div className="text-slate-400">
              Complete ontology mapping available in raw CSV format.
            </div>
            <div className="flex items-center gap-2">
              <a
                href="/api/download/cui_mapping.csv"
                download
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Download cui_mapping.csv</span>
              </a>
              <a
                href="/api/download/label_vocab.json"
                download
                className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-sky-400" />
                <span>Download label_vocab.json</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}