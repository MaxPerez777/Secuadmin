'use client';
import React, { useEffect, useState } from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { dashboardService } from '../../services/apiDashboard';

// Registrar los componentes necesarios de Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

interface UsersStats {
  usuariosActivos: number;
  adminsActivos: number;
  total: number;
}

const SuperAdminsChart = () => {
  const [stats, setStats] = useState<UsersStats>({ 
    usuariosActivos: 0, 
    adminsActivos: 0, 
    total: 0 
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await dashboardService.getUsersStats();
        setStats(data);
      } catch (error) {
        console.error('Error al cargar estadísticas de usuarios:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const data = {
    labels: ['Usuarios Activos', 'Administradores Activos'],
    datasets: [
      {
        data: [stats.usuariosActivos, stats.adminsActivos],
        backgroundColor: ['#FC8B4C', '#313A71'],
        borderWidth: 0,
        cutout: '70%',
      },
    ],
  };

  const options = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'right' as const,
      labels: {
        color: '#000',
        font: {
          weight: 'normal' as const, // Asegurando que sea un valor literal
        },
        boxWidth: 10,
        padding: 15,
        usePointStyle: true,
        pointStyle: 'circle',
      },
    },
    tooltip: {
      callbacks: {
        label: function(context: any) {
          const label = context.label || '';
          const value = context.raw || 0;
          const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
          const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
          return `${label}: ${value} (${percentage}%)`;
        }
      }
    }
  },
};

  if (isLoading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col sm:flex-row items-center justify-center gap-4 p-2">
      <div className="w-full sm:w-1/2 max-w-[200px]">
        <Doughnut data={data} options={options} />
      </div>
      <div className="w-full sm:w-1/2 space-y-2">
        <div className="mb-2 flex items-center">
          <div className="w-3 h-3 bg-[#050B3D] rounded-full mr-2"></div>
          <span className="text-sm text-black">Usuarios: {stats.usuariosActivos}</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-[#2C369E] rounded-full mr-2"></div>
          <span className="text-sm text-black">Administradores: {stats.adminsActivos}</span>
        </div>
        <div className="mt-4 pt-2 border-t border-gray-200">
          <p className="text-sm text-black">Total: {stats.total}</p>
          <p className="text-xs text-gray-500 mt-2">Datos actualizados en tiempo real</p> 
          <p className="text-xs text-gray-400 mt-1">Última actualización: {new Date().toLocaleString('es-ES')}</p>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminsChart;