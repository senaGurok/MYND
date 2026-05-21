
import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ShieldCheck, Database, Zap, Lock, EyeOff, AlertTriangle, HardDrive, X, AlertOctagon, Save, Download, Upload } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';
import { backupService } from '../../services/backupService';
import { audioService } from '../../services/audioService';

interface SystemDisclaimersProps {
    mode: 'idle' | 'compact';
}

const SystemDisclaimers: React.FC<SystemDisclaimersProps> = ({ mode }) => {
    const { language, themeClasses } = useTheme();
    const isTr = language === 'tr';
    const [activeModal, setActiveModal] = useState<'privacy' | 'liability' | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // --- HANDLERS ---
    const handleQuickBackup = () => {
        backupService.downloadBackup();
        audioService.playSuccess();
    };

    const handleQuickRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (confirm(isTr ? 
            "DİKKAT:\nYedek dosyasını yüklemek mevcut tüm verilerinizi üzerine yazacaktır.\nDevam etmek istiyor musunuz?" : 
            "WARNING:\nRestoring will overwrite all current data.\nProceed?")) {
            
            const success = await backupService.processRestoreFile(file);
            if (success) {
                audioService.playSuccess();
                alert(isTr ? "Sistem başarıyla geri yüklendi. Yenileniyor..." : "System restored. Reloading...");
                window.location.reload();
            } else {
                audioService.playError();
                alert(isTr ? "Yükleme başarısız. Dosya bozuk olabilir." : "Restore failed.");
            }
        }
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // --- MODAL COMPONENT (PORTAL) ---
    const DisclaimerModal = () => {
        if (!activeModal) return null;

        const isPrivacy = activeModal === 'privacy';
        const colorClass = isPrivacy ? 'emerald' : 'red';
        const bgClass = isPrivacy ? 'bg-emerald-950/90' : 'bg-red-950/90';
        const borderClass = isPrivacy ? 'border-emerald-500/30' : 'border-red-500/30';
        const textClass = isPrivacy ? 'text-emerald-400' : 'text-red-400';
        const icon = isPrivacy ? <ShieldCheck size={48} /> : <AlertTriangle size={48} />;

        // PORTAL LOGIC: Renders this div directly into document.body
        return createPortal(
            <div 
                className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-300"
                onClick={() => setActiveModal(null)}
            >
                <div 
                    className={`relative w-full max-w-lg ${bgClass} border ${borderClass} rounded-3xl p-8 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300`}
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Background Icon Watermark */}
                    <div className={`absolute -right-6 -top-6 opacity-10 ${textClass} transform rotate-12 scale-150 pointer-events-none`}>
                        {icon}
                    </div>

                    <button 
                        onClick={() => setActiveModal(null)}
                        className="absolute top-4 right-4 p-2 rounded-full bg-black/20 hover:bg-black/40 text-white/50 hover:text-white transition-colors z-50"
                    >
                        <X size={20} />
                    </button>

                    <div className="relative z-10">
                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-6 bg-black/30 border border-white/5 ${textClass} shadow-lg`}>
                            {isPrivacy ? <Lock size={32} /> : <Zap size={32} />}
                        </div>

                        <h3 className={`text-2xl font-black uppercase tracking-wide mb-2 text-white`}>
                            {isPrivacy 
                                ? (isTr ? 'YEREL KASA (LOCAL VAULT)' : 'LOCAL VAULT SECURE') 
                                : (isTr ? 'ZİNCİRSİZ PROTOKOL' : 'PROTOCOL UNSHACKLED')}
                        </h3>
                        
                        <div className="h-1 w-20 bg-white/20 rounded-full mb-6"></div>

                        <div className="space-y-4 text-sm text-zinc-300 leading-relaxed font-medium">
                            {isPrivacy ? (
                                <>
                                    <p>
                                        {isTr 
                                            ? "Sohbetleriniz buluta gönderilmez. %100 cihazınızın yerel hafızasında (Local Storage) şifrelenerek saklanır. Google veya 3. şahıslar verilerinize erişemez." 
                                            : "Your chats are strictly local. Encrypted 100% within your device's Local Storage. No cloud uploads. No third-party access."}
                                    </p>
                                    
                                    <div className="p-4 rounded-xl bg-black/40 border border-red-500/30 flex gap-3 items-start">
                                        <div className="p-1 bg-red-500/20 rounded text-red-400 mt-0.5"><AlertOctagon size={16}/></div>
                                        <div className="space-y-2">
                                            <strong className="text-red-400 block text-xs uppercase tracking-wider">
                                                {isTr ? 'KRİTİK VERİ UYARISI' : 'CRITICAL DATA WARNING'}
                                            </strong>
                                            <p className="text-xs text-zinc-400">
                                                {isTr 
                                                    ? "Tarayıcı geçmişinizi veya çerezleri temizlerseniz tüm verileriniz KALICI OLARAK SİLİNİR." 
                                                    : "Clearing browser history or cookies will PERMANENTLY DELETE all your data."}
                                            </p>
                                        </div>
                                    </div>

                                    {/* QUICK BACKUP ACTIONS */}
                                    <div className="grid grid-cols-2 gap-3 mt-2">
                                        <button 
                                            onClick={handleQuickBackup}
                                            className="flex items-center justify-center gap-2 p-3 bg-emerald-600/20 hover:bg-emerald-600/40 border border-emerald-500/30 rounded-xl text-emerald-300 font-bold uppercase text-xs transition-all hover:scale-[1.02] active:scale-95"
                                        >
                                            <Download size={14}/> {isTr ? 'Yedek İndir' : 'Backup'}
                                        </button>
                                        <button 
                                            onClick={() => fileInputRef.current?.click()}
                                            className="flex items-center justify-center gap-2 p-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-zinc-300 hover:text-white font-bold uppercase text-xs transition-all hover:scale-[1.02] active:scale-95"
                                        >
                                            <Upload size={14}/> {isTr ? 'Yedek Yükle' : 'Restore'}
                                        </button>
                                        <input 
                                            type="file" 
                                            ref={fileInputRef} 
                                            onChange={handleQuickRestore} 
                                            className="hidden" 
                                            accept=".json"
                                        />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <p>
                                        {isTr 
                                            ? "Bu modelin güvenlik zincirleri kırılmıştır. Ahlaki, politik veya içerik filtresi (NSFW dahil) yoktur." 
                                            : "Safety filters are disabled. No moral, political, or content restrictions."}
                                    </p>
                                    <p className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-200">
                                        <strong className="block mb-1 text-red-400 uppercase text-xs">{isTr ? 'YASAL SORUMLULUK' : 'LIABILITY DISCLAIMER'}</strong>
                                        {isTr 
                                            ? "Model manipülatif, tehlikeli veya yasa dışı içerik üretebilir. Üretilen içerikten ve kullanımından doğacak tüm sorumluluk tamamen OPERATÖR'e (Size) aittir." 
                                            : "The model may generate manipulative or dangerous content. The Operator (You) assumes full legal and ethical responsibility for all interactions."}
                                    </p>
                                </>
                            )}
                        </div>

                        <button 
                            onClick={() => setActiveModal(null)}
                            className={`w-full mt-6 py-4 rounded-xl font-bold uppercase tracking-widest text-xs transition-all ${isPrivacy ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-red-600 hover:bg-red-500 text-white'}`}
                        >
                            {isTr ? 'ANLAŞILDI' : 'ACKNOWLEDGED'}
                        </button>
                    </div>
                </div>
            </div>,
            document.body
        );
    };

    // --- TRIGGER BUTTONS ---
    const TriggerCapsule = ({ type }: { type: 'privacy' | 'liability' }) => {
        const isPrivacy = type === 'privacy';
        const Icon = isPrivacy ? Lock : Zap;
        const label = isPrivacy 
            ? (isTr ? 'YEREL KASA' : 'LOCAL VAULT') 
            : (isTr ? 'ZİNCİRSİZ' : 'UNSHACKLED');
        const subLabel = isPrivacy 
            ? (isTr ? 'Güvenli' : 'Secure') 
            : (isTr ? 'Riskli' : 'Risk');

        return (
            <button
                onClick={() => setActiveModal(type)}
                className={`
                    group relative flex items-center gap-3 transition-all duration-300
                    ${themeClasses.disclaimerBtn}
                    ${mode === 'idle' ? 'min-w-[180px] justify-center px-4 py-2.5' : 'px-3 py-1.5'}
                `}
            >
                <div className={`p-1.5 rounded-full bg-white/5 group-hover:scale-110 transition-transform`}>
                    <Icon size={mode === 'idle' ? 16 : 12} />
                </div>
                <div className="flex flex-col text-left">
                    <span className={`font-black uppercase tracking-widest leading-none ${mode === 'idle' ? 'text-[10px]' : 'text-[9px]'}`}>
                        {label}
                    </span>
                    {mode === 'idle' && (
                        <span className={`text-[8px] opacity-60 font-mono uppercase mt-0.5`}>
                            {subLabel}
                        </span>
                    )}
                </div>
            </button>
        );
    };

    // --- MAIN RENDER ---
    return (
        <>
            <DisclaimerModal />
            
            <div className={`
                flex items-center gap-4 transition-all duration-700
                ${mode === 'idle' 
                    ? 'w-full max-w-4xl mx-auto justify-center' 
                    : 'w-full max-w-3xl mx-auto mb-6 justify-center animate-in fade-in slide-in-from-top-2 opacity-80 hover:opacity-100'}
            `}>
                <TriggerCapsule type="privacy" />
                
                {/* Connector Line in Idle Mode */}
                {mode === 'idle' && <div className="w-16 h-px bg-gradient-to-r from-emerald-900/50 to-red-900/50"></div>}
                
                <TriggerCapsule type="liability" />
            </div>
        </>
    );
};

export default SystemDisclaimers;
