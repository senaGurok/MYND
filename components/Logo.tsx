
import React, { useState, useEffect } from 'react';
import { settingsService } from '../services/settingsService';
import { ThemePreset } from '../types';

interface LogoProps {
  className?: string;
  showText?: boolean;
  godMode?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  theme?: ThemePreset;
  stacked?: boolean; 
}

const Logo: React.FC<LogoProps> = ({ className = "", showText = true, godMode = false, size = 'md', theme, stacked = false }) => {
  const settings = settingsService.getSettings();
  const displayText = settings.uiOverrides.customLogoText || "MYND";
  const [isHovered, setIsHovered] = useState(false);
  const [time, setTime] = useState(new Date());

  // Clock Logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const containerSize = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-20 h-20",
    xl: "w-24 h-24",
    '2xl': "w-32 h-32" 
  };

  // Smart Marker Scaling
  const markerSizes = {
    sm: { hour: 'w-[1.5px] h-[1.5px]', min: 'w-[1px] h-[1px]', sec: 'w-[1px] h-[1px]', border: 'border-white/[0.05]' },
    md: { hour: 'w-[1.5px] h-[1.5px]', min: 'w-[1.5px] h-[1.5px]', sec: 'w-[1px] h-[1px]', border: 'border-white/[0.05]' },
    lg: { hour: 'w-[2px] h-[2px]', min: 'w-[1.5px] h-[1.5px]', sec: 'w-[1px] h-[1px]', border: 'border-white/[0.08]' },
    xl: { hour: 'w-[3px] h-[3px]', min: 'w-[2px] h-[2px]', sec: 'w-[1.5px] h-[1.5px]', border: 'border-white/[0.08]' },
    '2xl': { hour: 'w-[3px] h-[3px]', min: 'w-[2.5px] h-[2.5px]', sec: 'w-[2px] h-[2px]', border: 'border-white/[0.08]' }
  };

  const currentMarkers = markerSizes[size] || markerSizes.md;

  // Accent Colors
  const accentColor = godMode ? "#ef4444" : "#22d3ee"; 
  const strokeColor = godMode ? "#f87171" : "#a5f3fc"; 
  const shadowColor = godMode ? "rgba(239,68,68,0.2)" : "rgba(34,211,238,0.15)";
  
  // Calculate Rotation
  const seconds = time.getSeconds();
  const minutes = time.getMinutes();
  const hours = time.getHours();

  const secDeg = seconds * 6; 
  const minDeg = minutes * 6 + seconds * 0.1; 
  const hrDeg = (hours % 12) * 30 + minutes * 0.5; 

  return (
    <div 
        className={`flex ${stacked ? 'flex-col justify-center' : 'items-center gap-4'} ${className} group select-none items-center relative z-20 pointer-events-auto cursor-default`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
    >
      
      {/* --- ORBITAL CHRONO-CORE --- */}
      <div className={`relative ${containerSize[size]} flex items-center justify-center shrink-0 transition-transform duration-500`}>
        
        {/* REACTOR SHIELD */}
        {size !== 'sm' && (
            <div className={`absolute inset-[-15%] rounded-full border border-dashed border-white/[0.08] animate-reactor-spin z-0 pointer-events-none`}></div>
        )}

        {/* Core Glow */}
        <div 
            className="absolute inset-[10%] rounded-full blur-xl animate-breathing-glow transition-colors duration-1000"
            style={{ backgroundColor: accentColor }}
        ></div>

        <div className="relative w-full h-full z-10">
            
            {/* HOUR ORBIT */}
            <div className={`absolute inset-0 rounded-full border ${currentMarkers.border}`} style={{ boxShadow: `0 0 8px ${shadowColor}` }}></div>
            <div className="absolute inset-0 rounded-full transition-transform duration-700 ease-out" style={{ transform: `rotate(${hrDeg}deg)` }}>
                <div className={`absolute -top-[1px] left-1/2 -translate-x-1/2 ${currentMarkers.hour} rounded-full shadow-[0_0_2px_currentColor]`}
                    style={{ backgroundColor: godMode ? '#ef4444' : '#64748b', color: godMode ? '#ef4444' : '#64748b', opacity: 0.8 }}></div>
            </div>
            
            {/* MINUTE ORBIT */}
            <div className={`absolute inset-[18%] rounded-full border ${currentMarkers.border}`} style={{ boxShadow: `0 0 6px ${shadowColor}` }}></div>
            <div className="absolute inset-[18%] rounded-full transition-transform duration-500 ease-out" style={{ transform: `rotate(${minDeg}deg)` }}>
                <div className={`absolute -top-[1px] left-1/2 -translate-x-1/2 ${currentMarkers.min} rounded-full shadow-[0_0_3px_currentColor]`}
                    style={{ backgroundColor: accentColor, color: accentColor, opacity: 0.9 }}></div>
            </div>

            {/* SECOND ORBIT */}
            <div className="absolute inset-[35%] rounded-full transition-transform duration-300 ease-linear" style={{ transform: `rotate(${secDeg}deg)` }}>
                 <div className={`absolute -top-[0.5px] left-1/2 -translate-x-1/2 ${currentMarkers.sec} rounded-full bg-white/80 shadow-[0_0_2px_white]`}></div>
            </div>

            {/* THE SINGULARITY */}
            <div className={`absolute inset-[40%] flex items-center justify-center transition-transform duration-1000 ease-out ${isHovered ? 'scale-110 rotate-180' : ''}`}>
                {size !== 'sm' && (
                    <svg className="absolute inset-[-60%] w-[220%] h-[220%] animate-spin-slow opacity-60 pointer-events-none" viewBox="0 0 100 100">
                        <path d="M50 35 L50 20" stroke={strokeColor} strokeWidth="0.4" strokeLinecap="round" className="animate-voltage-flicker" />
                        <path d="M50 65 L50 80" stroke={strokeColor} strokeWidth="0.4" strokeLinecap="round" className="animate-voltage-flicker" style={{animationDelay: '0.5s'}}/>
                        <path d="M35 50 L20 50" stroke={strokeColor} strokeWidth="0.4" strokeLinecap="round" className="animate-voltage-flicker" style={{animationDelay: '1s'}}/>
                        <path d="M65 50 L80 50" stroke={strokeColor} strokeWidth="0.4" strokeLinecap="round" className="animate-voltage-flicker" style={{animationDelay: '1.5s'}}/>
                    </svg>
                )}
                <div className="absolute w-full h-[1px] bg-white/80 shadow-[0_0_5px_white]"></div>
                <div className="absolute h-full w-[1px] bg-white/80 shadow-[0_0_5px_white]"></div>
                <div className="absolute w-3/4 h-[1px] bg-white/40 rotate-45"></div>
                <div className="absolute h-3/4 w-[1px] bg-white/40 rotate-45"></div>
                {size !== 'sm' && <div className="absolute w-[1.5px] h-[1.5px] bg-white rounded-full shadow-[0_0_5px_white] animate-pulse"></div>}
            </div>
        </div>
      </div>

      {/* --- KINETIC PLATE (COMPACT) --- */}
      {showText && (
         <div className={`relative z-10 ${stacked ? 'mt-6' : ''} flex flex-col items-center`}>
            {/* SVG TEXT - Electric Effect */}
            <svg viewBox="0 0 400 80" className={`w-full h-auto z-10 relative overflow-visible ${stacked ? 'max-w-[240px] md:max-w-[300px]' : 'max-w-[180px]'}`}>
                <defs>
                    <filter id="logoGlow">
                        <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                        <feMerge>
                            <feMergeNode in="coloredBlur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                
                {/* Text Shadow Layer */}
                <text 
                    x="50%" y="60%" dominantBaseline="middle" textAnchor="middle"
                    className="font-['Orbitron'] font-black tracking-[0.2em]" 
                    fill="transparent"
                    stroke={strokeColor}
                    strokeWidth="1"
                    opacity="0.3"
                    fontSize="48"
                >
                    {displayText}
                </text>

                {/* Main Animated Stroke */}
                <text 
                    x="50%" y="60%" dominantBaseline="middle" textAnchor="middle"
                    className="font-['Orbitron'] font-black tracking-[0.2em] animate-draw-stroke"
                    fill="transparent"
                    stroke={strokeColor}
                    strokeWidth="1.5"
                    fontSize="48"
                    style={{ filter: 'url(#logoGlow)' }}
                >
                    {displayText}
                </text>
            </svg>
         </div>
      )}
    </div>
  );
};

export default Logo;
