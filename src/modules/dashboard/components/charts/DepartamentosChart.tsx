"use client";
import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import { getDepartamentos } from "@/services/apiDepartamentos";
import { Departamento } from "@/types/departamentos";

interface DepartamentosChartProps {
  className?: string;
}

const COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', 
  '#EC4899', '#14B8A6', '#F97316', '#6366F1', '#84CC16'
];

const DepartamentosChart: React.FC<DepartamentosChartProps> = ({ className = "" }) => {
  const [departamentos, setDepartamentos] = useState<Departamento[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'chart' | 'list'>('chart');

  useEffect(() => {
    const fetchDepartamentos = async () => {
      try {
        setIsLoading(true);
        const data = await getDepartamentos();
        setDepartamentos(data);
        setError(null);
      } catch (err: any) {
        console.error('Error al cargar departamentos:', err);
        setError(err.message || 'Error al cargar los departamentos');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDepartamentos();
  }, []);

  const chartData = React.useMemo(() => {
    if (!departamentos || departamentos.length === 0) {
      return [{ name: "Sin datos", value: 1, color: "#E5E7EB" }];
    }
    
    return departamentos.map((depto, index) => ({
      name: depto.nombre,
      value: 1,
      color: COLORS[index % COLORS.length]
    }));
  }, [departamentos]);

  const barData = React.useMemo(() => {
    return departamentos.map((depto, index) => ({
      name: depto.nombre,
      cantidad: 1,
      fill: COLORS[index % COLORS.length]
    }));
  }, [departamentos]);

  if (isLoading) {
    return (
      <div className={`h-full flex items-center justify-center ${className}`}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`h-full flex items-center justify-center text-red-500 p-4 text-center ${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 max-w-sm">
          <p className="font-medium">Error al cargar los datos</p>
          <p className="text-sm text-red-600 mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full ${className}`}>
      {/* Header con toggle */}
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold text-gray-800">Departamentos</h3>
        <div className="flex bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setViewMode('chart')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'chart' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Gráfico
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'list' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Lista
          </button>
        </div>
      </div>

      {/* Contenido */}
      {viewMode === 'chart' ? (
        <div className="h-[calc(100%-3rem)] relative">
          {departamentos.length > 0 ? (
            <>
              {/* Gráfico principal */}
              <div className="h-full flex items-center justify-center pr-72">
                <ResponsiveContainer width="100%" height="95%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={2}
                      dataKey="value"
                    >
                      {chartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      formatter={(value: any, name: any) => [name, '']}
                      contentStyle={{
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                        border: '1px solid #e5e7eb',
                        borderRadius: '8px',
                        fontSize: '12px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Leyenda al costado del gráfico */}
              <div className="absolute right-12 top-1/2 transform -translate-y-1/2 bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-gray-200/30">
                <div className="grid grid-cols-2 gap-3">
                  {chartData.map((entry, index) => (
                    <div key={`legend-${index}`} className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: entry.color }}
                      />
                      <span className="text-xs text-gray-700 truncate max-w-[80px]">{entry.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">
              <div className="text-center">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m12 0v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                  </svg>
                </div>
                <p className="text-lg font-medium">No hay departamentos disponibles</p>
                <p className="text-sm text-gray-400 mt-1">Los datos aparecerán aquí cuando estén disponibles</p>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="h-[calc(100%-3rem)] overflow-y-auto">
          {departamentos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {departamentos.map((depto, index) => (
                <div 
                  key={depto.idDepartamento}
                  className="flex items-center p-2 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  <div 
                    className="w-3 h-3 rounded-full mr-2 shrink-0" 
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-sm text-gray-700 truncate">{depto.nombre}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full flex items-center justify-center text-gray-500">
              <p>No hay departamentos disponibles</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DepartamentosChart;
