import React, { type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { Server, Shield, Activity } from 'lucide-react';

const status = [
  { title: 'Uptime', value: '99.99%', description: 'Last 30 days', icon: Server },
  { title: 'API Health', value: 'Operational', description: 'No incidents reported', icon: Shield },
  { title: 'Server Load', value: '62%', description: 'Avg. across clusters', icon: Activity },
];

const MotionSection = motion.section as ComponentType<any>;

const SystemStats: React.FC = () => {
  return (
    <MotionSection
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">System Status</h3>
        <span className="text-xs font-semibold uppercase tracking-wide text-emerald-500">Live</span>
      </div>

      <div className="mt-6 space-y-4">
        {status.map(({ title, value, description, icon: Icon }) => (
          <div key={title} className="flex items-start gap-3 rounded-xl border border-slate-200/70 px-3 py-3 transition hover:border-emerald-200 hover:bg-emerald-50/40 dark:border-slate-800 dark:hover:border-emerald-500/30 dark:hover:bg-emerald-500/10">
            <span className="mt-1 flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Icon size={18} />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{title}</p>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{value}</p>
              <p className="text-xs text-slate-400">{description}</p>
            </div>
          </div>
        ))}
      </div>
    </MotionSection>
  );
};

export default SystemStats;
