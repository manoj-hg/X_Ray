import { useState } from "react";
import Navbar from "./components/Navbar";
import LightboxWorkstation from "./pages/LightboxWorkstation";
import TrainModelStudio from "./pages/TrainModelStudio";
import BenchmarkModal from "./components/BenchmarkModal";
import CuiDirectoryModal from "./components/CuiDirectoryModal";

export default function App() {
  const [currentTab, setCurrentTab] = useState<"predict" | "train">("predict");
  const [benchmarksOpen, setBenchmarksOpen] = useState(false);
  const [cuiDirectoryOpen, setCuiDirectoryOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100 flex flex-col font-['Plus_Jakarta_Sans'] select-none">
      {/* Sleek Minimal Header */}
      <Navbar
        currentTab={currentTab}
        onTabChange={setCurrentTab}
        onOpenBenchmarks={() => setBenchmarksOpen(true)}
        onOpenCuiDirectory={() => setCuiDirectoryOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col">
        {currentTab === "predict" ? (
          <LightboxWorkstation
            onOpenBenchmarks={() => setBenchmarksOpen(true)}
            onOpenCuiDirectory={() => setCuiDirectoryOpen(true)}
            onSwitchToTrain={() => setCurrentTab("train")}
          />
        ) : (
          <TrainModelStudio
            onSwitchToPredict={() => setCurrentTab("predict")}
          />
        )}
      </main>

      {/* Discreet Minimal Footer */}
      <footer className="border-t border-white/5 bg-[#05070d] py-4 text-xs text-slate-500">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white font-['Outfit']">
              Med<span className="text-sky-400">Xray</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Multimodal Radiograph Prediction & Training</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <button
              type="button"
              onClick={() => setCurrentTab(currentTab === "predict" ? "train" : "predict")}
              className="text-sky-400 hover:text-sky-300 font-medium transition-colors cursor-pointer"
            >
              {currentTab === "predict" ? "Switch to Model Training →" : "← Back to X-Ray Predictor"}
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setBenchmarksOpen(true)}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              Model Metrics
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => setCuiDirectoryOpen(true)}
              className="hover:text-slate-300 transition-colors cursor-pointer"
            >
              UMLS Taxonomy
            </button>
            <span aria-hidden="true">·</span>
            <a
              href="/api/download/fusion.pt"
              download
              className="text-emerald-400 hover:text-emerald-300 transition-colors font-mono"
            >
              fusion.pt ↓
            </a>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <BenchmarkModal
        isOpen={benchmarksOpen}
        onClose={() => setBenchmarksOpen(false)}
      />

      <CuiDirectoryModal
        isOpen={cuiDirectoryOpen}
        onClose={() => setCuiDirectoryOpen(false)}
      />
    </div>
  );
}
