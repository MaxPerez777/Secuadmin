'use client';
import React, { useState, useEffect } from 'react';
import SuperAdminsChart from "./components/charts/SuperAdminsChart";
import SystemUsageChart from "./components/charts/SystemUsageChart";
import LocationChart from "./components/charts/LocationChart";
import UsersOnlineList from "./components/users/UsersOnlineList";
import { Distrito } from '../../types/distritos';
import dashboardService from './services/apiDashboard';

export default function DashboardPage() {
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
      console.error('Error fetching location data:', err);
      setError(err.message || 'Error al cargar los datos');
    } finally {
      setIsLoading(false);
    }
  };

  fetchLocationData();
}, []);

  return (
    <div className="min-h-screen bg-white p-6">
      <div className="grid grid-cols-12 gap-6">
        {/* Fila 1 */}
        <div className="col-span-6">
          <div className="bg-white rounded-lg shadow p-4 h-full">
            <h2 className="text-lg font-semibold mb-4 text-black">Super Admins</h2> 
            <div className="h-px bg-gray-200 mt-2 w-full"></div>
            <SuperAdminsChart />
          </div>
        </div>

        <div className="col-span-6">
          <div className="bg-white rounded-lg shadow p-4 h-full">
            <h2 className="text-lg font-semibold mb-4 text-black">Uso de Sistemas</h2>
            <div className="h-px bg-gray-200 mt-2 w-full"></div>
            <SystemUsageChart />
          </div>
        </div>

        {/* Fila 2 */}
        <div className="col-span-6">
          <div className="bg-white rounded-lg shadow p-4 h-full">
            <h2 className="text-lg font-semibold mb-4 text-black">Usuarios en Línea</h2>
            <div className="h-px bg-gray-200 mt-2 w-full"></div>
            <UsersOnlineList />
          </div>
        </div>

        <div className="col-span-6">
          <div className="bg-white rounded-lg  p-4 h-full">
            <h2 className="text-lg font-semibold mb-4 text-black">Localización</h2>
            <div className="h-px bg-gray-200 mt-2 w-full"></div>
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