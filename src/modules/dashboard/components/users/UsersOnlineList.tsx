'use client';
import React from 'react';

const UsersOnlineList = () => {
  const users = [
    { id: 1, name: 'Alexander', time: 'En línea', status: 'online' },
    { id: 2, name: 'Sarah', time: 'En línea', status: 'online' },
    { id: 3, name: 'Nora', time: 'Hace 2h', status: 'offline' },
    { id: 4, name: 'John', time: 'Ayer', status: 'offline' },
    { id: 5, name: 'Emma', time: 'Ayer', status: 'offline' },
    { id: 6, name: 'Mike', time: 'Ayer', status: 'offline' },
    { id: 7, name: 'Cerin', time: 'Ayer', status: 'offline' },
    { id: 8, name: 'Estif', time: 'Ayer', status: 'offline' }
  ];

  const getInitials = (name: string) => {
    return name[0].toUpperCase();
  };

  return (
    <div className="grid grid-cols-4 gap-2">
      {users.map((user) => (
        <div 
          key={user.id} 
          className="flex flex-col items-center p-2 hover:bg-gray-50 rounded"
        >
          <div className="relative mb-1">
            <div className="w-24 h-24 rounded-full bg-[#192371] flex items-center justify-center text-white text-3xl font-semibold">
              {getInitials(user.name)}
            </div>
            <div className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
              user.status === 'online' ? 'bg-green-500' : 'bg-gray-400'
            }`}></div>
          </div>
          <div className="text-center w-full">
            <div className="text-sm font-medium text-gray-900 truncate">
              {user.name}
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