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
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Panel de Control</h1>
          <p className="text-gray-600">Resumen y estadísticas generales</p>
        </div>
      </div>

      {/* Grid de tarjetas */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Tarjeta Super Admins */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4 text-black">Super Admins</h2>
          <div className="h-h-px bg-gray-200 mt-2 w-full">
            <SuperAdminsChart />
          </div>
        </div>

        {/* Tarjeta Uso de Sistemas */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4 text-black">Uso de Sistemas</h2>
          <div className="h-h-px bg-gray-200 mt-2 w-full">
            <SystemUsageChart />
          </div>
        </div>

        {/* Tarjeta Usuarios en Línea */}
        
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold mb-4 text-black">Usuarios en Línea</h2>
          <div className="h-h-px bg-gray-200 mt-2 w-full">
            <UsersOnlineList />
          </div>
        </div>

        {/* Tarjeta Localización */}
        <div className="bg-white rounded-lg shadow p-4 h-full">
          <h2 className="text-lg font-semibold mb-4 text-black">Localización</h2>
          <div className="h-h-px bg-gray-200 mt-2 w-full">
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