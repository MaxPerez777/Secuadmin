import React from "react";

interface DashboardCardProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export default function DashboardCard({ title, children, className = "" }: DashboardCardProps) {
  return (
    <div className={`bg-white p-4 sm:p-6 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 border border-gray-100 ${className}`}>
      {title && (
        <h2 className="text-lg font-semibold mb-4 text-gray-900 flex items-center">
          {title}
        </h2>
      )}
      <div className="min-h-[200px]">
        {children}
      </div>
    </div>
  );
}
