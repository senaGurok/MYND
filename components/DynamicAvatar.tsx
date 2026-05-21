
import React, { useMemo } from 'react';
import { Zap } from 'lucide-react';

interface DynamicAvatarProps {
  username: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  className?: string;
  isGlowing?: boolean;
}

const DynamicAvatar: React.FC<DynamicAvatarProps> = ({ username, size = 'md', className = '', isGlowing = false }) => {
  const seed = username || 'Unknown';
  const isSena = seed.toLowerCase().includes('sena');
  const isTuna = seed.toLowerCase().includes('tuna');
  const initial = seed.charAt(0).toUpperCase();

  // --- PROCEDURAL GENERATION ENGINE ---
  const { colorStart, colorEnd, patternType, rotation } = useMemo(() => {
    if (isSena) {
        return { colorStart: '#ec4899', colorEnd: '#be185d', patternType: 'heart', rotation: 0 };
    }
    if (isTuna) {
        // TUNA: Electric Blue & Dark Blue with Circuit Pattern
        return { colorStart: '#3b82f6', colorEnd: '#172554', patternType: 'electric', rotation: 45 };
    }

    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    const palettes = [
        ['#3b82f6', '#1d4ed8'], // Blue
        ['#10b981', '#047857'], // Emerald
        ['#8b5cf6', '#6d28d9'], // Violet
        ['#f59e0b', '#b45309'], // Amber
        ['#ef4444', '#b91c1c'], // Red
        ['#06b6d4', '#0e7490'], // Cyan
    ];
    
    const paletteIndex = Math.abs(hash) % palettes.length;
    const [c1, c2] = palettes[paletteIndex];
    
    const patterns = ['circuit', 'grid', 'dots', 'rings', 'hex'];
    const pIndex = Math.abs(hash >> 2) % patterns.length;
    
    return {
        colorStart: c1,
        colorEnd: c2,
        patternType: patterns[pIndex],
        rotation: Math.abs(hash % 360)
    };
  }, [seed, isSena, isTuna]);

  // Size Mapping (Pixels)
  const pxSize = {
      sm: 24, md: 40, lg: 64, xl: 96, '2xl': 128, '3xl': 160
  }[size];

  // Font size calculation (approx 45% of container)
  const fontSize = Math.floor(pxSize * 0.45);

  return (
    <div 
        className={`relative rounded-full overflow-hidden shrink-0 ${className}`}
        style={{ 
            width: pxSize, 
            height: pxSize,
            boxShadow: isGlowing ? `0 0 ${pxSize/3}px ${colorStart}60` : undefined,
            border: `1px solid ${colorStart}40`
        }}
    >
        {/* BACKGROUND LAYER (SVG PATTERN) */}
        <svg width="100%" height="100%" viewBox="0 0 100 100" className="absolute inset-0 z-0">
            <defs>
                <linearGradient id={`grad-${seed}`} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor={colorStart} />
                    <stop offset="100%" stopColor={colorEnd} />
                </linearGradient>
                
                <pattern id={`pat-grid-${seed}`} width="20" height="20" patternUnits="userSpaceOnUse" patternTransform={`rotate(${rotation})`}>
                    <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
                </pattern>
                
                <pattern id={`pat-dots-${seed}`} width="20" height="20" patternUnits="userSpaceOnUse">
                    <circle cx="10" cy="10" r="1.5" fill="rgba(255,255,255,0.15)"/>
                </pattern>

                {/* TUNA SPECIAL FILTERS */}
                {isTuna && (
                    <filter id="neonTextGlow" x="-50%" y="-50%" width="200%" height="200%">
                        <feGaussianBlur stdDeviation="1.5" result="blur"/>
                        <feFlood floodColor="#3b82f6" result="color"/>
                        <feComposite in="color" in2="blur" operator="in" result="coloredBlur"/>
                        <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                        </feMerge>
                    </filter>
                )}
            </defs>

            <rect width="100" height="100" fill={`url(#grad-${seed})`} />
            
            {patternType === 'grid' && <rect width="100" height="100" fill={`url(#pat-grid-${seed})`} />}
            {patternType === 'dots' && <rect width="100" height="100" fill={`url(#pat-dots-${seed})`} />}
            
            {patternType === 'circuit' && (
                <g stroke="rgba(255,255,255,0.15)" strokeWidth="2" fill="none" transform={`rotate(${rotation} 50 50)`}>
                    <circle cx="50" cy="50" r="30" />
                    <line x1="50" y1="20" x2="50" y2="0" />
                    <line x1="50" y1="80" x2="50" y2="100" />
                    <line x1="20" y1="50" x2="0" y2="50" />
                    <line x1="80" y1="50" x2="100" y2="50" />
                </g>
            )}

            {patternType === 'rings' && (
                <g fill="none" stroke="rgba(255,255,255,0.1)">
                    <circle cx="50" cy="50" r="25" strokeWidth="3" />
                    <circle cx="50" cy="50" r="38" strokeWidth="1" strokeDasharray="4 2" />
                </g>
            )}

            {patternType === 'hex' && (
                <path d="M50 15 L80 30 L80 70 L50 85 L20 70 L20 30 Z" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
            )}

            {patternType === 'electric' && (
                <g stroke="rgba(59, 130, 246, 0.3)" strokeWidth="1" fill="none">
                    <path d="M0,50 Q25,25 50,50 T100,50" className="animate-voltage-flicker" />
                    <circle cx="50" cy="50" r="35" strokeWidth="2" strokeDasharray="10 5" className="animate-spin-slow" />
                </g>
            )}
        </svg>

        {/* CONTENT LAYER (CSS CENTERED) */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            {isSena ? (
                <svg width={fontSize * 1.5} height={fontSize * 1.5} viewBox="0 0 24 24" fill="white" fillOpacity="0.9" className="drop-shadow-md">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
            ) : isTuna ? (
                // TUNA: Typography Avatar Enhanced (Centered)
                <svg width="100%" height="100%" viewBox="0 0 100 100">
                    <defs>
                        <linearGradient id="textGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="100%" stopColor="#bfdbfe" />
                        </linearGradient>
                    </defs>
                    <text 
                        x="50" 
                        y="50" 
                        textAnchor="middle" 
                        dominantBaseline="central" // Critical for vertical centering
                        fill="url(#textGrad)"
                        fontFamily="'Orbitron', sans-serif"
                        fontWeight="900"
                        fontSize="26"
                        letterSpacing="1"
                        filter="url(#neonTextGlow)"
                    >
                        TUNA
                    </text>
                </svg>
            ) : (
                <span 
                    style={{ 
                        fontSize: `${fontSize}px`, 
                        lineHeight: 1,
                        textShadow: '0 2px 4px rgba(0,0,0,0.3)'
                    }} 
                    className="font-sans font-black text-white select-none"
                >
                    {initial}
                </span>
            )}
        </div>
    </div>
  );
};

export default DynamicAvatar;
