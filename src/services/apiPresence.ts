// Types para Presence API
import { 
    OnlineUser,
    PresenceResponse,
    OnlineStatusResponse,
    BroadcastResponse,
    NotifyUserResponse,
    StatsResponse } from '../types/presence';

// API Functions para Presence
export async function getOnlineUsers(): Promise<PresenceResponse> {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/proxy?service=auth&path=presence/online-users`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Error al obtener usuarios en línea: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en getOnlineUsers:', error);
    throw error;
  }
}

export async function getOnlineCount(): Promise<{ success: boolean; count: number; timestamp: string }> {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/proxy?service=auth&path=presence/online-count`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Error al obtener conteo de usuarios en línea: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en getOnlineCount:', error);
    throw error;
  }
}

export async function getUserOnlineStatus(userId: number): Promise<OnlineStatusResponse> {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/proxy?service=auth&path=presence/user/${userId}/online-status`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Error al verificar estado del usuario: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en getUserOnlineStatus:', error);
    throw error;
  }
}

export async function broadcastMessage(event: string, message: string): Promise<BroadcastResponse> {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/proxy?service=auth&path=presence/broadcast?event=${encodeURIComponent(event)}&message=${encodeURIComponent(message)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Error al enviar broadcast: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en broadcastMessage:', error);
    throw error;
  }
}

export async function notifyUser(userId: number, event: string, message: string): Promise<NotifyUserResponse> {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/proxy?service=auth&path=presence/notify/${userId}?event=${encodeURIComponent(event)}&message=${encodeURIComponent(message)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Error al notificar usuario: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en notifyUser:', error);
    throw error;
  }
}

export async function getPresenceStats(): Promise<StatsResponse> {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/proxy?service=auth&path=presence/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Error al obtener estadísticas de presencia: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en getPresenceStats:', error);
    throw error;
  }
}

export async function sendSystemNotification(message: string, type: 'info' | 'warning' | 'error' = 'info'): Promise<{ success: boolean; message: string; type: string; timestamp: string }> {
  try {
    const token = localStorage.getItem('token');
    const response = await fetch(`/api/proxy?service=auth&path=presence/system-notification?message=${encodeURIComponent(message)}&type=${type}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      credentials: 'include',
    });

    if (!response.ok) {
      throw new Error(`Error al enviar notificación del sistema: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error en sendSystemNotification:', error);
    throw error;
  }
}

// Hook personalizado para manejo de presencia (opcional, si usas React)
import { useState } from 'react';

export const usePresence = () => {
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOnlineUsers = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getOnlineUsers();
      setOnlineUsers(data.data);
      setOnlineCount(data.count);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido');
    } finally {
      setLoading(false);
    }
  };

  const checkUserStatus = async (userId: number) => {
    try {
      const data = await getUserOnlineStatus(userId);
      return data.isOnline;
    } catch (err) {
      console.error('Error checking user status:', err);
      return false;
    }
  };

  const sendNotification = async (userId: number, message: string) => {
    try {
      await notifyUser(userId, 'notification', message);
    } catch (err) {
      console.error('Error sending notification:', err);
      throw err;
    }
  };

  const broadcastToAll = async (message: string) => {
    try {
      await broadcastMessage('broadcast', message);
    } catch (err) {
      console.error('Error broadcasting:', err);
      throw err;
    }
  };

  return {
    onlineUsers,
    onlineCount,
    loading,
    error,
    fetchOnlineUsers,
    checkUserStatus,
    sendNotification,
    broadcastToAll,
  };
};

// Importar useState si usas el hook
// import { useState } from 'react';
