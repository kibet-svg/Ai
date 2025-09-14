
import React from 'react';

interface CardProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ icon, title, children, className }) => {
  return (
    <div className={`bg-gray-800/50 p-6 rounded-2xl border border-gray-700 backdrop-blur-sm transition-all duration-300 hover:border-purple-500/50 hover:shadow-2xl hover:shadow-purple-500/10 ${className}`}>
      <div className="flex items-center mb-4">
        <div className="p-2 bg-gray-700 rounded-lg mr-4">
          {icon}
        </div>
        <h3 className="text-xl font-bold text-gray-100">{title}</h3>
      </div>
      <div>{children}</div>
    </div>
  );
};
