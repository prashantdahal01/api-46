import React from 'react';

interface CardProps {
  title: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ title, value, icon, className = '' }) => {
  return (
    <div className={`p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 bg-gradient-to-br ${className} transform transition-transform hover:-translate-y-1`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 dark:text-gray-300">{title}</p>
          <p className="text-2xl font-semibold text-gray-900 dark:text-white">{value}</p>
        </div>
        <div className="text-3xl">{icon}</div>
      </div>
    </div>
  );
};

export default Card;
