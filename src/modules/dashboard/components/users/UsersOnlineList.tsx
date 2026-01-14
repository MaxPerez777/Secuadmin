'use client';
import React, { useState, useEffect } from 'react';
import { getUsuarios } from '@/services/apiUsuarios';

interface Usuario {
  id_usuario?: number;
  username: string;
  email?: string;
  esta_activo?: boolean;
  avatar?: string;
}

interface UserWithStatus extends Usuario {
  id: number;
  status: 'online' | 'offline';
  time: string;
}

const UsersOnlineList = () => {
  const [users, setUsers] = useState<UserWithStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await getUsuarios(1, 1000);
        const allUsers = response.data || [];
        
        // Simular usuarios en línea (en producción esto vendría de un WebSocket o API de presencia)
        const usersWithStatus = allUsers.map((user: Usuario, index: number): UserWithStatus => ({
          id: user.id_usuario || index,
          username: user.username,
          email: user.email || '',
          esta_activo: user.esta_activo,
          avatar: user.avatar,
          // Simular que los primeros 2-3 usuarios están en línea
          status: index < 3 ? 'online' : 'offline',
          time: index < 3 ? 'En línea' : 
                index < 5 ? 'Hace 2h' : 'Ayer'
        }));
        
        setUsers(usersWithStatus);
      } catch (error) {
        console.error('Error al obtener usuarios:', error);
        // Fallback a datos de ejemplo si hay error
        setUsers([
          { id: 1, username: 'Alexander', email: 'alex@example.com', esta_activo: true, status: 'online', time: 'En línea' },
          { id: 2, username: 'Sarah', email: 'sarah@example.com', esta_activo: true, status: 'online', time: 'En línea' },
          { id: 3, username: 'Nora', email: 'nora@example.com', esta_activo: true, status: 'offline', time: 'Hace 2h' },
          { id: 4, username: 'John', email: 'john@example.com', esta_activo: true, status: 'offline', time: 'Ayer' },
        ] as UserWithStatus[]);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
    
    // Actualizar cada 30 segundos para simular cambios en tiempo real
    const interval = setInterval(fetchUsers, 30000);
    return () => clearInterval(interval);
  }, []);

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  // Mostrar solo los primeros 8 usuarios para no sobrecargar la vista
  const displayUsers = users.slice(0, 8);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 p-2">
      {displayUsers.map((user) => (
        <div 
          key={user.id} 
          className="flex flex-col items-center p-3 hover:bg-gray-50 rounded-lg transition-colors duration-150"
        >
          <div className="relative mb-2">
            {user.avatar ? (
              <img 
                src={user.avatar.startsWith('http') ? user.avatar : `${process.env.IMAGENES_URL}${user.avatar}`}
                alt={`Avatar de ${user.username}`}
                className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 rounded-full bg-[#192371] flex items-center justify-center text-white text-sm sm:text-base md:text-lg font-semibold">
                {getInitials(user.username)}
              </div>
            )}
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
              user.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
            }`}></div>
          </div>
          <div className="text-center w-full">
            <div className="text-sm font-medium text-gray-900 truncate">
              {user.username}
            </div>
            <div className={`text-xs ${
              user.status === 'online' ? 'text-green-600' : 'text-gray-500'
            }`}>
              {user.time}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default UsersOnlineList;