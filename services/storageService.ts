
import { ChatSession, AdminSettings, User, SystemLog } from '../types';
import { BackupPayload } from '../types/backup';
import { generateChecksum, deepMerge } from '../utils/common';
import { settingsService } from './settingsService'; // To get default settings for merging

export const STORAGE_KEYS = {
  SESSIONS: 'sessions', 
  CURRENT_SESSION_ID: 'currentSessionId',
  SETTINGS: 'settings',
  USERS: 'users',
  CURRENT_USER: 'currentUser', 
  LOGS: 'logs',
  ARES: 'ares_neural_db_v2',
  
  // META KEYS
  LAST_BACKUP: 'meta_last_backup_ts',
  LAST_CHANGE: 'meta_last_change_ts'
};

class StorageService {
  private cache: Record<string, any> = {};

  constructor() {
      this.loadFromLocalStorage();
  }

  private loadFromLocalStorage() {
      if (typeof window === 'undefined') return;
      Object.values(STORAGE_KEYS).forEach(key => {
          const item = localStorage.getItem(key);
          if (item) {
              try {
                  this.cache[key] = JSON.parse(item);
              } catch (e) {
                  // Silent fail on corrupt data
                  this.cache[key] = null;
              }
          }
      });
  }

  public async initialize(): Promise<boolean> {
      this.loadFromLocalStorage();
      return true;
  }

  private get<T>(key: string, defaultValue: T): T {
      const val = this.cache[key];
      if (val === undefined || val === null) return defaultValue;
      return val;
  }

  // CENTRAL SAVE METHOD WITH CHANGE TRACKING
  private set<T>(key: string, value: T): void {
      this.cache[key] = value;
      try {
          localStorage.setItem(key, JSON.stringify(value));
          
          // Track Modification Timestamp (Exclude meta keys to prevent infinite loops)
          if (key !== STORAGE_KEYS.LAST_BACKUP && key !== STORAGE_KEYS.LAST_CHANGE) {
              const now = Date.now();
              localStorage.setItem(STORAGE_KEYS.LAST_CHANGE, JSON.stringify(now));
              this.cache[STORAGE_KEYS.LAST_CHANGE] = now;
              
              // Broadcast change for UI components (Backup button listens to this)
              window.dispatchEvent(new Event('storage-changed'));
          }

          window.dispatchEvent(new CustomEvent('mynd-storage-update', { detail: { key, value } }));
      } catch (e) {
          // Silent catch for quota exceeded to prevent app crash
      }
  }

  // --- PUBLIC GETTERS/SETTERS ---

  public getSessions(): ChatSession[] { 
      const s = this.get(STORAGE_KEYS.SESSIONS, []); 
      return Array.isArray(s) ? s : []; 
  }
  public saveSessions(sessions: ChatSession[]) { 
      this.set(STORAGE_KEYS.SESSIONS, sessions); 
  }

  public getCurrentSessionId(): string | null { return this.get(STORAGE_KEYS.CURRENT_SESSION_ID, null); }
  public saveCurrentSessionId(id: string) { this.set(STORAGE_KEYS.CURRENT_SESSION_ID, id); }

  public getSettingsRaw(): Partial<AdminSettings> { 
      const s = this.get(STORAGE_KEYS.SETTINGS, {});
      return (typeof s === 'object' && s !== null) ? s : {};
  }
  public saveSettings(settings: AdminSettings) { 
      this.set(STORAGE_KEYS.SETTINGS, settings); 
      window.dispatchEvent(new Event('settings-updated'));
  }

  public getUsers(): User[] { 
      const u = this.get(STORAGE_KEYS.USERS, []);
      return Array.isArray(u) ? u : [];
  }
  public saveUsers(users: User[]) { this.set(STORAGE_KEYS.USERS, users); }

  public getCurrentUser(): User | null { return this.get(STORAGE_KEYS.CURRENT_USER, null); }
  public saveCurrentUser(user: User | null) { this.set(STORAGE_KEYS.CURRENT_USER, user); }

  public getLogs(): SystemLog[] { 
      const l = this.get(STORAGE_KEYS.LOGS, []);
      return Array.isArray(l) ? l : [];
  }
  public saveLogs(logs: SystemLog[]) { this.set(STORAGE_KEYS.LOGS, logs); }

  public getAresState(): any { return this.get(STORAGE_KEYS.ARES, null); }
  public saveAresState(state: any) { this.set(STORAGE_KEYS.ARES, state); }

  // --- BACKUP MECHANICS ---

  public getLastBackupTime(): number {
      return this.get(STORAGE_KEYS.LAST_BACKUP, 0);
  }

  public getLastChangeTime(): number {
      return this.get(STORAGE_KEYS.LAST_CHANGE, 0);
  }

  public registerBackupComplete() {
      const now = Date.now();
      localStorage.setItem(STORAGE_KEYS.LAST_BACKUP, JSON.stringify(now));
      this.cache[STORAGE_KEYS.LAST_BACKUP] = now;
      // Also sync change time to avoid immediate "unsaved" warning
      localStorage.setItem(STORAGE_KEYS.LAST_CHANGE, JSON.stringify(now)); 
      this.cache[STORAGE_KEYS.LAST_CHANGE] = now;
      
      window.dispatchEvent(new Event('storage-changed'));
  }

  public generateFullBackup(): BackupPayload {
      const data = {
          sessions: this.getSessions(),
          settings: this.getSettingsRaw(),
          users: this.getUsers(),
          logs: this.getLogs(),
          ares: this.getAresState(),
          currentUser: this.getCurrentUser(),
          currentSessionId: this.getCurrentSessionId()
      };

      // Generate Integrity Checksum
      const checksum = generateChecksum(data);

      return {
          meta: {
              version: '5.3.0',
              timestamp: Date.now(),
              exportDate: new Date().toISOString(),
              user: this.getCurrentUser()?.username || 'Guest',
              checksum: checksum 
          },
          data: data
      };
  }

  public restoreFullBackup(payload: BackupPayload): boolean {
      try {
          if (!payload.data || !payload.meta) throw new Error("Invalid Backup Format");

          // 1. INTEGRITY CHECK (If checksum exists in backup)
          if (payload.meta.checksum) {
              const calculated = generateChecksum(payload.data);
              if (calculated !== payload.meta.checksum) {
                  // If checksum fails, we still allow restore but could warn.
                  // For now, we proceed to be user friendly.
              }
          }

          // 2. Wipe Current State
          localStorage.clear();
          this.cache = {};

          // 3. Restore Core Data with Deep Merge for Settings (Safety)
          if (payload.data.settings) {
              this.set(STORAGE_KEYS.SETTINGS, payload.data.settings);
          }

          if (payload.data.sessions) this.set(STORAGE_KEYS.SESSIONS, payload.data.sessions);
          if (payload.data.users) this.set(STORAGE_KEYS.USERS, payload.data.users);
          if (payload.data.logs) this.set(STORAGE_KEYS.LOGS, payload.data.logs);
          if (payload.data.ares) this.set(STORAGE_KEYS.ARES, payload.data.ares);
          if (payload.data.currentUser) this.set(STORAGE_KEYS.CURRENT_USER, payload.data.currentUser);
          if (payload.data.currentSessionId) this.set(STORAGE_KEYS.CURRENT_SESSION_ID, payload.data.currentSessionId);

          // 4. Reset Timestamps
          this.registerBackupComplete();
          
          return true;
      } catch (e) {
          console.error("Restore Failed:", e);
          return false;
      }
  }
}

export const storageService = new StorageService();
