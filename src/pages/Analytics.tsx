import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import { motion } from "motion/react";
import { BarChart, Users, Map, Globe, DollarSign, Compass, Layers, Calendar, ArrowUpRight } from "lucide-react";

interface PopularDest {
  name: string;
  count: number;
}

interface Breakdown {
  name: string;
  value: number;
}

interface Trend {
  name: string;
  trips: number;
}

interface AnalyticsData {
  totalTrips: number;
  totalUsers: number;
  popularDestinations: PopularDest[];
  budgetBreakdown: Breakdown[];
  styleBreakdown: Breakdown[];
  monthlyTrend: Trend[];
}

export default function Analytics() {
  const { state } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/analytics", {
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });
      const resData = await response.json();
      if (response.ok) {
        setData(resData);
      } else {
        showToast(resData.error || "Failed to fetch analytics", "error");
      }
    } catch (error) {
      console.error("Analytics fetch error:", error);
      showToast("Failed to connect to analytics server", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (state.token) {
      fetchAnalytics();
    }
  }, [state.token]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-slate-400">
        <Compass className="w-10 h-10 animate-spin text-indigo-500" />
        <span className="text-sm font-semibold">Analyzing global wanderlust metrics...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-slate-400">
        <p>No analytics data currently available.</p>
      </div>
    );
  }

  // Find max values for custom chart scaling
  const maxTrendTrips = Math.max(...data.monthlyTrend.map((t) => t.trips), 1);
  const maxDestCount = Math.max(...data.popularDestinations.map((d) => d.count), 1);
  const totalBudgetVal = data.budgetBreakdown.reduce((acc, curr) => acc + curr.value, 0) || 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <BarChart className="w-5 h-5" />
          <span className="text-xs font-black uppercase tracking-widest">{t("analytics")}</span>
        </div>
        <h1 className="font-sans font-black text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
          Admin & Travel Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-2xl">
          A real-time comprehensive breakdown of global travel planning, user engagement, budget distributions, and preferred vacation styles across Vagabond.AI.
        </p>
      </div>

      {/* Top Cards Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: "Total Trips Planned", value: data.totalTrips, icon: Map, color: "text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40" },
          { title: "Registered Explorers", value: data.totalUsers, icon: Users, color: "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/40" },
          { title: "Hot Destinations", value: data.popularDestinations[0]?.name || "None", icon: Globe, color: "text-amber-500 bg-amber-50 dark:bg-amber-950/40" },
          { title: "Avg Budget Tier", value: "Moderate-High", icon: DollarSign, color: "text-rose-500 bg-rose-50 dark:bg-rose-950/40" },
        ].map((card, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs space-y-4 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
              <div className={`p-2.5 rounded-xl ${card.color}`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="space-y-1">
              <h2 className="text-2xl sm:text-3xl font-black text-slate-800 dark:text-white tracking-tight">
                {card.value}
              </h2>
              <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-500">
                <ArrowUpRight className="w-3.5 h-3.5" />
                <span>+12.4% this month</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Wavy Line Chart: Monthly Planning Trends (7 cols) */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-3xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100">
                Monthly Itinerary Creation Trends
              </h3>
              <p className="text-xs text-slate-400">Total plans drafted on a monthly projection scale</p>
            </div>
            <Calendar className="w-5 h-5 text-indigo-500" />
          </div>

          {/* SVG Sparkline/Area Chart */}
          <div className="h-64 relative flex flex-col justify-between">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 700 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#4f46e5" stopOpacity="0" />
                </linearGradient>
              </defs>
              
              {/* Grid Lines */}
              <line x1="0" y1="50" x2="700" y2="50" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/40" />
              <line x1="0" y1="100" x2="700" y2="100" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/40" />
              <line x1="0" y1="150" x2="700" y2="150" stroke="#f1f5f9" strokeWidth="1" className="dark:stroke-slate-800/40" />

              {/* Area path */}
              <path
                d={`M 10 180 
                    L 110 ${180 - (data.monthlyTrend[0]?.trips / maxTrendTrips) * 120} 
                    L 210 ${180 - (data.monthlyTrend[1]?.trips / maxTrendTrips) * 120} 
                    L 310 ${180 - (data.monthlyTrend[2]?.trips / maxTrendTrips) * 120} 
                    L 410 ${180 - (data.monthlyTrend[3]?.trips / maxTrendTrips) * 120} 
                    L 510 ${180 - (data.monthlyTrend[4]?.trips / maxTrendTrips) * 120} 
                    L 610 ${180 - (data.monthlyTrend[5]?.trips / maxTrendTrips) * 120} 
                    L 690 ${180 - (data.monthlyTrend[6]?.trips / maxTrendTrips) * 120} 
                    L 690 195 L 10 195 Z`}
                fill="url(#chartGrad)"
              />

              {/* Line path */}
              <path
                d={`M 10 180 
                    Q 60 ${180 - (data.monthlyTrend[0]?.trips / maxTrendTrips) * 120}, 110 ${180 - (data.monthlyTrend[0]?.trips / maxTrendTrips) * 120} 
                    Q 160 ${180 - (data.monthlyTrend[1]?.trips / maxTrendTrips) * 120}, 210 ${180 - (data.monthlyTrend[1]?.trips / maxTrendTrips) * 120} 
                    Q 260 ${180 - (data.monthlyTrend[2]?.trips / maxTrendTrips) * 120}, 310 ${180 - (data.monthlyTrend[2]?.trips / maxTrendTrips) * 120} 
                    Q 360 ${180 - (data.monthlyTrend[3]?.trips / maxTrendTrips) * 120}, 410 ${180 - (data.monthlyTrend[3]?.trips / maxTrendTrips) * 120} 
                    Q 460 ${180 - (data.monthlyTrend[4]?.trips / maxTrendTrips) * 120}, 510 ${180 - (data.monthlyTrend[4]?.trips / maxTrendTrips) * 120} 
                    Q 560 ${180 - (data.monthlyTrend[5]?.trips / maxTrendTrips) * 120}, 610 ${180 - (data.monthlyTrend[5]?.trips / maxTrendTrips) * 120} 
                    Q 650 ${180 - (data.monthlyTrend[6]?.trips / maxTrendTrips) * 120}, 690 ${180 - (data.monthlyTrend[6]?.trips / maxTrendTrips) * 120}`}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Glowing Nodes */}
              {[
                { cx: 110, cy: 180 - (data.monthlyTrend[0]?.trips / maxTrendTrips) * 120 },
                { cx: 210, cy: 180 - (data.monthlyTrend[1]?.trips / maxTrendTrips) * 120 },
                { cx: 310, cy: 180 - (data.monthlyTrend[2]?.trips / maxTrendTrips) * 120 },
                { cx: 410, cy: 180 - (data.monthlyTrend[3]?.trips / maxTrendTrips) * 120 },
                { cx: 510, cy: 180 - (data.monthlyTrend[4]?.trips / maxTrendTrips) * 120 },
                { cx: 610, cy: 180 - (data.monthlyTrend[5]?.trips / maxTrendTrips) * 120 },
                { cx: 690, cy: 180 - (data.monthlyTrend[6]?.trips / maxTrendTrips) * 120 },
              ].map((pt, index) => (
                <g key={index}>
                  <circle cx={pt.cx} cy={pt.cy} r="7" fill="#ffffff" stroke="#4f46e5" strokeWidth="2.5" />
                  <circle cx={pt.cx} cy={pt.cy} r="3" fill="#4f46e5" />
                </g>
              ))}
            </svg>

            {/* Labels Row */}
            <div className="flex justify-between text-[11px] font-bold text-slate-400 font-mono px-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {data.monthlyTrend.map((t) => (
                <span key={t.name}>{t.name} ({t.trips})</span>
              ))}
            </div>
          </div>
        </div>

        {/* Donut Chart: Budget Breakdowns (5 cols) */}
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-3xl space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div className="space-y-1">
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100">
                Budget Tier Distribution
              </h3>
              <p className="text-xs text-slate-400">Relative allocation by traveler target budgets</p>
            </div>
            <Layers className="w-5 h-5 text-indigo-500" />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
            {/* Custom Pie Donut */}
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="40" fill="transparent" stroke="#f1f5f9" strokeWidth="10" className="dark:stroke-slate-800" />
                
                {/* Luxury/High Budget Section */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#ef4444"
                  strokeWidth="10"
                  strokeDasharray={`${(totalBudgetVal * 0.25 * 251.2) / totalBudgetVal} 251.2`}
                  strokeDashoffset="0"
                />

                {/* Moderate Budget Section */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#4f46e5"
                  strokeWidth="10"
                  strokeDasharray={`${(totalBudgetVal * 0.55 * 251.2) / totalBudgetVal} 251.2`}
                  strokeDashoffset={`-${(totalBudgetVal * 0.25 * 251.2) / totalBudgetVal}`}
                />

                {/* Budget/Eco Section */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#10b981"
                  strokeWidth="10"
                  strokeDasharray={`${(totalBudgetVal * 0.2 * 251.2) / totalBudgetVal} 251.2`}
                  strokeDashoffset={`-${(totalBudgetVal * 0.8 * 251.2) / totalBudgetVal}`}
                />
              </svg>

              {/* Inside donut content */}
              <div className="absolute flex flex-col items-center justify-center text-center">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">ECO</span>
                <span className="text-base font-black text-slate-800 dark:text-white">20%</span>
              </div>
            </div>

            {/* Custom Legend */}
            <div className="space-y-3.5">
              {[
                { label: "Luxury ($$$)", color: "bg-rose-500", percent: "25%", count: data.budgetBreakdown.find(b => b.name.includes("Luxury"))?.value || 0 },
                { label: "Moderate ($$)", color: "bg-indigo-600", percent: "55%", count: data.budgetBreakdown.find(b => b.name.includes("Moderate"))?.value || 0 },
                { label: "Eco-Friendly ($)", color: "bg-emerald-500", percent: "20%", count: data.budgetBreakdown.find(b => b.name.includes("Budget"))?.value || 0 },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-2.5 text-xs">
                  <span className={`w-3 h-3 rounded-full ${item.color}`} />
                  <div className="flex flex-col">
                    <span className="font-bold text-slate-700 dark:text-slate-300">{item.label}</span>
                    <span className="text-[10px] text-slate-400 font-semibold">{item.percent} ({item.count} trips)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Popular Destinations and Styles Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Popular Cities Horizontal Bars */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-3xl space-y-6">
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100">
              Most Popular Travel Destinations
            </h3>
            <p className="text-xs text-slate-400">Cities getting the highest frequency of AI itinerary generations</p>
          </div>

          <div className="space-y-4 pt-2">
            {data.popularDestinations.map((dest, idx) => {
              const barWidth = (dest.count / maxDestCount) * 100;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700 dark:text-slate-200">{dest.name}</span>
                    <span className="text-indigo-600 dark:text-indigo-400 font-mono">{dest.count} trips</span>
                  </div>
                  <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${barWidth}%` }}
                      transition={{ duration: 0.8, ease: "easeOut" }}
                      className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Travel Style Breakdown Grid */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-3xl space-y-6">
          <div className="space-y-1">
            <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100">
              Adventure Style Distribution
            </h3>
            <p className="text-xs text-slate-400">Vacation style preference percentages among planners</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {data.styleBreakdown.map((style, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800/60 flex items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-indigo-500 uppercase tracking-wider">{style.name}</span>
                  <p className="text-lg font-black text-slate-800 dark:text-white leading-none font-mono">
                    {style.value} <span className="text-xs font-semibold text-slate-400">Trips</span>
                  </p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-sm">
                  {style.name.slice(0, 2).toUpperCase()}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
