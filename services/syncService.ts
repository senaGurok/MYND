
import { storageService, STORAGE_KEYS } from "./storageService";
import { settingsService } from "./settingsService";
import { debugService } from "./debugService";

// The Syncer uses an Observer pattern to listen for local storage changes
// and pushes them to the configured backend (JSONBin.io or Custom).

type SyncStatus = 'idle' | 'syncing' | 'error' | 'synced';

interface SyncPayload {
    timestamp: number;
    sessions: any[];
    settings: any;
    users: any[];
    logs: any[];
    version: string;
}

class SyncService {
    private status: SyncStatus = 'idle';
    private listeners: ((status: SyncStatus) => void)[] = [];
    private debounceTimer: any = null;
    private pendingSyncs: Set<string> = new Set(); // Track which keys need syncing

    constructor() {
        // Listen to storage events from storageService
        if (typeof window !== 'undefined') {
            window.addEventListener('mynd-storage-update', (e: any) => {
                const key = e.detail?.key;
                if (key) this.enqueueSync(key);
            });
        }
    }

    public subscribe(callback: (status: SyncStatus) => void) {
        this.listeners.push(callback);
        callback(this.status);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    private setStatus(s: SyncStatus) {
        this.status = s;
        this.listeners.forEach(l => l(s));
    }

    public getStatus() {
        return this.status;
    }

    /**
     * Called on App Start. Pulls data from server and hydrates LocalStorage.
     */
    public async initialPull() {
        const settings = settingsService.getSettings();
        if (!settings.cloudConfig.enabled) return;
        
        // Validation for JSONBin
        if (settings.cloudConfig.provider === 'jsonbin' && (!settings.cloudConfig.apiKey || !settings.cloudConfig.jsonBinId)) {
            debugService.log('SYSTEM', 'Cloud Sync Skipped', { reason: 'Missing API Key or Bin ID' });
            return;
        }

        this.setStatus('syncing');
        debugService.log('SYSTEM', 'Cloud Sync: Initial Pull Started', { provider: settings.cloudConfig.provider });

        try {
            let url = settings.cloudConfig.endpointUrl;
            let headers: any = {
                'Content-Type': 'application/json'
            };

            // JSONBin Specifics
            if (settings.cloudConfig.provider === 'jsonbin') {
                url = `https://api.jsonbin.io/v3/b/${settings.cloudConfig.jsonBinId}/latest`;
                headers['X-Master-Key'] = settings.cloudConfig.apiKey;
                headers['X-Bin-Meta'] = 'false'; // Just get the data
            } else {
                // Custom
                url += '?action=pull';
                headers['x-api-key'] = settings.cloudConfig.apiKey;
            }

            const response = await fetch(url, { method: 'GET', headers });

            if (!response.ok) throw new Error(`Server returned ${response.status}`);

            // If JSONBin, structure is directly the body if X-Bin-Meta is false
            const remoteData: SyncPayload = await response.json();
            
            // Basic validation
            if (!remoteData.version) {
                console.warn("Invalid cloud data format.");
                return;
            }

            // Hydrate LocalStorage (carefully)
            if (remoteData.sessions) localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(remoteData.sessions));
            if (remoteData.users) localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(remoteData.users));
            
            // SETTINGS MERGE (Don't overwrite Cloud Config!)
            if (remoteData.settings) {
                const currentCloud = settings.cloudConfig;
                const mergedSettings = { ...remoteData.settings, cloudConfig: currentCloud };
                localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(mergedSettings));
            }
            
            // Force reload of in-memory stores via event
            window.dispatchEvent(new Event('settings-updated'));
            window.dispatchEvent(new Event('storage')); // Generic reload

            this.setStatus('synced');
            debugService.log('SYSTEM', 'Cloud Sync: Initial Pull Complete', {});

        } catch (e: any) {
            console.error("Cloud Sync Pull Failed:", e);
            debugService.log('ERROR', 'Cloud Sync Pull Failed', { error: e.message });
            this.setStatus('error');
        }
    }

    /**
     * Initializes a new JSONBin Container
     */
    public async initializeJsonBin(apiKey: string): Promise<string> {
        debugService.log('SYSTEM', 'Creating Cloud Container...', {});
        
        // Create an empty valid payload
        const payload: SyncPayload = {
            timestamp: Date.now(),
            version: '5.3.0',
            sessions: storageService.getSessions(),
            settings: storageService.getSettingsRaw(),
            users: storageService.getUsers(),
            logs: []
        };

        const response = await fetch('https://api.jsonbin.io/v3/b', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Master-Key': apiKey,
                'X-Bin-Name': 'MYND_BACKUP',
                'X-Bin-Private': 'true' // Private bin
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error(`Failed to create bin: ${response.statusText}`);
        
        const data = await response.json();
        return data.metadata.id;
    }

    /**
     * Queues a push operation. Debounced to prevent network spam.
     */
    private enqueueSync(key: string) {
        const settings = settingsService.getSettings();
        if (!settings.cloudConfig.enabled || !settings.cloudConfig.autoSync) return;

        this.pendingSyncs.add(key);
        this.setStatus('syncing');

        if (this.debounceTimer) clearTimeout(this.debounceTimer);
        
        this.debounceTimer = setTimeout(() => {
            this.flushSyncQueue();
        }, 4000); // 4 second debounce (JSONBin has rate limits)
    }

    private async flushSyncQueue() {
        const settings = settingsService.getSettings();
        
        // Check required fields
        if (settings.cloudConfig.provider === 'jsonbin' && !settings.cloudConfig.jsonBinId) return;

        const keysToSync = Array.from(this.pendingSyncs);
        this.pendingSyncs.clear();

        // Even if empty keys, force push might call this directly
        
        // Prepare Full Payload (JSONBin is simpler if we just push the whole state)
        const payload: SyncPayload = {
            timestamp: Date.now(),
            version: '5.3.0',
            sessions: storageService.getSessions(),
            settings: storageService.getSettingsRaw(),
            users: storageService.getUsers(),
            logs: [] // Logs usually skipped to save space, or limit them
        };

        try {
            debugService.log('SYSTEM', 'Cloud Sync: Pushing Data', { keys: keysToSync });
            
            let url = settings.cloudConfig.endpointUrl;
            let method = 'POST';
            let headers: any = { 'Content-Type': 'application/json' };

            if (settings.cloudConfig.provider === 'jsonbin') {
                url = `https://api.jsonbin.io/v3/b/${settings.cloudConfig.jsonBinId}`;
                method = 'PUT';
                headers['X-Master-Key'] = settings.cloudConfig.apiKey;
                headers['X-Bin-Versioning'] = 'false'; // Don't create versions to save space
            } else {
                headers['x-api-key'] = settings.cloudConfig.apiKey;
            }
            
            const response = await fetch(url, {
                method: method,
                headers: headers,
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error(`Sync Push Failed: ${response.status}`);
            
            this.setStatus('synced');
            debugService.log('SYSTEM', 'Cloud Sync: Push Success', {});

        } catch (e: any) {
            console.error("Sync Push Error:", e);
            this.setStatus('error');
            // Logic to retry could go here
        }
    }

    public async forcePushAll() {
        this.pendingSyncs.add(STORAGE_KEYS.SESSIONS);
        this.pendingSyncs.add(STORAGE_KEYS.SETTINGS);
        this.pendingSyncs.add(STORAGE_KEYS.USERS);
        await this.flushSyncQueue();
    }
}

export const syncService = new SyncService();
