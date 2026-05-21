
import { storageService } from "./storageService";
import { BackupStatus, BackupPayload, BackupOptions } from "../types/backup";
import { AdminSettings } from "../types";

class BackupService {
    
    private undoSnapshot: BackupPayload | null = null;

    // Calculates the urgency of a backup
    public getBackupStatus(): BackupStatus {
        const lastBackup = storageService.getLastBackupTime();
        const lastChange = storageService.getLastChangeTime();
        const now = Date.now();

        // 1. Critical: No backup ever or backup is older than 7 days AND there are changes
        if (lastBackup === 0 && lastChange > 0) return 'critical_outdated';
        if (now - lastBackup > 7 * 24 * 60 * 60 * 1000 && lastChange > lastBackup) return 'critical_outdated';

        // 2. Unsaved: Changes happened after the last backup
        if (lastChange > lastBackup) return 'unsaved_changes';

        // 3. Synced: Everything is safe
        return 'synced';
    }

    /**
     * Generates and triggers download of the system backup.
     */
    public downloadBackup(options: BackupOptions = {}) {
        try {
            const payload = storageService.generateFullBackup();
            
            // --- OPTION: SANITIZE SECRETS ---
            if (options.excludeSecrets) {
                payload.meta.isSanitized = true;
                const settings = payload.data.settings as AdminSettings;
                if (settings) {
                    settings.globalApiKey = "";
                    settings.openRouterKey = "";
                    settings.groqKey = "";
                    settings.airforceKey = "";
                    settings.vertexConfig.apiKey = "";
                    settings.vertexConfig.accessToken = "";
                    settings.vertexConfig.serviceAccountJson = "";
                    settings.cloudConfig.apiKey = "";
                }
            }

            // --- OPTION: EXCLUDE LOGS ---
            if (options.excludeLogs) {
                payload.data.logs = [];
            }

            const dateStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
            const prefix = options.excludeSecrets ? 'MYND_CONFIG_SHARE' : 'MYND_FULL_BACKUP';
            const fileName = `${prefix}_${payload.meta.user}_${dateStr}.json`;

            const jsonString = options.compress 
                ? JSON.stringify(payload) 
                : JSON.stringify(payload, null, 2);

            const blob = new Blob([jsonString], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = fileName;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            // Update timestamp only if it's a full backup (not sanitized/shared)
            if (!options.excludeSecrets) {
                storageService.registerBackupComplete();
            }
            
            return true;
        } catch (e) {
            console.error("Backup Generation Failed", e);
            alert("Backup creation failed. Check console for details.");
            return false;
        }
    }

    /**
     * Process an uploaded file, creates an undo snapshot, and restores data.
     */
    public async processRestoreFile(file: File): Promise<boolean> {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const content = e.target?.result as string;
                    const payload = JSON.parse(content);
                    
                    // 1. Validation
                    if (!payload.meta || !payload.data) {
                        alert("Invalid Backup File: Missing metadata or data payload.");
                        resolve(false);
                        return;
                    }

                    // 2. Create Safety Snapshot (Time Machine)
                    this.createUndoSnapshot();

                    // 3. Execute Restore
                    const success = storageService.restoreFullBackup(payload);
                    if (success) {
                        resolve(true);
                    } else {
                        // Error alert is handled in storageService
                        resolve(false);
                    }
                } catch (err) {
                    console.error("Parse Error", err);
                    alert("File is corrupt or not a valid JSON.");
                    resolve(false);
                }
            };
            reader.readAsText(file);
        });
    }

    /**
     * Captures current state into memory before a risky operation.
     */
    public createUndoSnapshot() {
        console.log("[BackupService] Creating Time Machine Snapshot...");
        this.undoSnapshot = storageService.generateFullBackup();
    }

    /**
     * Reverts to the state before the last restore.
     */
    public undoLastRestore(): boolean {
        if (!this.undoSnapshot) return false;
        
        console.log("[BackupService] Reverting Time Machine Snapshot...");
        const success = storageService.restoreFullBackup(this.undoSnapshot);
        if (success) {
            this.undoSnapshot = null; // Clear snapshot after use
            return true;
        }
        return false;
    }

    public hasUndoSnapshot(): boolean {
        return !!this.undoSnapshot;
    }
}

export const backupService = new BackupService();
