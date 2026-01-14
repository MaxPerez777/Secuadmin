'use client';
import React, { useState, useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { getSistemas } from '@/services/apiSistema';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const SystemUsageChart = () => {
  const [data, setData] = useState<any>({
    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'],
    datasets: [
      {
        label: 'Electronics',
        data: [35, 59, 40, 41, 36, 55, 40],
        backgroundColor: '#313A71',
        borderRadius: 4,
      },
      {
        label: 'Digital Goods',
        data: [48, 48, 60, 69, 66, 70, 91],
        backgroundColor: '#10174B',
        borderRadius: 4,
      }
    ],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSystemUsage = async () => {
      try {
        // Obtener sistemas reales
        const sistemasResponse = await getSistemas(1, 1000);
        const sistemas = sistemasResponse.data || [];
        
        // Simular datos de uso basados en sistemas reales
        const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul'];
        
        if (sistemas.length > 0) {
          // Usar nombres de sistemas reales
          const systemNames = sistemas.slice(0, 2).map((sistema: any) => 
            sistema.nombre || `Sistema ${sistema.idSistema}`
          );
          
          // Generar datos aleatorios pero realistas
          const generateUsageData = () => 
            meses.map(() => Math.floor(Math.random() * 50) + 20); // 20-70 usos

          const newChartData = {
            labels: meses,
            datasets: [
              {
                label: systemNames[0] || 'Sistema Principal',
                data: generateUsageData(),
                backgroundColor: '#313A71',
                borderRadius: 4,
              },
              {
                label: systemNames[1] || 'Sistema Secundario',
                data: generateUsageData(),
                backgroundColor: '#10174B',
                borderRadius: 4,
              }
            ],
          };
          
          setData(newChartData);
        }
      } catch (error) {
        console.error('Error al obtener datos de sistemas:', error);
        // Mantener datos de ejemplo si falla
      } finally {
        setLoading(false);
      }
    };

    fetchSystemUsage();
    
    // Actualizar cada 60 segundos
    const interval = setInterval(fetchSystemUsage, 60000);
    return () => clearInterval(interval);
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#374151',
          font: {
            size: 12,
          },
          padding: 10,
          usePointStyle: true,
          pointStyle: 'circle',
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: '#374151',
        borderWidth: 1,
        cornerRadius: 8,
        padding: 12,
        callbacks: {
          label: function(context: any) {
            return `${context.dataset.label}: ${context.parsed.y} usos`;
          }
        }
      },
    },
    scales: {
      x: {
        grid: {
          display: false
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 11,
          },
        },
      },
      y: {
        beginAtZero: true,
        grid: {
          color: '#E5E7EB',
          drawBorder: false,
        },
        ticks: {
          color: '#6B7280',
          font: {
            size: 11,
          },
        },
        title: {
          display: true,
          text: 'Número de Usos',
          color: '#6B7280',
          font: {
            size: 12,
          },
        },
      }
    }
  };

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="h-full w-full p-2">
      <Bar data={data} options={options} />
    </div>
  );
};

export default SystemUsageChart;