"use client";
import React from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { LocationData, LocationChartProps } from "../../types/dashboard.types";

const COLORS = ['#4F46E5', '#10B981', '#F59E0B', '#3B82F6', '#EC4899', '#6B7280'];

const LocationChart: React.FC<LocationChartProps> = ({ data = [], isLoading = false, error = null }) => {
  const { chartData, tableData } = React.useMemo(() => {
  if (!data || data.length === 0) {
    const emptyData = { 
      chartData: [{ name: "Sin datos", value: 1, color: "#E5E7EB", percentage: 0 }],
      tableData: []
    };
    return { ...emptyData, total: 0 };
  }
  
  // Datos para el gráfico (todos los distritos)
  const chartData = data.map((distrito, index) => ({
    name: distrito.nombre,
    value: 1, // Valor fijo para el gráfico
    color: COLORS[index % COLORS.length],
    percentage: Math.round((1 / data.length) * 100)
  }));

  // Ordenar por porcentaje (de menor a mayor) y tomar los 3 primeros para la tabla
  const sortedData = [...chartData]
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 3);

  return { 
    chartData,
    tableData: sortedData,
    total: data.length
  };
}, [data]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center text-red-500 p-4 text-center">
        Error al cargar los datos: {error}
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col lg:flex-row gap-4 p-2">
      <div className="w-full lg:w-[60%] h-64 lg:h-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              labelLine={false}
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      
      <div className="w-full lg:w-[40%] h-full flex flex-col justify-center">
        <div className="space-y-2">
          {chartData
          .sort((a, b) => a.percentage - b.percentage)
          .slice(0, 3)
          .map((entry: any, index: number) => (
            <div key={`legend-${index}`} className="flex items-center">
              <div 
                className="w-3 h-3 rounded-full mr-2" 
                style={{ backgroundColor: entry.color }}
              ></div>
              <span className="text-sm font-medium text-gray-700">{entry.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LocationChart;