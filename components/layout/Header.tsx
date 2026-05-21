
import React, { useEffect, useState } from 'react';
import { Menu, Activity, ShieldCheck, Settings, Cloud, AlertTriangle, CheckCircle, Sprout, GraduationCap, Heart } from 'lucide-react';
import { AppConfig, ThemePreset, User } from '../../types';
import { audioService } from '../../services/audioService';
import { syncService } from '../../services/syncService';
import { settingsService } from '../../services/settingsService';
import { useTheme } from '../../contexts/ThemeContext';
import { getTranslation } from '../../services/translationService';

interface HeaderProps {
  isIdle: boolean;
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  themePreset: ThemePreset;
  setIsSidebarOpen: (v: boolean) => void;
  setIsConfigOpen: (v: boolean) => void;
  setShowAdminPanel: (v: boolean) => void;
  currentUser: User | null;
  isAdmin: boolean;
  onOpenAres?: () => void;
}

const Header: React.FC<HeaderProps> = ({ 
  isIdle, 
  config, 
  setConfig, 
  setIsSidebarOpen, 
  setIsConfigOpen, 
  setShowAdminPanel, 
  currentUser, 
  isAdmin,
  onOpenAres
}) => {
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'error' | 'synced'>('idle');
  const [showEasterEgg, setShowEasterEgg] = useState(false);
  const { themeClasses, language } = useTheme(); // Added language from context
  const settings = settingsService.getSettings();
  const logoText = settings.uiOverrides.customLogoText || "MYND";
  const isTuna = currentUser?.username === 'Tuna';
  const isHoca = currentUser?.role === 'academic'; 

  useEffect(() => {
      const unsubSync = syncService.subscribe(setSyncStatus);
      return () => unsubSync();
  }, []);

  const handleHocaClick = () => {
      if (showEasterEgg) return;
      setShowEasterEgg(true);
      audioService.playSuccess();
      setTimeout(() => setShowEasterEgg(false), 2500);
  };

  return (
    // RELATIVE CONTAINER REQUIRED FOR ABSOLUTE CENTER
    <header className="absolute top-0 left-0 right-0 h-20 md:h-24 z-40 flex items-center justify-between px-4 md:px-8 pt-safe pointer-events-none select-none">
        
        {/* LEFT GROUP */}
        <div className="pointer-events-auto flex items-center gap-4 md:gap-6 z-50">
            <button 
                onClick={() => setIsSidebarOpen(true)} 
                className={`p-2.5 md:p-3 transition-all group ${themeClasses.headerBtn}`}
            >
                <Menu size={20} className="group-hover:scale-110 transition-transform"/>
            </button>
            
            <div className={`transition-all duration-700 ease-out transform origin-left hidden md:block ${isIdle ? 'opacity-0 -translate-x-4 scale-95 pointer-events-none' : 'opacity-100 translate-x-0 scale-100'}`}>
                <svg viewBox="0 0 200 40" className="w-[120px] h-auto overflow-visible select-none">
                    <defs>
                        <linearGradient id="headerElectricGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#22d3ee" /> 
                            <stop offset="100%" stopColor="#3b82f6" /> 
                        </linearGradient>
                        <linearGradient id="headerStdGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                            <stop offset="0%" stopColor="#e4e4e7" /> 
                            <stop offset="100%" stopColor="#71717a" /> 
                        </linearGradient>
                    </defs>

                    {isTuna ? (
                        <g>
                            <text x="0" y="30" className="font-['Orbitron'] font-black tracking-[0.2em] text-2xl animate-voltage-flicker" fill="#e0f2fe" opacity="0.9">TUNA OS</text>
                            <text x="0" y="30" className="font-['Orbitron'] font-black tracking-[0.2em] text-2xl" fill="transparent" stroke="url(#headerElectricGrad)" strokeWidth="0.5">TUNA OS</text>
                        </g>
                    ) : (
                        <g>
                            <text x="0" y="30" className="font-['Orbitron'] font-black tracking-[0.25em] text-2xl" fill="transparent" stroke="url(#headerStdGrad)" strokeWidth="0.5">{logoText}</text>
                            <text x="0" y="30" className="font-['Orbitron'] font-black tracking-[0.25em] text-2xl animate-draw-stroke" fill="url(#headerStdGrad)" opacity="0.9" style={{ animationDuration: '3s' }}>{logoText}</text>
                        </g>
                    )}
                </svg>
            </div>
        </div>
        
        {/* CENTER GROUP: ABSOLUTE POSITIONED FOR PERFECT CENTER */}
        {/* This div is now absolutely positioned relative to the header container */}
        <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 z-40 pointer-events-auto">
            {isHoca && isIdle ? ( 
                <button 
                    onClick={handleHocaClick}
                    className="relative flex items-center gap-3 px-6 py-2 bg-[#0c0c0e]/80 backdrop-blur-xl border border-amber-500/20 rounded-full shadow-lg shadow-amber-900/10 pointer-events-auto animate-in fade-in zoom-in duration-700 hover:border-amber-500/50 hover:bg-[#0c0c0e] transition-all group"
                >
                    {showEasterEgg && (
                        <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 whitespace-nowrap animate-in slide-in-from-top-2 fade-in zoom-in duration-300 z-50">
                            <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-[0_0_30px_rgba(245,158,11,0.6)] flex items-center gap-2 border border-white/20">
                                <Heart size={14} fill="currentColor" className="animate-pulse text-white"/>
                                <span>İyi ki Varsınız Hocam!</span>
                            </div>
                            <div className="w-2 h-2 bg-amber-500 rotate-45 absolute -top-1 left-1/2 -translate-x-1/2"></div>
                        </div>
                    )}

                    <div className="w-8 h-8 rounded-full bg-white/10 p-1 flex items-center justify-center border border-amber-500/30 group-hover:scale-110 transition-transform duration-300">
                        <img 
                            src="https://www.nevsehir.edu.tr/assets/themes/hvumain/img/mobillogo.png" 
                            alt="NEVÜ" 
                            className="w-full h-full object-contain drop-shadow-md"
                        />
                    </div>
                    <div className="flex flex-col text-left">
                        <span className="text-[10px] font-black uppercase tracking-widest text-amber-100 leading-none group-hover:text-amber-400 transition-colors">NEVÜ</span>
                        <span className="text-[8px] font-bold text-amber-500/80 uppercase tracking-wider mt-0.5">{getTranslation('header.nevu', language)}</span>
                    </div>
                </button>
            ) : (
                !isIdle && (
                    <div className={`hidden lg:flex items-center gap-6 px-6 py-2 transition-all shadow-lg animate-in fade-in zoom-in duration-700 ${themeClasses.satelliteBtn}`}>
                        <div className="flex items-center gap-2">
                            <Activity size={14} className={config.godMode ? "text-red-500 animate-bounce" : "text-cyan-400"}/> 
                            <span className={`text-[10px] font-mono tracking-widest ${config.godMode ? "text-red-400 font-black animate-pulse" : "text-cyan-400"}`}>
                                {config.godMode ? getTranslation('status.crimson', language) : getTranslation('status.optimal', language)}
                            </span>
                        </div>
                        <div className="h-4 w-px bg-white/10"></div>
                        <div className="flex items-center gap-2">
                            {syncStatus === 'syncing' ? <Cloud size={14} className="text-yellow-400 animate-pulse"/> : 
                            syncStatus === 'error' ? <AlertTriangle size={14} className="text-red-500"/> :
                            syncStatus === 'synced' ? <CheckCircle size={14} className="text-emerald-500"/> :
                            <Cloud size={14} className="text-zinc-600"/>}
                            <span className={`text-[10px] font-bold uppercase tracking-wider ${
                                syncStatus === 'syncing' ? 'text-yellow-400' : 
                                syncStatus === 'error' ? 'text-red-500' : 
                                syncStatus === 'synced' ? 'text-emerald-500' : 'text-zinc-600'
                            }`}>
                                {syncStatus === 'synced' ? getTranslation('status.synced', language) : 
                                 syncStatus === 'syncing' ? getTranslation('status.uploading', language) : 
                                 syncStatus === 'error' ? getTranslation('status.offline', language) : 
                                 getTranslation('status.local', language)}
                            </span>
                        </div>
                    </div>
                )
            )}
        </div>

        {/* RIGHT GROUP */}
        <div className="pointer-events-auto flex items-center gap-2 md:gap-3 z-50">
            {currentUser && (
                <button 
                    onClick={() => { 
                        if (onOpenAres) { 
                            audioService.playSuccess(); 
                            onOpenAres(); 
                        }
                    }}
                    className={`
                        flex group relative items-center gap-2 px-4 py-2 transition-all rounded-xl border backdrop-blur-md
                        bg-emerald-900/20 border-emerald-500/30 hover:bg-emerald-900/40 hover:border-emerald-400/50 hover:shadow-[0_0_15px_rgba(16,185,129,0.2)]
                    `}
                >
                    <Sprout size={16} className="text-emerald-400 group-hover:scale-110 transition-transform fill-current"/>
                    <span className="hidden md:inline text-[10px] font-black uppercase text-emerald-100 tracking-widest group-hover:text-white">YAŞAM</span>
                </button>
            )}

            {isAdmin && <button onClick={() => setShowAdminPanel(true)} className={`p-2.5 md:p-3 transition-all ${themeClasses.headerBtn}`}><ShieldCheck size={18}/></button>}
            <button onClick={() => setIsConfigOpen(true)} className={`p-2.5 md:p-3 transition-all hover:rotate-90 duration-500 ${themeClasses.headerBtn}`}><Settings size={18}/></button>
        </div>
    </header>
  );
};

export default Header;
