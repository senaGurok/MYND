
import React from 'react';
import Logo from '../Logo';
import HoloWidget from '../ui/HoloWidget';
import SystemDisclaimers from '../ui/SystemDisclaimers';
import { ThemePreset } from '../../types';
import { BrainCircuit, Activity, Zap, Layers } from 'lucide-react';
import { authService } from '../../services/authService';

interface IdleDashboardProps {
  isIdle: boolean;
  config: any;
  themePreset: ThemePreset;
  sysStats: { cpu: number; ram: number; net: number; latency: number };
}

const IdleDashboard: React.FC<IdleDashboardProps> = ({ isIdle, config, themePreset, sysStats }) => {
  const currentUser = authService.getCurrentUser();
  const isTuna = currentUser?.username === 'Tuna';

  // Configurable Logo Text
  const logoText = isTuna ? "TUNA OS" : (config.uiOverrides?.customLogoText || "MYND");

  return (
    // MASTER CONTAINER: Z-10
    <div className={`
        absolute inset-0 z-10 flex flex-col items-center
        transition-all duration-[1000ms] ease-[cubic-bezier(0.19,1,0.22,1)]
        ${isIdle ? 'opacity-100' : 'opacity-0 translate-y-10 scale-95 pointer-events-none'}
    `}>
        
        {/* SECTION 1: TOP LOGO AREA */}
        {/* Push logo down with translate-y and remove bottom padding to bring closer to input */}
        <div className="flex-1 w-full flex flex-col items-center justify-end pb-0 translate-y-12 relative pointer-events-none">
            
            {/* LOGO SYMBOL (Interactive) */}
            <div className="relative z-20 pointer-events-auto transform scale-90 md:scale-100 lg:scale-125 transition-transform duration-500 flex flex-col items-center">
                <Logo size="2xl" showText={false} stacked={true} godMode={config.godMode} theme={themePreset} />
                
                {/* --- ANIMATED ELECTRIC TEXT ENGINE --- */}
                <div className="mt-8 relative z-20">
                    <svg viewBox="0 0 600 120" className="w-full max-w-[320px] md:max-w-[500px] h-auto overflow-visible select-none">
                        <defs>
                            {/* Tuna's Electric Gradient */}
                            <linearGradient id="electricGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#22d3ee" /> {/* Cyan */}
                                <stop offset="50%" stopColor="#3b82f6" /> {/* Blue */}
                                <stop offset="100%" stopColor="#22d3ee" />
                            </linearGradient>
                            
                            {/* Standard Gradient */}
                            <linearGradient id="stdGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                <stop offset="0%" stopColor="#e4e4e7" /> 
                                <stop offset="100%" stopColor="#71717a" /> 
                            </linearGradient>

                            {/* Neon Glow Filter */}
                            <filter id="neonGlow" x="-50%" y="-50%" width="200%" height="200%">
                                <feGaussianBlur stdDeviation="6" result="coloredBlur" />
                                <feMerge>
                                    <feMergeNode in="coloredBlur" />
                                    <feMergeNode in="SourceGraphic" />
                                </feMerge>
                            </filter>
                        </defs>

                        {/* MODE: TUNA (ELECTRIC CHAOS) */}
                        {isTuna ? (
                            <g className="animate-in fade-in zoom-in duration-1000">
                                {/* 1. Glow Layer (Back) */}
                                <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle"
                                    className="font-['Orbitron'] font-black tracking-[0.2em] text-5xl md:text-7xl"
                                    fill="transparent"
                                    stroke="#3b82f6"
                                    strokeWidth="4"
                                    opacity="0.3"
                                    style={{ filter: 'url(#neonGlow)' }}
                                >
                                    {logoText}
                                </text>

                                {/* 2. Drawing Stroke Layer (Animated) */}
                                <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle"
                                    className="font-['Orbitron'] font-black tracking-[0.2em] text-5xl md:text-7xl animate-draw-stroke"
                                    fill="transparent"
                                    stroke="url(#electricGrad)"
                                    strokeWidth="2.5"
                                >
                                    {logoText}
                                </text>

                                {/* 3. Flicker Fill Layer (Top) */}
                                <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle"
                                    className="font-['Orbitron'] font-black tracking-[0.2em] text-5xl md:text-7xl animate-voltage-flicker"
                                    fill="#e0f2fe"
                                    opacity="0.8"
                                    stroke="none"
                                >
                                    {logoText}
                                </text>
                            </g>
                        ) : (
                            /* MODE: STANDARD (ELEGANT) */
                            <g className="animate-in fade-in slide-in-from-bottom-4 duration-1000">
                                {/* Base Stroke */}
                                <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle"
                                    className="font-['Orbitron'] font-black tracking-[0.25em] text-5xl md:text-7xl"
                                    fill="transparent"
                                    stroke="#52525b"
                                    strokeWidth="1"
                                    opacity="0.5"
                                >
                                    {logoText}
                                </text>
                                {/* Animated Stroke */}
                                <text x="50%" y="65%" textAnchor="middle" dominantBaseline="middle"
                                    className="font-['Orbitron'] font-black tracking-[0.25em] text-5xl md:text-7xl animate-draw-stroke"
                                    fill="transparent"
                                    stroke="url(#stdGrad)"
                                    strokeWidth="1.5"
                                    style={{ animationDuration: '4s' }}
                                >
                                    {logoText}
                                </text>
                            </g>
                        )}
                    </svg>
                </div>
                
                {isTuna && (
                    <div className="mt-2 flex items-center gap-2 px-4 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
                        <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse"></span>
                        <span className="text-[10px] font-bold uppercase tracking-widest text-blue-300">Architect Online</span>
                    </div>
                )}
            </div>

            {/* WIDGETS */}
            <div className="absolute inset-0 flex items-center justify-center w-full h-full overflow-visible hidden lg:flex">
                {isTuna ? (
                    <>
                        {/* TUNA SPECIFIC WIDGETS (FUN & COOL) */}
                        <div className="absolute top-1/2 -translate-y-1/2 -left-[360px] translate-y-24">
                            <HoloWidget 
                                label="Dopamine" 
                                value="%1000" 
                                icon={Zap} 
                                color="text-yellow-400" 
                                delay={200} 
                                sub="Hyperfocus" 
                            />
                        </div>
                        <div className="absolute top-1/2 -translate-y-1/2 -right-[360px] translate-y-24">
                            <HoloWidget 
                                label="Entropy" 
                                value="MAXIMUM" 
                                icon={Layers} 
                                color="text-blue-400" 
                                align="right" 
                                delay={400} 
                                sub="Chaos Stable" 
                            />
                        </div>
                    </>
                ) : (
                    <>
                        {/* STANDARD WIDGETS */}
                        <div className="absolute top-1/2 -translate-y-1/2 -left-[320px] translate-y-12">
                            <HoloWidget 
                                label="Neural Load" 
                                value={`${sysStats.cpu}%`} 
                                icon={BrainCircuit} 
                                color="text-cyan-400" 
                                delay={200} 
                                sub="Cortex Active" 
                            />
                        </div>
                        <div className="absolute top-1/2 -translate-y-1/2 -right-[320px] translate-y-12">
                            <HoloWidget 
                                label="Latency" 
                                value={`${sysStats.latency} ms`} 
                                icon={Activity} 
                                color="text-emerald-400" 
                                align="right" 
                                delay={400} 
                                sub="Ping Stable" 
                            />
                        </div>
                    </>
                )}
            </div>
        </div>

        {/* SECTION 2: INPUT SPACER */}
        <div className="shrink-0 h-[140px] w-full pointer-events-none flex items-center justify-center">
             {/* Invisible spacer where InputArea floats */}
        </div>

        {/* SECTION 3: BOTTOM DOCK */}
        <div className="flex-1 w-full flex flex-col justify-end pb-8 md:pb-12 pointer-events-none">
            <div className="pointer-events-auto">
                <SystemDisclaimers mode="idle" />
            </div>
        </div>
    </div>
  );
};

export default IdleDashboard;
