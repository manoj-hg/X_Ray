import { useState, useMemo } from "react";
import { X, Search, Download, Database, Check } from "lucide-react";

interface CuiDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
}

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
  { cui: "C0007787", name: "Cardiomegaly", category: "Cardiology" },
  { cui: "C0034065", name: "Pulmonary Embolism", category: "Vascular Pathology" },
];

export default function CuiDirectoryModal({ isOpen, onClose }: CuiDirectoryModalProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return SAMPLE_CUIS;
    const q = query.toLowerCase();
    return SAMPLE_CUIS.filter(
      (c) => c.name.toLowerCase().includes(q) || c.cui.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-slate-900 border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-400/30 flex items-center justify-center text-sky-400">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Outfit']">
                ROCOv2 Concept Directory (500 CUIs)
              </h3>
              <p className="text-xs text-slate-400">
                UMLS standardized medical identifiers calibrated for multimodal detection.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-white/10 bg-slate-950/60">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by anatomy, pathology, or CUI code (e.g. Aorta, C0040405)..."
              className="w-full rounded-lg border border-white/15 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-400 font-mono transition-colors"
              autoFocus
            />
          </div>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto divide-y divide-white/5 p-4 space-y-1">
          {filtered.map((item) => (
            <div
              key={item.cui}
              className="p-2.5 rounded-lg hover:bg-white/5 transition-colors flex items-center justify-between text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sky-400 font-bold">{item.cui}</span>
                  <span className="text-white font-medium">{item.name}</span>
                </div>
                <div className="text-[11px] text-slate-400">{item.category}</div>
              </div>
              <span className="text-[11px] text-emerald-400 font-mono">Calibrated</span>
            </div>
          ))}
        </div>

        {/* Footer Downloads */}
        <div className="px-6 py-3.5 border-t border-white/10 bg-slate-950/80 flex items-center justify-between text-xs">
          <span className="text-slate-400">Download complete vocabularies:</span>
          <div className="flex items-center gap-2">
            <a
              href="/api/download/cui_mapping.csv"
              download
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>cui_mapping.csv</span>
            </a>
            <a
              href="/api/download/label_vocab.json"
              download
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono flex items-center gap-1.5 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-sky-400" />
              <span>label_vocab.json</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
