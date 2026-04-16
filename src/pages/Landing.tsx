import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Plus, Sparkles, ArrowRight, Globe, MousePointer2 } from "lucide-react";
import PremiumCard from "@/components/ui/PremiumCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { analyzeWebsite } from "@/services/geminiService";
import { toast } from "sonner";
import { useProject } from "@/context/ProjectContext";

interface LandingProps {
  onStartManual: () => void;
  onAnalysisComplete: (data: any) => void;
}

export default function Landing({ onStartManual, onAnalysisComplete }: LandingProps) {
  const [url, setUrl] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { setSelection, setCurrentProject } = useProject();

  const handleAnalyze = async () => {
    if (!url) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeWebsite(url);
      onAnalysisComplete(result);
      toast.success("Analysis complete. Suggestions generated.");
    } catch (error) {
      console.error(error);
      toast.error("Failed to analyze website. Please try manual build.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-20">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-12 flex flex-col items-center text-center"
      >
        <h1 className="mb-4 text-6xl font-bold tracking-tighter sm:text-8xl">
          HYNEX <span className="text-white/20">LABS</span>
        </h1>
        <p className="text-xl text-white/60">Integrated Digital Experiences</p>
        
        <div className="mt-8 flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[10px] uppercase tracking-widest text-white/60">
          <Sparkles className="h-3 w-3 text-blue-400" />
          Powered by Gemini 1.5 Flash AI Analysis
        </div>
      </motion.div>

      <div className="w-full max-w-2xl">
        <PremiumCard hover={false} className="mb-8 p-2 border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex-1 px-4">
              <input
                type="text"
                placeholder="Paste website URL or start manually"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full bg-transparent py-4 text-lg outline-none placeholder:text-white/40"
              />
            </div>
            <Button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !url}
              className="h-14 rounded-xl px-8 transition-all hover:scale-105 bg-white text-black hover:bg-white/90"
            >
              {isAnalyzing ? (
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                >
                  <Sparkles className="h-5 w-5" />
                </motion.div>
              ) : (
                "Analyze"
              )}
            </Button>
          </div>
        </PremiumCard>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <PremiumCard 
            onClick={() => {
              setCurrentProject(null);
              setSelection({ pages: [], features: [], addons: [], designMultiplier: 1 });
              onStartManual();
            }} 
            className="group cursor-pointer border-white/10 hover:border-white/20"
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 transition-colors group-hover:bg-white group-hover:text-black">
              <MousePointer2 className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Build Manually</h3>
            <p className="text-sm text-white/60">Structured selection for precise estimation.</p>
            <ArrowRight className="mt-4 h-5 w-5 opacity-0 transition-all group-hover:translate-x-2 group-hover:opacity-100" />
          </PremiumCard>

          <PremiumCard 
            className="group border-white/5 bg-white/[0.02] cursor-pointer hover:border-white/20"
            onClick={() => {
              setCurrentProject(null);
              setSelection({
                pages: ["Landing Page", "About Us", "Contact"],
                features: ["Authentication"],
                addons: ["SEO Optimization"],
                designMultiplier: 1
              });
              toast.success("Starter Template loaded");
              onStartManual();
            }}
          >
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 transition-colors group-hover:bg-white group-hover:text-black">
              <Globe className="h-6 w-6" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Starter Template</h3>
            <p className="text-sm text-white/60">Pre-configured standard business website.</p>
            <ArrowRight className="mt-4 h-5 w-5 opacity-0 transition-all group-hover:translate-x-2 group-hover:opacity-100" />
          </PremiumCard>
        </div>
      </div>
    </div>
  );
}
