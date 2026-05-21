
import { DebugLog } from "../types";

// Simple Observer Pattern for Real-time Logging
type Listener = (log: DebugLog) => void;

class DebugService {
  private logs: DebugLog[] = [];
  private listeners: Listener[] = [];
  private maxLogs = 100;

  public log(type: DebugLog['type'], title: string, payload: any) {
    const newLog: DebugLog = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      type,
      title,
      payload
    };
    
    this.logs = [newLog, ...this.logs].slice(0, this.maxLogs);
    this.notify(newLog);
  }

  public getLogs() {
    return this.logs;
  }

  public clear() {
    this.logs = [];
  }

  public subscribe(listener: Listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify(log: DebugLog) {
    this.listeners.forEach(l => l(log));
  }
}

export const debugService = new DebugService();
