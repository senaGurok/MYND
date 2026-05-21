
import React, { useState, useEffect, useRef } from 'react';
import { Database, Trash2, Download, Upload, AlertTriangle, HardDrive, FileJson, FileText, CheckCircle2, RotateCcw, ShieldOff, ShieldCheck } from 'lucide-react';
import { storageService } from '../../services/storageService';
import { audioService } from '../../services/audioService';
import { backupService } from '../../services/backupService';
import { useTheme } from '../../contexts/ThemeContext';
import { getTranslation } from '../../services/translationService';

interface ConfigDataProps {
    resetChat: () => void;
    onExport?: (format: 'markdown' | 'json' | 'pdf') => void;
}

const ConfigData: React.FC<ConfigDataProps> = ({ resetChat, onExport }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const { language } = useTheme();
    const [usage, setUsage] = useState({ used: 0, total: 5000 }); // KB
    const [usagePercent, setUsagePercent] = useState(0);
    const [lastBackup, setLastBackup] = useState<string>('Never');
    const [sanitizeExport, setSanitizeExport] = useState(false);

    useEffect(() => {
        calculateStorage();
        updateBackupTime();
        
        const listener = () => updateBackupTime();
        window.addEventListener('storage-changed', listener);
        return () => window.removeEventListener('storage-changed', listener);
    }, []);

    const updateBackupTime = () => {
        const ts = storageService.getLastBackupTime();
        if (ts === 0) setLastBackup('Never');
        else setLastBackup(new Date(ts).toLocaleString());
    };

    const calculateStorage = () => {
        let total = 0;
        for (let x in localStorage) {
            if (localStorage.hasOwnProperty(x)) {
                total += (localStorage[x].length * 2);
            }
        }
        const usedKB = parseFloat((total / 1024).toFixed(2));
        setUsage({ used: usedKB, total: 5000 }); // Approx 5MB limit
        setUsagePercent(Math.min((usedKB / 5000) * 100, 100));
    };

    const handleBackup = () => {
        backupService.downloadBackup({
            excludeSecrets: sanitizeExport
        });
        audioService.playSuccess();
    };

    const handleRestoreClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (confirm(`CRITICAL WARNING:\nRestoring from "${file.name}" will completely ERASE your current data and replace it with the backup.\n\nAre you sure you want to proceed?`)) {
            const success = await backupService.processRestoreFile(file);
            if (success) {
                audioService.playSuccess();
                alert("System Restored Successfully. Reloading...");
                window.location.reload();
            } else {
                audioService.playError();
            }
        }
        // Reset input
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handlePurge = () => {
        if (confirm("WARNING: This will wipe ALL data including sessions, settings, and profile. Are you sure?")) {
            localStorage.clear();
            window.location.reload();
        }
    };

    return (
        <div className="flex flex-col gap-12 animate-in fade-in slide-in-from-right-4 duration-500">
            
            {/* 1. STORAGE STATUS */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20"><HardDrive size={24}/></div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{getTranslation('dat.memory.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('dat.memory.desc', language)}</p>
                    </div>
                </div>

                <div className="bg-[#0c0c0e] border border-white/10 rounded-3xl p-8 relative overflow-hidden">
                    <div className="flex justify-between items-end mb-4">
                        <div>
                            <div className="text-3xl font-mono font-bold text-white mb-1">{usage.used} <span className="text-sm text-zinc-500">KB</span></div>
                            <div className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Used Space</div>
                        </div>
                        <div className="text-right">
                            <div className="text-sm font-mono text-zinc-400">{usagePercent.toFixed(1)}%</div>
                            <div className="text-[10px] uppercase font-bold text-zinc-600 tracking-widest">Capacity</div>
                        </div>
                    </div>

                    <div className="w-full h-4 bg-zinc-900 rounded-full overflow-hidden border border-white/5 relative">
                        <div 
                            className={`h-full transition-all duration-1000 ${usagePercent > 80 ? 'bg-red-500' : 'bg-emerald-500'}`} 
                            style={{ width: `${usagePercent}%` }}
                        ></div>
                        <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_19%,rgba(0,0,0,0.5)_20%)] bg-[size:20%_100%] opacity-50"></div>
                    </div>
                    
                    <div className="flex justify-between items-center mt-4">
                        <p className="text-[10px] text-zinc-500 flex items-center gap-2">
                            <CheckCircle2 size={12} className="text-emerald-500"/> Encrypted Local Storage
                        </p>
                        <p className="text-[10px] text-zinc-600 font-mono">Last Backup: {lastBackup}</p>
                    </div>
                </div>
            </section>

            {/* 2. BACKUP & RESTORE */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20"><Database size={24}/></div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{getTranslation('dat.backup.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('dat.backup.desc', language)}</p>
                    </div>
                </div>

                {/* OPTIONS TOGGLE */}
                <div 
                    onClick={() => setSanitizeExport(!sanitizeExport)}
                    className={`flex items-center gap-3 p-3 rounded-xl border mb-4 cursor-pointer transition-all ${sanitizeExport ? 'bg-indigo-900/20 border-indigo-500/30' : 'bg-black/20 border-white/5 hover:border-white/10'}`}
                >
                    <div className={`p-1.5 rounded-lg ${sanitizeExport ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-500'}`}>
                        {sanitizeExport ? <ShieldCheck size={16}/> : <ShieldOff size={16}/>}
                    </div>
                    <div>
                        <span className={`text-xs font-bold block ${sanitizeExport ? 'text-indigo-300' : 'text-zinc-400'}`}>Sanitize Exports</span>
                        <span className="text-[9px] text-zinc-500">Strip API Keys from backup file</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* EXPORT */}
                    <div className="bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 hover:border-blue-500/30 transition-colors group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 group-hover:scale-110 transition-transform"><Download size={20}/></div>
                            <span className="text-[9px] font-bold uppercase text-zinc-500">{getTranslation('dat.export', language)}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mb-2">Create Backup</h4>
                        <p className="text-[10px] text-zinc-500 mb-4 h-8">Download a full JSON snapshot of your entire system.</p>
                        <button onClick={handleBackup} className="w-full py-3 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold uppercase text-xs flex items-center justify-center gap-2 transition-all shadow-lg">
                            <FileJson size={14}/> {getTranslation('dat.export', language)}
                        </button>
                    </div>

                    {/* IMPORT */}
                    <div className="bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 hover:border-purple-500/30 transition-colors group">
                        <div className="flex items-center justify-between mb-4">
                            <div className="p-3 bg-purple-500/10 rounded-xl text-purple-400 group-hover:scale-110 transition-transform"><Upload size={20}/></div>
                            <span className="text-[9px] font-bold uppercase text-zinc-500">{getTranslation('dat.import', language)}</span>
                        </div>
                        <h4 className="text-sm font-bold text-white mb-2">Restore System</h4>
                        <p className="text-[10px] text-zinc-500 mb-4 h-8">Overwrite current system with a backup file.</p>
                        
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden"/>
                        <button onClick={handleRestoreClick} className="w-full py-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold uppercase text-xs flex items-center justify-center gap-2 transition-all shadow-lg">
                            <RotateCcw size={14}/> {getTranslation('dat.import', language)}
                        </button>
                    </div>
                </div>
                
                {/* Partial Exports */}
                <div className="mt-4 p-4 border border-white/5 rounded-2xl bg-white/[0.02]">
                    <h5 className="text-[10px] font-bold uppercase text-zinc-500 mb-3">Single Chat Export</h5>
                    <div className="flex gap-2">
                        <button onClick={() => onExport?.('json')} className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-zinc-400 border border-white/5 flex items-center justify-center gap-2 transition-all">
                            <FileJson size={12}/> Current Chat JSON
                        </button>
                        <button onClick={() => onExport?.('markdown')} className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-bold text-zinc-400 border border-white/5 flex items-center justify-center gap-2 transition-all">
                            <FileText size={12}/> Current Chat MD
                        </button>
                    </div>
                </div>
            </section>

            {/* 3. DANGER ZONE */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-red-500/10 rounded-xl text-red-400 border border-red-500/20"><AlertTriangle size={24}/></div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{getTranslation('dat.danger.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('dat.danger.desc', language)}</p>
                    </div>
                </div>

                <div className="bg-red-900/10 border border-red-500/20 rounded-3xl p-6 space-y-4">
                    <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-red-500/10">
                        <div>
                            <h4 className="text-sm font-bold text-red-200">{getTranslation('dat.reset', language)}</h4>
                            <p className="text-[10px] text-red-400/60">Clears current chat history only.</p>
                        </div>
                        <button onClick={resetChat} className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 rounded-lg text-xs font-bold uppercase transition-colors">
                            {getTranslation('dat.reset', language)}
                        </button>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-black/20 rounded-xl border border-red-500/10">
                        <div>
                            <h4 className="text-sm font-bold text-white">{getTranslation('dat.purge', language)}</h4>
                            <p className="text-[10px] text-zinc-500">Wipes ALL data (Ares, Settings, Chats).</p>
                        </div>
                        <button onClick={handlePurge} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold uppercase shadow-lg shadow-red-900/20 transition-all flex items-center gap-2">
                            <Trash2 size={14}/> {getTranslation('dat.purge_btn', language)}
                        </button>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default ConfigData;
