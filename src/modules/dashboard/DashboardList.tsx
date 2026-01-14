// src/modules/dashboard/DashboardList.tsx
'use client';
import { useState, useEffect } from 'react';
import SuperAdminsChart from "./components/charts/SuperAdminsChart";
import SystemUsageChart from "./components/charts/SystemUsageChart";
import LocationChart from "./components/charts/LocationChart";
import UsersOnlineList from "./components/users/UsersOnlineList";
import { Distrito } from '../../types/distritos';
import dashboardService from './services/apiDashboard';

export function DashboardList() {
  const [locationData, setLocationData] = useState<Distrito[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLocationData = async () => {
      try {
        setIsLoading(true);
        const data = await dashboardService.getUbicaciones();
        setLocationData(data);
        setError(null);
      } catch (err: any) {
        console.error('Error al cargar datos de ubicación:', err);
        setError(err.message || 'Error al cargar los datos');
      } finally {
        setIsLoading(false);
      }
    };

    fetchLocationData();
  }, []);

  if (isLoading) return <div>Cargando...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-navy">Panel de Control</h1>
          <p className="text-gray-600 mt-1">Resumen y estadísticas generales</p>
        </div>
      </div>

      {/* Grid de tarjetas - 2x2 simétrico */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 auto-rows-fr">
        {/* Tarjeta Super Admins */}
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
          <h2 className="text-lg font-semibold mb-4 text-black flex items-center">
            <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
            Super Admins
          </h2>
          <div className="h-64 sm:h-72 bg-gray-50 rounded-lg p-2">
            <SuperAdminsChart />
          </div>
        </div>

        {/* Tarjeta Uso de Sistemas */}
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
          <h2 className="text-lg font-semibold mb-4 text-black flex items-center">
            <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
            Uso de Sistemas
          </h2>
          <div className="h-64 sm:h-72 bg-gray-50 rounded-lg p-2">
            <SystemUsageChart />
          </div>
        </div>

        {/* Tarjeta Usuarios en Línea */}
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
          <h2 className="text-lg font-semibold mb-4 text-black flex items-center">
            <span className="w-2 h-2 bg-orange-500 rounded-full mr-2"></span>
            Usuarios en Línea
          </h2>
          <div className="h-64 sm:h-72 bg-gray-50 rounded-lg p-2 overflow-hidden">
            <UsersOnlineList />
          </div>
        </div>

        {/* Tarjeta Localización */}
        <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-6">
          <h2 className="text-lg font-semibold mb-4 text-black flex items-center">
            <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
            Localización
          </h2>
          <div className="h-64 sm:h-72 bg-gray-50 rounded-lg p-2">
            <LocationChart 
              data={locationData}
              isLoading={isLoading}
              error={error}
            />
          </div>
        </div>
      </div>
    </div>
  );
}