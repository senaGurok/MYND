
import React, { useEffect, useState } from 'react';
import { Save, AlertOctagon, CheckCircle2, RefreshCw } from 'lucide-react';
import { backupService } from '../../services/backupService';
import { audioService } from '../../services/audioService';
import { BackupStatus as BackupStatusType } from '../../types/backup';
import { useTheme } from '../../contexts/ThemeContext';
import { getTranslation } from '../../services/translationService';

const BackupStatus: React.FC = () => {
    const [status, setStatus] = useState<BackupStatusType>('synced');
    const [isHovered, setIsHovered] = useState(false);
    const { language } = useTheme();

    useEffect(() => {
        const check = () => setStatus(backupService.getBackupStatus());
        check();
        window.addEventListener('storage-changed', check);
        const interval = setInterval(check, 60000);
        return () => {
            window.removeEventListener('storage-changed', check);
            clearInterval(interval);
        };
    }, []);

    const handleBackup = () => {
        if (status === 'synced') {
            const confirmMsg = language === 'tr' 
                ? "Sistem zaten güncel. Yine de yedek almak ister misiniz?"
                : "System is up to date. Force backup anyway?";
            if (!confirm(confirmMsg)) return;
        }
        backupService.downloadBackup();
        audioService.playSuccess();
    };

    // UI Logic
    let containerClass = "bg-black/40 border-white/5 text-zinc-500 hover:bg-black/60 hover:border-white/10";
    let icon = <CheckCircle2 size={12} />; // Smaller icon
    let text = getTranslation('backup.secure', language);
    let subText = getTranslation('backup.synced', language);
    let animate = "";

    if (status === 'unsaved_changes') {
        containerClass = "bg-amber-900/20 border-amber-500/30 text-amber-400 hover:bg-amber-900/30";
        icon = <Save size={12} />;
        text = getTranslation('backup.unsaved', language);
        subText = getTranslation('backup.recommend', language);
    } else if (status === 'critical_outdated') {
        containerClass = "bg-red-900/30 border-red-500/50 text-red-200 shadow-[0_0_15px_rgba(220,38,38,0.1)] hover:bg-red-900/40";
        icon = <AlertOctagon size={12} />;
        text = getTranslation('backup.risk', language);
        subText = getTranslation('backup.risk_sub', language);
        animate = "animate-beacon"; // Slower pulse
    }

    return (
        <div className="fixed bottom-6 right-6 z-[60] pointer-events-auto hidden md:flex">
            <button
                onClick={handleBackup}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
                className={`
                    flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-full border backdrop-blur-md transition-all duration-500 group
                    ${containerClass} ${animate} hover:scale-105 active:scale-95
                `}
            >
                <div className={`
                    w-5 h-5 rounded-full flex items-center justify-center bg-white/5 border border-white/5
                    ${status === 'synced' ? 'group-hover:bg-emerald-500 group-hover:text-black' : ''}
                    transition-colors
                `}>
                    {isHovered && status === 'synced' ? <RefreshCw size={10} className="animate-spin"/> : icon}
                </div>
                
                <div className="flex flex-col items-start">
                    <span className="text-[8px] font-black uppercase tracking-widest leading-none">
                        {text}
                    </span>
                    <span className="text-[7px] opacity-60 font-mono mt-0.5">
                        {subText}
                    </span>
                </div>
            </button>
        </div>
    );
};

export default BackupStatus;
