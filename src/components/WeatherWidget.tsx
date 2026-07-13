import { WeatherInfo } from "../types";
import { Cloud, Sun, Thermometer, Umbrella, Info, HelpCircle } from "lucide-react";

interface WeatherWidgetProps {
  weather: WeatherInfo;
}

export default function WeatherWidget({ weather }: WeatherWidgetProps) {
  // Simple check to match a matching icon
  const getConditionsIcon = (conds: string) => {
    const lower = conds.toLowerCase();
    if (lower.includes("rain") || lower.includes("shower") || lower.includes("storm")) {
      return <Umbrella className="w-8 h-8 text-blue-500 animate-bounce" />;
    }
    if (lower.includes("sun") || lower.includes("clear") || lower.includes("warm") || lower.includes("hot")) {
      return <Sun className="w-8 h-8 text-amber-500 animate-pulse" />;
    }
    return <Cloud className="w-8 h-8 text-slate-500 dark:text-slate-400" />;
  };

  return (
    <div className="bg-gradient-to-br from-indigo-50/40 via-white to-sky-50/20 dark:from-slate-900/40 dark:via-slate-950 dark:to-slate-900/20 border border-indigo-100/60 dark:border-indigo-950/40 rounded-2xl p-6 shadow-sm relative overflow-hidden transition-all duration-300">
      {/* Decorative Blur */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-sky-400/10 dark:bg-sky-500/5 rounded-full blur-2xl" />
      
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-4 mb-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-500 dark:text-indigo-400">
            Climate Insights
          </span>
          <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 mt-0.5">
            Destination Weather
          </h3>
        </div>
        <div className="p-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400">
          <Thermometer className="w-5 h-5" />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* Expected Conditions & Temperature */}
        <div className="flex items-start gap-4">
          <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-xs shrink-0">
            {getConditionsIcon(weather.expectedConditions)}
          </div>
          <div className="space-y-1">
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Expected Temperature</span>
            <div className="text-2xl font-extrabold font-sans text-slate-800 dark:text-white">
              {weather.averageTemp}
            </div>
            <div className="text-sm font-semibold text-slate-600 dark:text-slate-300">
              {weather.climateType}
            </div>
          </div>
        </div>

        {/* Detailed Condition description */}
        <div className="space-y-3 bg-white/40 dark:bg-slate-900/40 rounded-xl p-4 border border-slate-100/60 dark:border-slate-800/40">
          <div className="flex items-start gap-2">
            <Info className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
            <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
              <strong className="text-slate-700 dark:text-slate-300 block mb-0.5">Conditions summary:</strong>
              {weather.expectedConditions}
            </div>
          </div>
        </div>
      </div>

      {/* Packing Weather Tip */}
      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800/60 flex items-start gap-3">
        <div className="p-1.5 rounded-lg bg-sky-50 dark:bg-sky-950/30 text-sky-600 dark:text-sky-400 shrink-0">
          <HelpCircle className="w-4 h-4" />
        </div>
        <div className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
          <span className="font-semibold text-slate-700 dark:text-slate-300">Packing Advice: </span>
          {weather.packingWeatherTip}
        </div>
      </div>
    </div>
  );
}
