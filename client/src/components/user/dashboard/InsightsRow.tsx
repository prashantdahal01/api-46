import React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import type { LucideIcon } from "lucide-react";

export interface InsightCard {
  label: string;
  value: string;
  change: string;
  icon: LucideIcon;
  accent: string;
  trend?: "positive" | "negative" | "neutral";
}

interface InsightsRowProps {
  insights: InsightCard[];
}

const InsightsRow: React.FC<InsightsRowProps> = ({ insights }) => {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {insights.map(({ label, value, change, icon: Icon, accent, trend }) => {
        const TrendIcon = trend === "positive" ? ArrowUpRight : trend === "negative" ? ArrowDownRight : Minus;
        const trendColor =
          trend === "positive" ? "text-emerald-600" : trend === "negative" ? "text-rose-600" : "text-slate-400";
        return (
          <div key={label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className={`inline-flex rounded-2xl p-3 text-sm font-semibold ${accent}`}>
              <Icon size={18} />
            </div>
            <div className="mt-4 flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
              <span className={`inline-flex items-center gap-1 text-xs font-semibold ${trendColor}`}>
                <TrendIcon size={14} />
                {trend === "positive" ? "Up" : trend === "negative" ? "Down" : "Flat"}
              </span>
            </div>
            <p className="mt-1 text-3xl font-semibold text-slate-900">{value}</p>
            <p className="text-sm text-slate-500">{change}</p>
          </div>
        );
      })}
    </section>
  );
};

export default InsightsRow;
