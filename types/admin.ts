
import { User } from './auth';

export type LogSeverity = 'info' | 'success' | 'warning' | 'error' | 'critical';
export type LogCategory = 'auth' | 'system' | 'security' | 'model' | 'admin' | 'database';

export interface SystemLog {
  id: string;
  timestamp: number;
  severity: LogSeverity;
  category: LogCategory;
  action: string;
  details?: any;
  userId?: string; // Who performed the action
  ip?: string; // Simulated IP or geo info if available
}

export interface SystemStats {
  totalUsers: number;
  activeUsers24h: number;
  totalLogs: number;
  errorRate: number;
  storageUsage: number; // in KB
  modelUsage: Record<string, number>;
}

export interface DashboardMetric {
  label: string;
  value: string | number;
  change?: number; // percentage
  trend: 'up' | 'down' | 'neutral';
  icon: string;
  color: string;
}
