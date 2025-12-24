export interface OnlineUser {
  userId: number;
  socketId: string;
  lastSeen: Date;
  username?: string;
  email?: string;
}

export interface PresenceResponse {
  success: boolean;
  data: OnlineUser[];
  count: number;
  timestamp: string;
}

export interface OnlineStatusResponse {
  success: boolean;
  userId: number;
  isOnline: boolean;
  timestamp: string;
}

export interface BroadcastResponse {
  success: boolean;
  message: string;
  event: string;
  timestamp: string;
}

export interface NotifyUserResponse {
  success: boolean;
  message: string;
  userId: number;
  event: string;
  timestamp: string;
}

export interface PresenceStats {
  totalOnline: number;
  peakConnections: number;
  averageConnections: number;
  connectionsByHour: Record<string, number>;
}

export interface StatsResponse {
  success: boolean;
  data: PresenceStats;
  timestamp: string;
}