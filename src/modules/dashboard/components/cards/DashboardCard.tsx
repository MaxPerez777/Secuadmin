import React from "react";

interface DashboardCardProps {
  title?: string;
  children: React.ReactNode;
}

export default function DashboardCard({ title, children }: DashboardCardProps) {
  return (
    <div className="bg-white p-4 rounded shadow">
      {title && (
        <h2 className="text-lg font-semibold mb-3">
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}
