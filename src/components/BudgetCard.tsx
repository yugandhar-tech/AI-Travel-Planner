import { EstimatedBudget } from "../types";
import { PiggyBank, DollarSign, ArrowUpRight, TrendingDown } from "lucide-react";

interface BudgetCardProps {
  budget: EstimatedBudget;
  moneySavingTips: string[];
}

export default function BudgetCard({ budget, moneySavingTips }: BudgetCardProps) {
  // Helper to parse strings like "$500" into numeric values for proportion rendering
  const parseVal = (str: string): number => {
    if (!str) return 0;
    const clean = str.replace(/[^0-9.]/g, "");
    return parseFloat(clean) || 0;
  };

  const costAcc = parseVal(budget.accommodationCost);
  const costFood = parseVal(budget.foodCost);
  const costActs = parseVal(budget.activitiesCost);
  const costTrans = parseVal(budget.transportationCost);
  const costMisc = parseVal(budget.miscellaneousCost);

  const maxCost = Math.max(costAcc, costFood, costActs, costTrans, costMisc, 1);

  const segments = [
    { name: "Lodging / Hotels", value: budget.accommodationCost, num: costAcc, color: "bg-indigo-600" },
    { name: "Dining & Groceries", value: budget.foodCost, num: costFood, color: "bg-emerald-500" },
    { name: "Activities & Tours", value: budget.activitiesCost, num: costActs, color: "bg-amber-500" },
    { name: "Transportation", value: budget.transportationCost, num: costTrans, color: "bg-sky-500" },
    { name: "Miscellaneous", value: budget.miscellaneousCost, num: costMisc, color: "bg-slate-500" },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs transition-all duration-300">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-4 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Financial Estimator
          </span>
          <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 mt-0.5">
            Budget Distribution
          </h3>
        </div>
        <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
          <PiggyBank className="w-5 h-5" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cost Meter Progress Columns */}
        <div className="lg:col-span-7 space-y-5">
          {segments.map((seg) => {
            const pct = Math.min((seg.num / maxCost) * 100, 100);
            return (
              <div key={seg.name} className="space-y-1.5">
                <div className="flex justify-between items-center text-sm">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {seg.name}
                  </span>
                  <span className="font-bold font-mono text-slate-800 dark:text-slate-100">
                    {seg.value}
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                  <div className={`h-full ${seg.color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}

          <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-800/40 p-4 rounded-xl flex items-center justify-between mt-6">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs text-slate-400 block font-medium">ESTIMATED TOTAL OUTLAY</span>
                <span className="text-xl font-black font-sans text-emerald-600 dark:text-emerald-400">
                  {budget.totalCost}
                </span>
              </div>
            </div>
            <ArrowUpRight className="w-5 h-5 text-slate-400" />
          </div>
        </div>

        {/* Money Saving Hacks */}
        <div className="lg:col-span-5 flex flex-col justify-between border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-slate-800/60 pt-6 lg:pt-0 lg:pl-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <TrendingDown className="w-5 h-5" />
              <h4 className="font-bold text-sm uppercase tracking-wider">
                Cost-Saving Hacks
              </h4>
            </div>
            
            <ul className="space-y-3">
              {moneySavingTips.slice(0, 5).map((tip, idx) => (
                <li key={idx} className="flex gap-2.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  <span className="font-bold text-indigo-500 dark:text-indigo-400 shrink-0 mt-0.5">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
