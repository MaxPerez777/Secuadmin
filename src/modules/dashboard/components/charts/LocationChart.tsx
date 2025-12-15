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
    <div className="h-full flex flex-col p-4 space-y-6">
      <div className="flex justify-between items-center">
        <div className="w-[60%] h-full flex items-center justify-center">
          <ResponsiveContainer width="100%" height={250} className="[&>svg]:outline-none [&>svg]:border-0">
            <PieChart
              style={{ outline: 'none' }}
              margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
            >
              <defs>
                <style>{`
                  .recharts-surface:focus,
                  .recharts-wrapper:focus,
                  .recharts-default-legend:focus {
                    outline: none !important;
                  }
                `}</style>
              </defs>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={2}
                dataKey="value"
                stroke="none"
                isAnimationActive={false}
              >
                {chartData.map((entry: any, index: number) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.color} 
                    stroke="none"
                    style={{ outline: 'none' }}
                  />
                ))}
              </Pie>
              <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="text-2xl font-bold text-gray-700"
              >
                {data.length}
              </text>
              <Tooltip 
                formatter={(value: number, name: string, props: any) => {
                  if (data.length === 0) return ["Sin datos disponibles"];
                  return [props.payload?.name || "N/A"];
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="w-[40%] h-full flex flex-col justify-center">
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

      {/* Tabla de porcentajes */}
      <div className="mt-4">
        <div className="overflow-hidden border border-gray-200 rounded-lg">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Distrito
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Porcentaje
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {tableData.map((item, index) => (
              <tr key={`row-${index}`}>
                <td className="px-2 py-2 whitespace-nowrap">
                  <div className="flex items-center">
                    <div  
                      className="w-3 h-3 rounded-full mr-2" 
                      style={{ backgroundColor: item.color }}
                    ></div>
                    <span className="text-sm font-medium text-gray-900">{item.name}</span>
                  </div>
                </td>
                <td className="px-2 py-2 whitespace-nowrap">
                  <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                    {item.percentage}%
                  </span>
                </td>
              </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {data.length === 0 && (
        <div className="text-center mt-2 text-gray-500 text-sm">
          No hay datos disponibles para mostrar
        </div>
      )}
    </div>
  );
};

export default LocationChart;