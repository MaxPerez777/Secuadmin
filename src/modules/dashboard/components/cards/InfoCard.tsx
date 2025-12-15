import React from "react";

interface InfoCardProps {
  label: string;
  value: string | number;
}

export default function InfoCard({ label, value }: InfoCardProps) {
  return (
    <div className="bg-white p-4 rounded shadow text-center">
      <div className="text-3xl font-bold">{value}</div>
      <div className="text-gray-600 text-sm mt-1">{label}</div>
    </div>
  );
}
