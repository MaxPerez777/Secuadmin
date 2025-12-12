'use client';
import React from 'react';
import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

// Registrar los componentes necesarios de Chart.js
ChartJS.register(ArcElement, Tooltip, Legend);

const SuperAdminsChart = () => {
  // Datos para el gráfico
  const data = {
    labels: ['Activos', 'Inactivos'],
    datasets: [
      {
        data: [75, 25], // 75% activos, 25% inactivos
        backgroundColor: ['#F9752D', '#313A71'],
        borderWidth: 0,
        cutout: '70%', // Hace que el gráfico sea un donut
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
            weight: 'bold'   // Texto en negrita
          },
          boxWidth: 10,
          padding: 15,
          usePointStyle: true,
          pointStyle: 'circle',
        },
      },
    },
    };

  return (
    <div className="h-64 flex items-center">
      <div className="w-1/2">
        <Doughnut data={data} options={options} />
      </div>
      <div className="w-1/2 pl-4">
        <div className="mb-2 flex items-center">
          <div className="w-3 h-3 bg-indigo-600 rounded-full mr-2"></div>
          <span className="font-semibold text-black">Activos: 3 (75%)</span>
        </div>
        <div className="flex items-center">
          <div className="w-3 h-3 bg-gray-200 rounded-full mr-2"></div>
          <span className="font-semibold text-black">Inactivos: 1 (25%)</span>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminsChart;