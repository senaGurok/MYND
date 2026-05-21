
import { SystemLog, LogSeverity, LogCategory, SystemStats } from '../types/admin';
import { authService } from './authService';
import { storageService } from './storageService'; // NEW IMPORT

const MAX_LOGS = 2000; 

export const logService = {
  
  log: (category: LogCategory, severity: LogSeverity, action: string, details?: any) => {
    try {
      const currentUser = authService.getCurrentUser();
      const newLog: SystemLog = {
        id: Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
        timestamp: Date.now(),
        category,
        severity,
        action,
        details,
        userId: currentUser?.username || 'SYSTEM_GHOST'
      };

      const existingLogs = storageService.getLogs(); // REFACTOR
      const updatedLogs = [newLog, ...existingLogs].slice(0, MAX_LOGS);
      
      storageService.saveLogs(updatedLogs); // REFACTOR
      
    } catch (e) {
      console.error("Critical Logger Failure:", e);
    }
  },

  getAllLogs: (): SystemLog[] => {
    return storageService.getLogs();
  },

  getStats: (): SystemStats => {
    const logs = logService.getAllLogs();
    const users = authService.getUsers();
    
    const oneDayAgo = Date.now() - (24 * 60 * 60 * 1000);
    const activeUsers = new Set(
        logs.filter(l => l.category === 'auth' && l.timestamp > oneDayAgo && l.userId)
            .map(l => l.userId)
    ).size;

    const recentLogs = logs.slice(0, 100);
    const errorCount = recentLogs.filter(l => l.severity === 'error' || l.severity === 'critical').length;
    const errorRate = recentLogs.length > 0 ? (errorCount / recentLogs.length) * 100 : 0;

    const storageUsage = (JSON.stringify(localStorage).length / 1024);

    return {
        totalUsers: users.length,
        activeUsers24h: activeUsers || 1, 
        totalLogs: logs.length,
        errorRate,
        storageUsage,
        modelUsage: {} 
    };
  },

  clearLogs: () => {
    storageService.saveLogs([]);
    logService.log('admin', 'warning', 'System Logs Purged');
  },

  exportLogs: () => {
    const logs = logService.getAllLogs();
    const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `mynd_logs_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }
};
