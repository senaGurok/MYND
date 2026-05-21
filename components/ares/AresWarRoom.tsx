
import React, { useEffect, useState } from 'react';
import { useChatLogic } from '../../hooks/useChatLogic';
import { useChatStore } from '../../hooks/useChatStore';
import { AppConfig } from '../../types';
import { AresState } from '../../types/ares';
import { aresService } from '../../services/aresService';
import { authService } from '../../services/authService';
import { 
    X, LayoutGrid, Target, BookOpen, Activity, Brain, Database, Zap, Crown, Shield, Sprout, MessageCircle
} from 'lucide-react';

// --- SUB-VIEWS ---
import FocusView from './views/FocusView';
import DashboardView from './views/DashboardView';
import JournalView from './views/JournalView';
import HabitsView from './views/HabitsView';
import VaultView from './views/VaultView';
import { TacticalUplink } from './modules/AresComponents';

interface AresWarRoomProps {
    onClose: () => void;
    config: AppConfig;
    setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}

export type ViewType = 'dashboard' | 'focus' | 'journal' | 'habits' | 'vault';
export type FocusMode = 'timer' | 'stopwatch';
export type SessionPhase = 'work' | 'break';

const AresWarRoom: React.FC<AresWarRoomProps> = ({ onClose, config, setConfig }) => {
    const store = useChatStore();
    const [aresState, setAresState] = useState<AresState>(aresService.getState());
    const currentUser = authService.getCurrentUser();
    
    // --- GLOBAL STATE ---
    const [activeView, setActiveView] = useState<ViewType>('dashboard');
    const [showQuickChat, setShowQuickChat] = useState(false);
    
    // --- ARES MODE ---
    const [activeAresMode, setActiveAresMode] = useState('STRATEGY');

    // --- IDENTITY LOGIC ---
    const username = currentUser?.username || 'Guest';
    const isTuna = username === 'Tuna';
    const isSena = username === 'Sena';
    const isXstana = username.toLowerCase() === 'xstana';
    
    // Dynamic Branding Text
    let systemName = isTuna ? "TUNA'S LIFE OS" : (isXstana ? "STAN'S LIFE OS" : `${username.toUpperCase()} LIFE OS`);
    
    // Gradient definitions for SVG
    const strokeColor = isTuna ? "#3b82f6" : (isXstana ? "#f59e0b" : (isSena ? "#ec4899" : "#34d399")); 

    // Determine Session ID based on user type
    const sessionId = isTuna ? 'ares_tuna_os' : (isXstana ? 'ares_prime_os' : `ares_${username.toLowerCase()}_os`);

    const logic = useChatLogic({
        currentSessionId: sessionId,
        sessions: store.sessions,
        config: config,
        updateSessionMessages: store.updateSessionMessages,
        updateSessionById: store.updateSessionById,
        language: 'tr',
        setConfig
    });

    // --- EFFECTS ---
    useEffect(() => {
        const handleUpdate = () => setAresState(aresService.getState());
        window.addEventListener('ares-update', handleUpdate);
        
        // Auto-configure based on user type
        if (isTuna) {
            setConfig(prev => ({ ...prev, activePersonaId: 'ares_tuna', godMode: true }));
        } else if (isXstana) {
            setConfig(prev => ({ ...prev, activePersonaId: 'machiavelli_prime', godMode: true })); // Temp fallback for Xstana persona
        } else {
            // General Users (Sena included)
            setConfig(prev => ({ ...prev, activePersonaId: 'ares_general', godMode: false }));
        }

        return () => window.removeEventListener('ares-update', handleUpdate);
    }, [isTuna, isXstana, username]);

    // --- LIFE OS DOCK ---
    const DockItem = ({ id, icon: Icon, label }: { id: ViewType, icon: any, label: string }) => {
        const isActive = activeView === id;
        return (
            <button
                onClick={() => setActiveView(id)}
                className={`
                    relative group flex flex-col items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-2xl transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]
                    ${isActive 
                        ? 'bg-white/20 backdrop-blur-xl border border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.2)] -translate-y-2' 
                        : 'hover:bg-white/10 hover:-translate-y-1'
                    }
                `}
            >
                <Icon size={20} className={`transition-colors ${isActive ? 'text-white' : 'text-white/60 group-hover:text-white'}`} strokeWidth={1.5} />
                <span className={`absolute -top-8 text-[9px] font-bold text-black bg-white px-2 py-0.5 rounded-md shadow-lg transition-all duration-300 pointer-events-none ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-90 translate-y-2'}`}>
                    {label}
                </span>
                {isActive && <div className="absolute -bottom-2 w-1 h-1 rounded-full bg-white shadow-[0_0_8px_white]"></div>}
            </button>
        );
    };

    return (
        <div className="fixed inset-0 z-[200] bg-black font-sans flex flex-col overflow-hidden animate-in fade-in duration-700 selection:bg-white/30">
            
            {/* 1. ATMOSPHERIC BACKGROUND */}
            <div className="absolute inset-0 pointer-events-none z-0">
                <div 
                    className={`absolute top-[-10%] left-[-10%] w-[80vw] h-[80vw] rounded-full blur-[120px] opacity-40 transition-all duration-[2000ms]
                        ${activeView === 'focus' ? 'bg-indigo-900/60 translate-x-10' : activeView === 'dashboard' ? (isSena ? 'bg-rose-900/60' : 'bg-emerald-900/60') : 'bg-blue-900/60'}
                    `}
                ></div>
                <div 
                    className={`absolute bottom-[-20%] right-[-10%] w-[70vw] h-[70vw] rounded-full blur-[100px] opacity-30 transition-all duration-[2000ms]
                        ${activeView === 'focus' ? 'bg-purple-900/50 -translate-x-10' : (isSena ? 'bg-pink-900/50' : 'bg-teal-900/50')}
                    `}
                ></div>
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] mix-blend-overlay"></div>
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/80"></div>
            </div>

            {/* 2. TOP BAR (BRANDING & CONTROLS) */}
            <div className="absolute top-0 left-0 right-0 h-24 flex items-center justify-between px-6 md:px-10 z-50 pointer-events-none">
                
                {/* DYNAMIC LOGO (SVG KINETIC) */}
                <div className="flex items-center gap-4 pointer-events-auto select-none">
                    {/* Icon Container */}
                    <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${isXstana ? 'from-amber-900/40 to-red-900/40 border-amber-500/20' : isSena ? 'from-rose-500/20 to-pink-900/40 border-rose-500/20' : 'from-emerald-500/20 to-teal-900/40 border-emerald-500/20'} backdrop-blur-xl flex items-center justify-center border shadow-2xl group hover:scale-105 transition-transform duration-500`}>
                        {isXstana ? <Crown size={22} className="text-amber-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.5)]"/> : <Sprout size={22} className={isSena ? 'text-rose-400' : 'text-emerald-400 group-hover:rotate-12 transition-transform'}/>}
                    </div>

                    {/* SVG Animated Text */}
                    <div className="flex flex-col justify-center h-full pt-1">
                        <svg width="240" height="32" viewBox="0 0 240 32" className="overflow-visible">
                            <defs>
                                <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor={isXstana ? "#f59e0b" : "#ffffff"} />
                                    <stop offset="50%" stopColor={isXstana ? "#ef4444" : (isSena ? "#fb7185" : "#34d399")} />
                                    <stop offset="100%" stopColor={isXstana ? "#f59e0b" : "#ffffff"} />
                                </linearGradient>
                                <filter id="glow">
                                    <feGaussianBlur stdDeviation="1.5" result="coloredBlur"/>
                                    <feMerge>
                                        <feMergeNode in="coloredBlur"/>
                                        <feMergeNode in="SourceGraphic"/>
                                    </feMerge>
                                </filter>
                            </defs>
                            
                            {/* Base Text */}
                            <text x="0" y="24" className="font-['Orbitron'] font-black tracking-[0.2em] text-sm md:text-base uppercase" fill="url(#logoGradient)" style={{ filter: 'url(#glow)' }}>
                                {systemName}
                            </text>
                            
                            {/* Animated Stroke Overlay */}
                            <text x="0" y="24" className="font-['Orbitron'] font-black tracking-[0.2em] text-sm md:text-base uppercase animate-draw-stroke" fill="transparent" stroke={strokeColor} strokeWidth="0.5">
                                {systemName}
                            </text>
                        </svg>
                        
                        <div className="flex items-center gap-2 mt-0.5 pl-0.5">
                            <span className={`w-1.5 h-1.5 rounded-full ${isSena ? 'bg-rose-500 shadow-[0_0_8px_pink]' : 'bg-emerald-500 shadow-[0_0_8px_lime]'} animate-pulse`}></span>
                            <span className="text-[9px] text-white/40 font-mono tracking-[0.3em] uppercase">YAŞAM SİSTEMİ // v7.0</span>
                        </div>
                    </div>
                </div>
                
                {/* RIGHT CONTROLS */}
                <div className="flex items-center gap-3 pointer-events-auto">
                    <button 
                        onClick={() => setShowQuickChat(!showQuickChat)}
                        className={`hidden md:flex items-center gap-2 px-5 py-2.5 rounded-full backdrop-blur-md border transition-all duration-300 ${showQuickChat ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.3)]' : 'bg-black/40 text-white/70 border-white/10 hover:bg-white/10 hover:text-white'}`}
                    >
                        <MessageCircle size={14} fill={showQuickChat ? "currentColor" : "none"} className={showQuickChat ? "" : "opacity-70"}/>
                        <span className="text-[10px] font-bold uppercase tracking-widest">ASİSTAN</span>
                    </button>
                    
                    <button onClick={() => setShowQuickChat(!showQuickChat)} className="md:hidden p-3 rounded-full bg-white/10 text-white border border-white/10 backdrop-blur-md"><MessageCircle size={18}/></button>

                    <button 
                        onClick={onClose}
                        className="w-10 h-10 rounded-full bg-white/5 hover:bg-red-500/20 hover:border-red-500/30 hover:text-red-200 flex items-center justify-center transition-all backdrop-blur-sm border border-white/10 group"
                    >
                        <X size={18} className="group-hover:rotate-90 transition-transform duration-300"/>
                    </button>
                </div>
            </div>

            {/* 3. MAIN STAGE */}
            <div className="flex-1 relative overflow-hidden flex flex-col pt-24 pb-28 z-10">
                {activeView === 'dashboard' && (
                    <DashboardView 
                        state={aresState} 
                        currentUser={currentUser} 
                        setActiveView={setActiveView}
                        logic={logic}
                    />
                )}
                
                {activeView === 'focus' && (
                    <FocusView 
                        toggleChat={() => setShowQuickChat(!showQuickChat)}
                        activeMode={activeAresMode}
                        setConfig={setConfig}
                    />
                )}

                {activeView === 'journal' && <JournalView state={aresState} logic={logic} />}
                {activeView === 'habits' && <HabitsView state={aresState} />}
                {activeView === 'vault' && <VaultView state={aresState} />}
            </div>

            {/* 4. LIFE OS DOCK (Floating) - Always rendered, naturally hidden by FocusView Fullscreen Portal */}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-[100] w-auto max-w-[90vw] animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200">
                <div className="flex items-center gap-2 md:gap-3 px-3 py-3 bg-[#050505]/60 backdrop-blur-2xl border border-white/10 rounded-[32px] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/5 hover:bg-[#050505]/80 transition-colors">
                    <DockItem id="dashboard" icon={LayoutGrid} label="Merkez" />
                    <DockItem id="focus" icon={Target} label="Akış" />
                    <div className="w-px h-8 bg-white/10 mx-2"></div>
                    <DockItem id="vault" icon={Database} label="Kasa" />
                    <DockItem id="journal" icon={BookOpen} label="Günlük" />
                    <DockItem id="habits" icon={Activity} label="Rutin" />
                </div>
            </div>

            {/* 5. TACTICAL UPLINK (Z-10000) */}
            <TacticalUplink 
                isOpen={showQuickChat} 
                onClose={() => setShowQuickChat(false)} 
                store={store} 
                logic={logic}
                activeMode={activeAresMode}
                setActiveMode={setActiveAresMode}
                setConfig={setConfig}
            />

        </div>
    );
};

export default AresWarRoom;
