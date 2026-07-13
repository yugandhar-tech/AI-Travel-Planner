import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Check, HeartHandshake, Compass } from "lucide-react";

export default function Pricing() {
  const { state } = useAuth();

  const freeFeatures = [
    "Unlimited AI trip generation",
    "Comprehensive weather forecasting",
    "Detailed daily schedule (morning, afternoon, evening)",
    "Lodging & dining recommendations",
    "Detailed budget allocations & tips",
    "Offline packing checklists",
    "Safety guides & emergency contact info",
    "Duplicate, favorite, and delete trips",
    "Download trip itinerary as offline PDF",
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 space-y-16 transition-colors duration-300">
      <div className="text-center space-y-3">
        <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Transparent Terms
        </span>
        <h1 className="font-sans font-black text-3xl sm:text-5xl text-slate-900 dark:text-white tracking-tight">
          Simple, honest pricing.
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
          We believe travel organization should be accessible to everyone. That's why Vagabond.AI is 100% free.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
        {/* Core Free Card */}
        <div className="md:col-span-7 bg-white dark:bg-slate-900 border-2 border-indigo-500/80 rounded-3xl p-8 shadow-xl relative overflow-hidden">
          {/* Decorative badge */}
          <div className="absolute top-0 right-0 bg-indigo-500 text-white text-[10px] uppercase tracking-wider font-extrabold px-4 py-1.5 rounded-bl-xl">
            Popular
          </div>

          <div className="space-y-4">
            <h3 className="font-sans font-extrabold text-xl text-slate-800 dark:text-slate-100">
              Vagabond Free Plan
            </h3>
            <div className="flex items-baseline gap-1 border-b border-slate-100 dark:border-slate-800 pb-5">
              <span className="text-4xl font-sans font-black text-slate-900 dark:text-white">$0</span>
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">/ forever</span>
            </div>

            <ul className="space-y-3.5 pt-2">
              {freeFeatures.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 font-medium">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Informative Side Box */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-slate-50 dark:bg-slate-900/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
            <div className="w-9 h-9 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">Why is it free?</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Vagabond.AI was created to showcase elegant UX paradigms powered by Google Gemini. No payment limits or subscription boundaries are applied.
            </p>
          </div>

          <div className="text-center md:text-left">
            <Link
              to={state.isAuthenticated ? "/create-trip" : "/register"}
              className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/15 hover:shadow-indigo-600/20 transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              Start Planning Now
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
