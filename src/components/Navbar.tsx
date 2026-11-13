import { Activity, BarChart2, Database, Upload, Cpu } from "lucide-react";

interface NavbarProps {
  currentTab: "predict" | "train";
  onTabChange: (tab: "predict" | "train") => void;
  onOpenBenchmarks: () => void;
  onOpenCuiDirectory: () => void;
}

export default function Navbar({
  currentTab,
  onTabChange,
  onOpenBenchmarks,
  onOpenCuiDirectory,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 w-full bg-[#060911]/85 backdrop-blur-md border-b border-white/5 transition-colors">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div
          onClick={() => onTabChange("predict")}
          className="flex items-center gap-2.5 cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white font-['Outfit'] block leading-none">
              Med<span className="text-sky-400">Xray</span>
            </span>
            <span className="text-[10px] font-mono text-slate-400 tracking-wider block mt-0.5">
              ROCOv2 Multi-Modal AI
            </span>
          </div>
        </div>

        {/* Center Mode Switcher: Predict vs Train Model */}
        <div className="flex items-center p-1 rounded-xl bg-slate-900/80 border border-slate-800 text-xs font-medium">
          <button
            type="button"
            onClick={() => onTabChange("predict")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              currentTab === "predict"
                ? "bg-sky-500 text-slate-950 font-bold shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Predict X-Ray</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange("train")}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              currentTab === "train"
                ? "bg-emerald-500 text-slate-950 font-bold shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <Cpu className="w-3.5 h-3.5" />
            <span>Train Model</span>
          </button>
        </div>

        {/* Secondary Links */}
        <div className="flex items-center gap-1.5 sm:gap-3 text-xs">
          <button
            type="button"
            onClick={onOpenBenchmarks}
            className="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <BarChart2 className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">Benchmarks</span>
          </button>

          <button
            type="button"
            onClick={onOpenCuiDirectory}
            className="px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Database className="w-3.5 h-3.5 text-slate-400" />
            <span className="hidden sm:inline">500 CUI</span>
          </button>
        </div>
      </div>
    </header>
  );
}