import { useEffect, useState } from "react";
import { Compass, Sparkles, MapPin, Globe } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const TRAVEL_QUOTES = [
  "Mapping coordinates and local routes...",
  "Securing matching boutique hotel rooms...",
  "Consulting local culinary directories and tasting cards...",
  "Sourcing hidden lookouts and photo guides...",
  "Filtering neighborhood transit networks...",
  "Formatting packing requirements to current temperatures...",
  "Discovering lesser-known secret gardens and hidden alleys...",
  "Polishing budget allocations and money-saving hacks..."
];

export default function LoadingScreen() {
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setQuoteIndex((prev) => (prev + 1) % TRAVEL_QUOTES.length);
    }, 2800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] py-12 px-4 text-center">
      <div className="relative mb-8">
        {/* Animated Background rings */}
        <div className="absolute inset-0 bg-indigo-500/10 dark:bg-indigo-500/5 rounded-full scale-150 animate-pulse" />
        <div className="absolute inset-0 bg-violet-500/5 dark:bg-violet-500/2 rounded-full scale-200 animate-pulse delay-500" />
        
        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-xl shadow-indigo-500/20 relative z-10">
          <Compass className="w-10 h-10 animate-spin" style={{ animationDuration: "3s" }} />
        </div>
        
        <div className="absolute -top-2 -right-2 bg-amber-400 text-amber-950 p-1.5 rounded-lg shadow-md animate-bounce">
          <Sparkles className="w-4 h-4 fill-amber-950" />
        </div>
      </div>

      <div className="max-w-md space-y-4">
        <h2 className="font-sans font-extrabold text-2xl text-slate-800 dark:text-white tracking-tight">
          Consulting Vagabond AI...
        </h2>
        <p className="text-sm text-slate-400 dark:text-slate-500 font-medium">
          Our intelligent guide is structuring your travel blueprint. This takes about 10 seconds.
        </p>

        {/* Dynamic cycling quote banner */}
        <div className="bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-xl px-5 py-4 min-h-[64px] flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={quoteIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-xs font-semibold text-slate-600 dark:text-slate-300 tracking-wide flex items-center justify-center gap-2"
            >
              <Globe className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              {TRAVEL_QUOTES[quoteIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        {/* Skeleton lines representing map compilation */}
        <div className="w-full max-w-[280px] mx-auto space-y-2 pt-4">
          <div className="h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full w-full overflow-hidden relative">
            <div className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full absolute top-0 left-0 animate-[shimmer_1.5s_infinite]" style={{ width: "35%" }} />
          </div>
          <div className="flex gap-2 justify-between">
            <span className="text-[10px] uppercase font-bold text-slate-400">Compiling Itinerary</span>
            <span className="text-[10px] uppercase font-bold text-indigo-500 animate-pulse">Running</span>
          </div>
        </div>
      </div>
    </div>
  );
}
