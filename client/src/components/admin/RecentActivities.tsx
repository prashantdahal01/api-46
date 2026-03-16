import React from 'react';

const activities = [
  { id: 1, text: 'User Alice created a new post', time: '2m ago' },
  { id: 2, text: 'Order #OD-1002 marked as Completed', time: '1h ago' },
  { id: 3, text: 'New user Bob registered', time: '3h ago' },
  { id: 4, text: 'Server backup completed', time: '1d ago' },
];

const RecentActivities: React.FC = () => {
  return (
    <div className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 p-4">
      <h3 className="text-lg font-semibold mb-3">Recent Activities</h3>
      <ul className="space-y-3">
        {activities.map(a => (
          <li key={a.id} className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-gray-100 dark:bg-gray-800">🔔</div>
            <div>
              <p className="text-sm">{a.text}</p>
              <p className="text-xs text-gray-400 mt-1">{a.time}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default RecentActivities;
