
import React from 'react';
import { CustomTier } from '../../types';
import { 
  Star, Crown, Zap, Heart, Skull, Diamond, Rocket, Ghost, Atom, Infinity, Biohazard,
  Award, Medal, Trophy, Target, Anchor, Sword, Crosshair, Flag, Shield,
  Flame, Droplets, Cloud, Sun, Moon, Sparkles, Feather, Eye, Fingerprint,
  Cpu, Database, Server, Wifi, Bot, Code2, Terminal, Activity, Hexagon,
  Badge, BadgeCheck, BadgeAlert, Bell, Bookmark, Tag, Link, Lock, Key
} from 'lucide-react';

export const TIER_ICON_MAP: Record<string, React.FC<any>> = {
    'Star': Star, 'Crown': Crown, 'Zap': Zap, 'Heart': Heart, 'Skull': Skull, 'Diamond': Diamond, 'Rocket': Rocket, 'Ghost': Ghost, 'Atom': Atom, 'Infinity': Infinity, 'Biohazard': Biohazard,
    'Award': Award, 'Medal': Medal, 'Trophy': Trophy, 'Target': Target, 'Anchor': Anchor, 'Sword': Sword, 'Crosshair': Crosshair, 'Flag': Flag, 'Shield': Shield,
    'Flame': Flame, 'Droplets': Droplets, 'Cloud': Cloud, 'Sun': Sun, 'Moon': Moon, 'Sparkles': Sparkles, 'Feather': Feather, 'Eye': Eye, 'Fingerprint': Fingerprint,
    'Cpu': Cpu, 'Database': Database, 'Server': Server, 'Wifi': Wifi, 'Bot': Bot, 'Code': Code2, 'Terminal': Terminal, 'Activity': Activity, 'Hexagon': Hexagon,
    'Badge': Badge, 'BadgeCheck': BadgeCheck, 'BadgeAlert': BadgeAlert, 'Bell': Bell, 'Bookmark': Bookmark, 'Tag': Tag, 'Link': Link, 'Lock': Lock, 'Key': Key
};

export const TIER_EFFECTS = [
    'none', 'glow', 'pulse', 'fire', 'sparkle', 'matrix', 'liquid', 'neon_border', 'holographic', 
    'golden', 'prismatic', 'cyber', 'nebula', 'glitch_heavy', 'radioactive', 'inferno', 'quantum', 
    'ice', 'lightning', 'hyper_glitch', 'chromatic', 'glass_shards', 'midnight_oil', 'cosmic_void'
];

interface TierBadgePreviewProps {
    tier: Partial<CustomTier>;
    size?: 'sm' | 'md' | 'lg';
}

const TierBadgePreview: React.FC<TierBadgePreviewProps> = ({ tier, size = 'md' }) => {
    if (!tier.name) return null;

    const Icon = TIER_ICON_MAP[tier.icon || 'Star'] || Star;
    const baseClasses = "inline-flex items-center justify-center font-black uppercase tracking-widest relative overflow-hidden select-none transition-all duration-300";
    
    // Size variants
    const sizeClasses = size === 'sm' ? "text-[8px] px-2 py-0.5 gap-1 rounded" 
                      : size === 'lg' ? "text-xs px-4 py-1.5 gap-2 rounded-lg"
                      : "text-[10px] px-3 py-1 gap-1.5 rounded-md"; // md default

    // Effect Logic (Matches CSS classes in index.html)
    let style: React.CSSProperties = {};
    let className = `${baseClasses} ${sizeClasses} `;
    
    // Default Styling (Fallback)
    if (!tier.effect || tier.effect === 'none') {
        style = { backgroundColor: `${tier.color}20`, color: tier.color, borderColor: `${tier.color}40`, border: '1px solid' };
    } 
    // PRESETS
    else if (tier.effect === 'glow') {
        style = { backgroundColor: `${tier.color}20`, color: tier.color, border: `1px solid ${tier.color}60`, boxShadow: `0 0 15px ${tier.color}60` };
    }
    else if (tier.effect === 'pulse') {
        className += "animate-pulse ";
        style = { backgroundColor: `${tier.color}20`, color: tier.color, border: `1px solid ${tier.color}60` };
    }
    else if (tier.effect === 'neon_border') {
        style = { color: '#fff', border: `2px solid ${tier.color}`, boxShadow: `0 0 10px ${tier.color}, inset 0 0 5px ${tier.color}`, textShadow: `0 0 5px ${tier.color}` };
    }
    else if (tier.effect === 'fire') className += "badge-inferno ";
    else if (tier.effect === 'ice') style = { backgroundColor: 'rgba(6,182,212,0.2)', color: '#a5f3fc', border: '1px solid #22d3ee', boxShadow: '0 0 10px rgba(34,211,238,0.5)' };
    else if (tier.effect === 'lightning') style = { backgroundColor: 'rgba(234,179,8,0.2)', color: '#fef08a', border: '1px solid #facc15', boxShadow: '0 0 10px rgba(250,204,21,0.5)' };
    else if (tier.effect === 'matrix') className += "badge-matrix ";
    else if (tier.effect === 'holographic') className += "badge-holographic ";
    else if (tier.effect === 'golden') style = { background: 'linear-gradient(45deg, #FFD700, #FFFACD, #FFD700)', color: '#5B4800', border: '1px solid #B8860B', fontWeight: 'bold' };
    else if (tier.effect === 'prismatic') style = { background: 'linear-gradient(90deg, rgba(255,0,0,0.2), rgba(0,255,0,0.2), rgba(0,0,255,0.2))', color: 'white', border: '1px solid rgba(255,255,255,0.3)', backdropFilter: 'blur(4px)' };
    else if (tier.effect === 'cyber') style = { backgroundColor: '#000', color: '#0ff', border: '1px solid #0ff', boxShadow: '0 0 5px #0ff', fontFamily: 'monospace' };
    else if (tier.effect === 'nebula') className += "badge-nebula ";
    else if (tier.effect === 'radioactive') className += "badge-radioactive ";
    else if (tier.effect === 'inferno') className += "badge-inferno ";
    else if (tier.effect === 'quantum') className += "badge-quantum ";
    else if (tier.effect === 'liquid') className += "badge-liquid ";
    else if (tier.effect === 'glitch_heavy') className += "bg-red-900 text-red-100 border border-red-500 animate-glitch-skew ";
    else if (tier.effect === 'hyper_glitch') className += "badge-hyper-glitch ";
    else if (tier.effect === 'chromatic') style = { background: 'linear-gradient(45deg, #ff00cc, #333399)', color: 'white', border: '1px solid white' };
    else if (tier.effect === 'glass_shards') style = { background: 'rgba(255,255,255,0.1)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.2)', color: 'white' };
    else if (tier.effect === 'midnight_oil') style = { backgroundColor: '#020617', color: '#38bdf8', border: '1px solid #0c4a6e', boxShadow: 'inset 0 0 10px #0c4a6e' };
    else if (tier.effect === 'cosmic_void') className += "badge-cosmic-void ";
    else if (tier.effect === 'sparkle') {
        className += "animate-shimmer bg-gradient-to-r from-purple-900 via-pink-800 to-purple-900 text-pink-200 border border-pink-500/30 ";
        style = { backgroundSize: '200% 100%' };
    }

    return (
        <div className={className} style={style}>
            <Icon size={size === 'sm' ? 10 : size === 'lg' ? 14 : 12} className="relative z-10 shrink-0"/>
            <span className="relative z-10 whitespace-nowrap">{tier.name}</span>
            {(tier.effect === 'glow' || tier.effect === 'neon_border') && <div className="absolute inset-0 bg-white/10 blur-sm"></div>}
        </div>
    );
};

export default TierBadgePreview;
