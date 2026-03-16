import React from "react";
import { Gift, Package, ShieldCheck, ShoppingCart, Info, Circle } from "lucide-react";

export interface ActivityItem {
  title: string;
  time: string;
  description: string;
  icon?: "package" | "gift" | "shield" | "shopping-cart" | "info";
  status?: "success" | "info" | "warning" | "neutral";
}

interface ActivityFeedProps {
  items: ActivityItem[];
}

const iconMap: Record<NonNullable<ActivityItem["icon"]>, React.ComponentType<{ size?: number }>> = {
  package: Package,
  gift: Gift,
  shield: ShieldCheck,
  "shopping-cart": ShoppingCart,
  info: Info,
};

const statusClasses: Record<NonNullable<ActivityItem["status"]>, string> = {
  success: "bg-emerald-500",
  info: "bg-sky-500",
  warning: "bg-amber-500",
  neutral: "bg-slate-300",
};

const ActivityFeed: React.FC<ActivityFeedProps> = ({ items }) => {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <h2 className="text-base font-semibold text-slate-900">Activity timeline</h2>
        <p className="text-sm text-slate-500">Latest account events</p>
      </div>
      {items.length ? (
        <ol className="mt-4 space-y-4">
          {items.map((item) => {
            const Icon = item.icon ? iconMap[item.icon] : Circle;
            const statusClass = statusClasses[item.status ?? "neutral"];
            return (
              <li key={`${item.title}-${item.time}`} className="relative border-l border-slate-200 pl-6">
                <span className={`absolute -left-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white shadow ${statusClass}`}>
                  <Icon size={12} className="text-white" />
                </span>
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-400">{item.time}</p>
                </div>
                <p className="text-sm text-slate-500">{item.description}</p>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-200 px-4 py-6 text-center text-sm text-slate-400">
          No recent activity yet. Start shopping to populate your timeline.
        </p>
      )}
    </section>
  );
};

export default ActivityFeed;
