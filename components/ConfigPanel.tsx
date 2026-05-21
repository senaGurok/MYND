
import React, { useState, useEffect } from 'react';
import { AppConfig, UserProfile } from '../types';
import { settingsService } from '../services/settingsService';
import { authService } from '../services/authService';
import { getTranslation } from '../services/translationService';
import { Palette, BrainCircuit, X, LogOut, Fingerprint, Eye, EyeOff, LayoutGrid, Database, Activity, HardDrive, UserCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { audioService } from '../services/audioService';

// IMPORT SUB-COMPONENTS
import ConfigIdentity from './config/ConfigIdentity';
import ConfigVisuals from './config/ConfigVisuals';
import ConfigNeural from './config/ConfigNeural';
import ConfigData from './config/ConfigData';
import ConfigPersonas from './config/ConfigPersonas'; // NEW IMPORT

interface ConfigPanelProps {
  config: AppConfig;
  setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
  isOpen: boolean;
  toggleOpen: () => void;
  resetChat: () => void;
  userProfile?: UserProfile;
  onUpdateProfile: (p: UserProfile) => void;
  currentSession: any; 
  onExport?: (format: 'markdown' | 'json' | 'pdf') => void;
}

const ConfigPanel: React.FC<ConfigPanelProps> = ({ config, setConfig, isOpen, toggleOpen, resetChat, userProfile, onUpdateProfile, onExport }) => {
  const [activeTab, setActiveTab] = useState<'identity' | 'visuals' | 'neural' | 'data' | 'personas'>('visuals');
  
  // Use Context for theme and language
  const { language, setLanguage } = useTheme();
  
  const currentUser = authService.getCurrentUser();
  const [localDisplayName, setLocalDisplayName] = useState(userProfile?.displayName || '');
  const canUseGodMode = currentUser?.permissions?.canUseGodMode || false;
  const isSena = currentUser?.username === 'Sena';

  // PHANTOM MODE (PEEK) STATE
  const [isGhostMode, setIsGhostMode] = useState(false);

  useEffect(() => { setLocalDisplayName(userProfile?.displayName || ''); }, [userProfile]);

  // --- GLOBAL MOUSE LISTENER FOR PEEK MODE ---
  useEffect(() => {
      const handleGlobalMouseUp = () => {
          if (isGhostMode) {
              setIsGhostMode(false);
          }
      };

      if (isGhostMode) {
          window.addEventListener('mouseup', handleGlobalMouseUp);
          window.addEventListener('touchend', handleGlobalMouseUp);
      }

      return () => {
          window.removeEventListener('mouseup', handleGlobalMouseUp);
          window.removeEventListener('touchend', handleGlobalMouseUp);
      };
  }, [isGhostMode]);

  return (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 transition-all duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}>
      
      {/* 1. BACKDROP BLUR LAYER */}
      <div 
          className={`absolute inset-0 bg-black/60 backdrop-blur-md transition-all duration-500 ${isGhostMode ? 'opacity-0' : 'opacity-100'}`}
          onClick={() => isOpen && !isGhostMode && toggleOpen()}
          style={{ pointerEvents: (isOpen && !isGhostMode) ? 'auto' : 'none' }}
      />

      {/* 2. MAIN WINDOW */}
      <div className={`
        relative w-full max-w-[85vw] xl:max-w-[1200px] h-[85vh] 
        bg-[#09090b]/95 backdrop-blur-3xl 
        border border-white/10 rounded-[32px] md:rounded-[40px]
        shadow-[0_0_80px_-20px_rgba(0,0,0,0.8)]
        flex overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]
        ${isOpen ? 'translate-y-0 scale-100' : 'translate-y-12 scale-95'}
        ${isGhostMode ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'}
      `}>
        
        {/* --- LEFT SIDEBAR (NAVIGATION) --- */}
        <div className="w-20 md:w-72 flex flex-col border-r border-white/5 bg-white/[0.01] py-8 relative z-20">
            
            {/* Window Controls */}
            <div className="px-0 md:px-8 mb-8 flex justify-center md:justify-start gap-4 items-center">
                <div className="flex gap-2 group">
                    <button onClick={toggleOpen} className="w-3 h-3 rounded-full bg-red-500/80 hover:bg-red-500 transition-colors shadow-sm"></button>
                    <button 
                        onMouseDown={(e) => { e.preventDefault(); setIsGhostMode(true); }}
                        className="w-3 h-3 rounded-full bg-yellow-500/80 hover:bg-yellow-500 transition-colors shadow-sm cursor-help" 
                        title="Hold to Peek"
                    ></button>
                    <button className="w-3 h-3 rounded-full bg-green-500/80 hover:bg-green-500 transition-colors shadow-sm cursor-default"></button>
                </div>
                <span className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest hidden md:block">System Config</span>
            </div>

            {/* Title (Desktop) */}
            <div className="hidden md:block px-8 mb-8">
                <h2 className="text-2xl font-bold text-white tracking-tight font-display">Ayarlar</h2>
                <div className="flex items-center gap-2 mt-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <p className="text-xs text-zinc-500 font-medium">Sistem Çevrimiçi</p>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex-1 px-3 md:px-4 space-y-2">
                {[
                    { id: 'visuals', label: getTranslation('cfg.visuals', language), icon: Palette, desc: 'Tema, Renk, Font' },
                    { id: 'personas', label: getTranslation('cfg.persona', language), icon: UserCircle, desc: 'Roller & Karakterler' },
                    { id: 'neural', label: getTranslation('cfg.neural', language), icon: BrainCircuit, desc: 'Model, Zeka, Limitler' },
                    { id: 'identity', label: getTranslation('cfg.identity', language), icon: Fingerprint, desc: 'Profil, Rozetler' },
                    { id: 'data', label: 'Veri & Bellek', icon: Database, desc: 'Yedekleme, Sıfırlama' },
                ].map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => { setActiveTab(tab.id as any); audioService.playClick(); }}
                            className={`
                                w-full flex items-center gap-4 px-3 md:px-4 py-3 md:py-4 rounded-2xl transition-all duration-300 group relative overflow-hidden
                                ${isActive 
                                    ? 'bg-white text-black shadow-lg shadow-white/5 scale-[1.02]' 
                                    : 'text-zinc-500 hover:bg-white/5 hover:text-zinc-200'
                                }
                            `}
                        >
                            <div className={`p-2 rounded-xl transition-colors shrink-0 ${isActive ? 'bg-black/10 text-black' : 'bg-white/5 group-hover:bg-white/10'}`}>
                                <tab.icon size={20} strokeWidth={isActive ? 2.5 : 1.5}/>
                            </div>
                            <div className="hidden md:flex flex-col text-left min-w-0">
                                <span className={`text-sm font-bold tracking-wide truncate ${isActive ? 'text-black' : 'text-zinc-300'}`}>{tab.label}</span>
                                <span className={`text-[10px] font-medium truncate ${isActive ? 'text-black/60' : 'text-zinc-600'}`}>{tab.desc}</span>
                            </div>
                            {isActive && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-black rounded-l-full hidden md:block"></div>}
                        </button>
                    );
                })}
            </div>

            {/* Bottom Actions */}
            <div className="px-4 mb-4 mt-auto">
                <button 
                    onMouseDown={(e) => { e.preventDefault(); setIsGhostMode(true); }}
                    className="w-full flex items-center justify-center md:justify-start gap-3 px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all border border-white/5 group active:scale-95"
                >
                    {isGhostMode ? <EyeOff size={18}/> : <Eye size={18}/>}
                    <span className="hidden md:block text-xs font-bold uppercase tracking-wider">Önizle (Peek)</span>
                </button>
            </div>
        </div>

        {/* --- RIGHT CONTENT AREA --- */}
        <div className="flex-1 relative flex flex-col h-full overflow-hidden bg-[#050505]/50">
            
            {/* Header / Breadcrumb */}
            <div className="h-20 shrink-0 border-b border-white/5 flex items-center px-8 md:px-12 bg-white/[0.01]">
                <h3 className="text-xl font-bold text-white flex items-center gap-3">
                    {activeTab === 'visuals' && <div className="p-2 bg-pink-500/20 rounded-lg"><Palette className="text-pink-400" size={20}/></div>}
                    {activeTab === 'personas' && <div className="p-2 bg-orange-500/20 rounded-lg"><UserCircle className="text-orange-400" size={20}/></div>}
                    {activeTab === 'neural' && <div className="p-2 bg-purple-500/20 rounded-lg"><BrainCircuit className="text-purple-400" size={20}/></div>}
                    {activeTab === 'identity' && <div className="p-2 bg-blue-500/20 rounded-lg"><Fingerprint className="text-blue-400" size={20}/></div>}
                    {activeTab === 'data' && <div className="p-2 bg-emerald-500/20 rounded-lg"><HardDrive className="text-emerald-400" size={20}/></div>}
                    
                    <span className="opacity-30 mx-1">/</span>
                    
                    <span className="tracking-wide">
                        {activeTab === 'visuals' && 'Görsel Motor'}
                        {activeTab === 'personas' && 'Persona Matriksi'}
                        {activeTab === 'neural' && 'Bilişsel Çekirdek'}
                        {activeTab === 'identity' && 'Kullanıcı Kimliği'}
                        {activeTab === 'data' && 'Veri Yönetimi'}
                    </span>
                </h3>
                
                {/* Mobile Close */}
                <button onClick={toggleOpen} className="ml-auto md:hidden p-2 text-zinc-500 bg-white/5 rounded-full">
                    <X size={20}/>
                </button>
            </div>

            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-12 pb-32">
                <div className="max-w-[1400px] mx-auto space-y-12">
                    
                    {/* DYNAMIC COMPONENT LOADER */}
                    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                        {activeTab === 'identity' && (
                            <ConfigIdentity 
                                userProfile={userProfile} 
                                onUpdateProfile={onUpdateProfile} 
                                localDisplayName={localDisplayName} 
                                setLocalDisplayName={setLocalDisplayName} 
                                language={language} 
                                setLanguage={setLanguage} 
                            />
                        )}
                        {activeTab === 'visuals' && (
                            <ConfigVisuals 
                                isSena={isSena}
                                setGhostMode={setIsGhostMode}
                                isGhostMode={isGhostMode}
                            />
                        )}
                        {activeTab === 'personas' && (
                            <ConfigPersonas
                                config={config}
                                setConfig={setConfig}
                            />
                        )}
                        {activeTab === 'neural' && (
                            <ConfigNeural 
                                config={config} 
                                setConfig={setConfig} 
                                language={language}
                                canUseGodMode={canUseGodMode}
                                isSena={isSena}
                            />
                        )}
                        {activeTab === 'data' && (
                            <ConfigData 
                                resetChat={resetChat}
                                onExport={onExport}
                            />
                        )}
                    </div>

                </div>
            </div>

        </div>
      </div>
    </div>
  );
};

export default ConfigPanel;
