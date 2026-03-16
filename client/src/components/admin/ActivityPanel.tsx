import React, { type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { Activity, ShieldCheck, Cloud, Edit3, UserPlus } from 'lucide-react';

const activities = [
  { id: 1, icon: Activity, title: 'Order #1024 shipped', time: 'Just now', detail: 'Alice Johnson • Premium plan' },
  { id: 2, icon: ShieldCheck, title: 'Security audit passed', time: '15 min ago', detail: 'All systems operational' },
  { id: 3, icon: Cloud, title: 'Backup completed', time: '1 hour ago', detail: 'Northwind server • 1.2 GB' },
  { id: 4, icon: Edit3, title: 'Blog post published', time: '2 hours ago', detail: '“Headless CMS Best Practices”' },
  { id: 5, icon: UserPlus, title: 'New team member', time: 'Yesterday', detail: 'Lisa Peterson invited as Editor' },
];

const MotionSection = motion.section as ComponentType<any>;

const ActivityPanel: React.FC = () => {
  return (
    <MotionSection
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-900 dark:text-white">Recent Activity</h3>
        <button className="text-sm font-semibold text-emerald-500 hover:text-emerald-600">View all</button>
      </div>

      <div className="mt-6 space-y-4">
        {activities.map(({ id, icon: Icon, title, time, detail }) => (
          <div key={id} className="flex gap-3 rounded-xl border border-transparent p-3 transition hover:border-emerald-200 hover:bg-emerald-50/40 dark:hover:border-emerald-500/30 dark:hover:bg-emerald-500/10">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Icon size={18} />
            </span>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{title}</p>
                <span className="text-xs font-semibold text-slate-400">{time}</span>
              </div>
              <p className="mt-1 text-xs text-slate-400">{detail}</p>
            </div>
          </div>
        ))}
      </div>
    </MotionSection>
  );
};

export default ActivityPanel;
