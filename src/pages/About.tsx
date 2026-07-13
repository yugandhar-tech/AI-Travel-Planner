import { Compass, Landmark, CheckCircle, Sparkles } from "lucide-react";

export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-12 transition-colors duration-300 text-slate-700 dark:text-slate-300">
      <div className="text-center space-y-3">
        <div className="mx-auto h-12 w-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/60 shadow-xs">
          <Landmark className="w-6 h-6 animate-pulse" />
        </div>
        <h1 className="font-sans font-black text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
          About Vagabond.AI
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto">
          Our mission is to replace manual travel planning spreadsheets with high-fidelity, unified AI itineraries.
        </p>
      </div>

      {/* Philosophy block */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-8 rounded-2xl shadow-xs space-y-5">
        <h2 className="font-bold text-xl text-slate-800 dark:text-slate-100 font-sans border-b border-slate-100 dark:border-slate-800 pb-3">
          Our Method
        </h2>
        <p className="text-sm leading-relaxed">
          Traditional travel planning requires cross-referencing multiple separate weather trackers, maps, travel logs, dining guides, and budget estimators. This tedious process takes days of manual search.
        </p>
        <p className="text-sm leading-relaxed">
          Vagabond.AI automates this entirely using the Google Gemini 3.5 AI model. By supplying essential travel metrics—such as interests, transportation favorites, budget level, and traveling party size—the model compiles a comprehensive travel plan within 10 seconds.
        </p>
      </section>

      {/* Core Values / Pillars */}
      <section className="space-y-4">
        <h2 className="font-bold text-lg text-slate-800 dark:text-slate-100 font-sans">
          Key Core Pillars
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex gap-3 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-800">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Zero-Waste Budgets</h3>
              <p className="text-xs text-slate-400 mt-1">Estimations tailored to your specific travel budget with local money-saving suggestions.</p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-800">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Absolute Privacy</h3>
              <p className="text-xs text-slate-400 mt-1">Every travel itinerary is isolated securely with custom JSON web tokens; your travels belong to you.</p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-800">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Local customs and safety</h3>
              <p className="text-xs text-slate-400 mt-1">Get precise safety notes, custom numbers for police and ambulance services, and cultural rules.</p>
            </div>
          </div>
          <div className="flex gap-3 p-4 bg-slate-50 dark:bg-slate-900/40 rounded-xl border border-slate-100 dark:border-slate-800">
            <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-semibold text-sm text-slate-800 dark:text-slate-100">Copyable Map Searches</h3>
              <p className="text-xs text-slate-400 mt-1">Landmarks are returned with exact Google Maps search terms to let you copy and route instantly.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
