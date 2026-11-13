import { useState, useEffect } from "react";
import { X, Download, BarChart3, TrendingUp, CheckCircle, RefreshCw } from "lucide-react";

interface BenchmarkModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ComparisonRow {
  model: string;
  f1_samples: number;
  f1_micro: number;
  precision_micro: number;
  recall_micro: number;
  threshold: number;
  params_M: number;
}

export default function BenchmarkModal({ isOpen, onClose }: BenchmarkModalProps) {
  const [data, setData] = useState<ComparisonRow[]>([]);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/status");
      if (res.ok) {
        const json = await res.json();
        if (json.comparison && Array.isArray(json.comparison)) {
          setData(json.comparison);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-3xl bg-slate-900 border border-white/15 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-['Outfit']">
                ROCOv2 Model Evaluation Benchmarks
              </h3>
              <p className="text-xs text-slate-400">
                Official test set performance metrics across all 4 deep learning architectures.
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

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Comparison Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">
                Model Comparison (Held-out Test Split):
              </span>
              <button
                type="button"
                onClick={loadData}
                className="text-xs font-mono text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
                <span>Refresh</span>
              </button>
            </div>

            <div className="overflow-x-auto border border-white/10 rounded-xl bg-slate-950">
              <table className="w-full text-left border-collapse text-xs font-mono">
                <thead>
                  <tr className="border-b border-white/10 text-slate-400 text-[11px] bg-white/5">
                    <th className="py-3 px-4">MODEL</th>
                    <th className="py-3 px-4 text-emerald-400">F1 SAMPLES</th>
                    <th className="py-3 px-4">F1 MICRO</th>
                    <th className="py-3 px-4">PRECISION</th>
                    <th className="py-3 px-4">RECALL</th>
                    <th className="py-3 px-4 text-right">PARAMS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {(data.length > 0
                    ? data
                    : [
                        { model: "fusion", f1_samples: 0.6127, f1_micro: 0.585, precision_micro: 0.6905, recall_micro: 0.5074, threshold: 0.25, params_M: 88.49 },
                        { model: "cnn", f1_samples: 0.3713, f1_micro: 0.3368, precision_micro: 0.4051, recall_micro: 0.2883, threshold: 0.2, params_M: 2.48 },
                        { model: "vit", f1_samples: 0.2801, f1_micro: 0.2701, precision_micro: 0.34, recall_micro: 0.2241, threshold: 0.25, params_M: 86.18 },
                        { model: "resnet50", f1_samples: 0.2237, f1_micro: 0.2259, precision_micro: 0.208, recall_micro: 0.2471, threshold: 0.1, params_M: 24.53 },
                      ]
                  ).map((row) => {
                    const isBest = row.model === "fusion";
                    return (
                      <tr key={row.model} className={isBest ? "bg-emerald-500/10 font-bold" : "hover:bg-white/5"}>
                        <td className="py-3 px-4 text-white uppercase flex items-center gap-1.5">
                          <span>{row.model}</span>
                          {isBest && <span className="text-[10px] text-emerald-400 font-sans font-semibold">★ TOP</span>}
                        </td>
                        <td className="py-3 px-4 text-emerald-400 tabular-nums">
                          {(row.f1_samples * 100).toFixed(1)}%
                        </td>
                        <td className="py-3 px-4 text-slate-300 tabular-nums">
                          {(row.f1_micro * 100).toFixed(1)}%
                        </td>
                        <td className="py-3 px-4 text-slate-300 tabular-nums">
                          {(row.precision_micro * 100).toFixed(1)}%
                        </td>
                        <td className="py-3 px-4 text-slate-300 tabular-nums">
                          {(row.recall_micro * 100).toFixed(1)}%
                        </td>
                        <td className="py-3 px-4 text-right text-slate-400 tabular-nums">
                          {row.params_M.toFixed(1)}M
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Loss Curves & Confusion Image Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-white/10 bg-slate-950 space-y-2">
              <div className="text-xs font-mono text-slate-400">TRAINING LOSS CONVERGENCE</div>
              <div className="aspect-[16/9] rounded-lg overflow-hidden bg-black flex items-center justify-center">
                <img
                  src="/rocov2_model/loss_curves.png"
                  alt="Training and Validation Loss Curves"
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>

            <div className="p-4 rounded-xl border border-white/10 bg-slate-950 space-y-2">
              <div className="text-xs font-mono text-slate-400">CONFUSION MATRICES HEATMAP</div>
              <div className="aspect-[16/9] rounded-lg overflow-hidden bg-black flex items-center justify-center">
                <img
                  src="/rocov2_model/confusion_matrices.png"
                  alt="Confusion Matrices per CUI Concept"
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10 bg-slate-950/80 flex items-center justify-between text-xs">
          <span className="text-slate-400">Download raw evaluation metrics:</span>
          <a
            href="/api/download/comparison.csv"
            download
            className="px-3.5 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-medium flex items-center gap-1.5 transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download comparison.csv</span>
          </a>
        </div>
      </div>
    </div>
  );
}
