import React from 'react';

const AnalyticsCharts: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4">
        <h3 className="text-lg font-semibold mb-2">Revenue Trends</h3>
        <div className="w-full h-60 flex items-center justify-center text-gray-400">[Line chart placeholder — install recharts to see full chart]</div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4">
        <h3 className="text-lg font-semibold mb-2">User Signups</h3>
        <div className="w-full h-60 flex items-center justify-center text-gray-400">[Bar chart placeholder — install recharts to see full chart]</div>
      </div>
    </div>
  );
};

export default AnalyticsCharts;
