import React, { type ComponentType } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRightSquare, CheckCircle2, Clock, MoreHorizontal, XCircle } from 'lucide-react';

const orders = [
  { id: 'OD-1001', customer: 'Alice Johnson', status: 'Processing', date: '2025-10-10', total: '$120.00' },
  { id: 'OD-1002', customer: 'Bob Smith', status: 'Completed', date: '2025-10-09', total: '$220.00' },
  { id: 'OD-1003', customer: 'Eve Adams', status: 'Pending', date: '2025-10-11', total: '$80.00' },
  { id: 'OD-1004', customer: 'Charlie Day', status: 'Cancelled', date: '2025-10-08', total: '$0.00' },
];

const statusClasses = (status: string) => {
  switch (status) {
    case 'Processing':
      return 'text-amber-600 bg-amber-500/10';
    case 'Completed':
      return 'text-emerald-600 bg-emerald-500/10';
    case 'Pending':
      return 'text-sky-600 bg-sky-500/10';
    case 'Cancelled':
      return 'text-rose-600 bg-rose-500/10';
    default:
      return 'text-slate-600 bg-slate-200/40';
  }
};

const statusIcon = (status: string) => {
  switch (status) {
    case 'Processing':
      return <Clock className="h-3.5 w-3.5" />;
    case 'Completed':
      return <CheckCircle2 className="h-3.5 w-3.5" />;
    case 'Pending':
      return <ArrowUpRightSquare className="h-3.5 w-3.5" />;
    case 'Cancelled':
      return <XCircle className="h-3.5 w-3.5" />;
    default:
      return null;
  }
};

const MotionSection = motion.section as ComponentType<any>;

const OrdersTable: React.FC = () => {
  return (
    <MotionSection
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      viewport={{ once: true, amount: 0.3 }}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">Latest Orders</h3>
          <p className="text-sm text-slate-400">Recent transactions overview</p>
        </div>
        <button className="text-sm font-semibold text-emerald-500 hover:text-emerald-600">Export CSV</button>
      </div>

      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
          <thead>
            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
              <th className="pb-3">Order</th>
              <th className="pb-3">Customer</th>
              <th className="pb-3">Status</th>
              <th className="pb-3">Date</th>
              <th className="pb-3">Total</th>
              <th className="pb-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200 text-sm dark:divide-slate-800">
            {orders.map((order) => (
              <tr key={order.id} className="group transition hover:bg-slate-50 dark:hover:bg-slate-900/60">
                <td className="py-3 font-semibold text-slate-700 dark:text-slate-200">{order.id}</td>
                <td className="py-3 text-slate-500 dark:text-slate-300">{order.customer}</td>
                <td className="py-3">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${statusClasses(order.status)}`}>
                    {statusIcon(order.status)}
                    {order.status}
                  </span>
                </td>
                <td className="py-3 text-slate-500 dark:text-slate-300">{order.date}</td>
                <td className="py-3 font-semibold text-slate-700 dark:text-slate-200">{order.total}</td>
                <td className="py-3 text-right">
                  <button className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-500 transition hover:border-emerald-300 hover:text-emerald-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                    Manage
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </MotionSection>
  );
};

export default OrdersTable;
