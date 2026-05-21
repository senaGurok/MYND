
export interface BackupPayload {
    meta: {
        version: string;
        timestamp: number;
        user: string;
        exportDate: string;
        checksum?: string; // Content integrity hash
        isSanitized?: boolean; // Flag if secrets were removed
    };
    data: {
        sessions: any[];
        settings: any;
        users: any[];
        logs: any[];
        ares: any;
        // Catch-all for any other keys defined in STORAGE_KEYS
        [key: string]: any;
    };
}

export type BackupStatus = 'synced' | 'unsaved_changes' | 'critical_outdated';

export interface BackupOptions {
    excludeSecrets?: boolean; // Strip API keys
    excludeLogs?: boolean; // Reduce file size
    compress?: boolean; // Minify JSON
}
