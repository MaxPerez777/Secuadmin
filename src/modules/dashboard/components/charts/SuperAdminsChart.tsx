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

const COLORS = {
  usuarios: '#3B82F6',
  admins: '#10B981',
  usuariosList: '#050B3D',
  adminsList: '#2C369E'
};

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
        backgroundColor: [COLORS.usuarios, COLORS.admins],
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
        display: false // Ocultamos la leyenda de Chart.js para usar nuestra propia leyenda
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#1f2937',
        bodyColor: '#4b5563',
        borderColor: '#e5e7eb',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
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
    <div className="h-full w-full flex items-center justify-center p-4 pl-0">
      <div className="relative w-full max-w-md flex items-center justify-between gap-4">
        {/* Información a la izquierda */}
        <div className="flex-1 min-w-[280px]">
          {/* Leyenda personalizada con glassmorphism */}
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-gray-200/30">
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: COLORS.usuarios }}
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Usuarios</p>
                  <p className="text-xs text-gray-600">{stats.usuariosActivos}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 p-2 rounded-lg hover:bg-white/20 transition-colors cursor-pointer">
                <div 
                  className="w-4 h-4 rounded-full" 
                  style={{ backgroundColor: COLORS.admins }}
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">Administradores</p>
                  <p className="text-xs text-gray-600">{stats.adminsActivos}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Información adicional */}
          <div className="mt-3">
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-gray-200/30">
              <p className="text-lg font-bold text-gray-900">Total: {stats.total}</p>
              <p className="text-xs text-gray-500 mt-1">Datos actualizados en tiempo real</p>
              <p className="text-xs text-gray-400 mt-1">Última actualización: {new Date().toLocaleString('es-ES')}</p>
            </div>
          </div>
        </div>

        {/* Gráfico a la derecha */}
        <div className="flex shrink-0">
          <div className="w-[220px] h-[160px]">
            <Doughnut data={data} options={options} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminsChart;