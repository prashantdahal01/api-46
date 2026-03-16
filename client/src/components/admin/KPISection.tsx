import React, { type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { Users, ShoppingBag, DollarSign, ListChecks, ArrowUpRight } from 'lucide-react';

const stats = [
  {
    title: 'Total Users',
    value: '12,480',
    change: '+12.4% vs last month',
    icon: Users,
    accent: 'from-emerald-500/10 via-emerald-500/5 to-transparent',
  },
  {
    title: 'Active Orders',
    value: '1,245',
    change: '+5.1% vs last week',
    icon: ShoppingBag,
    accent: 'from-indigo-500/10 via-indigo-500/5 to-transparent',
  },
  {
    title: 'Total Revenue',
    value: '$382,910',
    change: '+18.3% vs last quarter',
    icon: DollarSign,
    accent: 'from-amber-500/10 via-amber-500/5 to-transparent',
  },
  {
    title: 'Pending Tasks',
    value: '24',
    change: '3 require attention',
    icon: ListChecks,
    accent: 'from-rose-500/10 via-rose-500/5 to-transparent',
  },
];

const variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (index: number) => ({ opacity: 1, y: 0, transition: { delay: index * 0.08 } }),
};

const MotionCard = motion.div as ComponentType<any>;

const KPISection: React.FC = () => {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map(({ title, value, change, icon: Icon, accent }, index) => (
        <MotionCard
          key={title}
          variants={variants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          custom={index}
          className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
        >
          <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${accent}`} />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-slate-900 dark:text-white">{value}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                  <ArrowUpRight size={12} />
                  {change}
                </span>
              </div>
            </div>
            <div className="rounded-xl border border-emerald-100 bg-white/80 p-3 text-emerald-600 shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400">
              <Icon size={20} />
            </div>
          </div>
        </MotionCard>
      ))}
    </div>
  );
};

export default KPISection;
