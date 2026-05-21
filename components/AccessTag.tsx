
import React from 'react';
import { settingsService } from '../services/settingsService';
import { 
  Crown, Terminal, Star, Atom, Ghost, Shield, Clock, Zap, Feather,
  Award, Medal, Trophy, Target, Anchor, Sword, Crosshair, Flag,
  Flame, Droplets, Cloud, Sun, Moon, Sparkles, Eye, Fingerprint,
  Cpu, Database, Server, Wifi, Bot, Code2, Activity, Hexagon,
  Badge, BadgeCheck, BadgeAlert, Bell, Bookmark, Tag, Link, Lock, Key
} from 'lucide-react';

interface AccessTagProps {
  type?: string; // Changed from AccessTagType to string to support dynamic IDs
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

// Icon Map (Shared with Admin)
const ICON_MAP: Record<string, React.FC<any>> = {
    'Crown': Crown, 'Terminal': Terminal, 'Star': Star, 'Atom': Atom, 'Ghost': Ghost, 'Shield': Shield, 'Clock': Clock, 'Zap': Zap, 'Feather': Feather,
    'Award': Award, 'Medal': Medal, 'Trophy': Trophy, 'Target': Target, 'Anchor': Anchor, 'Sword': Sword, 'Crosshair': Crosshair, 'Flag': Flag,
    'Flame': Flame, 'Droplets': Droplets, 'Cloud': Cloud, 'Sun': Sun, 'Moon': Moon, 'Sparkles': Sparkles, 'Eye': Eye, 'Fingerprint': Fingerprint,
    'Cpu': Cpu, 'Database': Database, 'Server': Server, 'Wifi': Wifi, 'Bot': Bot, 'Code': Code2, 'Activity': Activity, 'Hexagon': Hexagon,
    'Badge': Badge, 'BadgeCheck': BadgeCheck, 'BadgeAlert': BadgeAlert, 'Bell': Bell, 'Bookmark': Bookmark, 'Tag': Tag, 'Link': Link, 'Lock': Lock, 'Key': Key
};

const AccessTag: React.FC<AccessTagProps> = ({ type = 'none', size = 'md', className = '' }) => {
  if (!type || type === 'none') return null;

  const settings = settingsService.getSettings();
  const protocols = settings.accessProtocols || [];
  
  // Find protocol definition
  const protocol = protocols.find(p => p.id === type);

  // If not found, try to fallback or return null
  if (!protocol) {
      // Fallback for Legacy Hardcoded Types (Migration safety)
      if (['supreme','root','celestial'].includes(type)) {
          return <span className="bg-zinc-800 text-zinc-400 px-2 py-0.5 rounded text-[9px] font-bold uppercase">{type}</span>;
      }
      return null;
  }

  const IconComp = ICON_MAP[protocol.icon] || Shield;

  const sizeClasses = size === 'sm' ? "text-[8px] px-1.5 py-0.5 gap-1" 
                    : size === 'lg' ? "text-xs px-3 py-1 gap-2"
                    : "text-[9px] px-2 py-0.5 gap-1.5"; // md

  // --- DYNAMIC STYLE GENERATOR ---
  let style: React.CSSProperties = {
      borderColor: protocol.color,
      color: protocol.color,
      backgroundColor: `${protocol.color}15`, // 10% opacity
  };
  
  let effectClass = "";

  switch (protocol.effect) {
      case 'glow':
          style.boxShadow = `0 0 10px ${protocol.color}60`;
          style.border = `1px solid ${protocol.color}80`;
          break;
      case 'pulse':
          effectClass = "animate-pulse";
          style.border = `1px solid ${protocol.color}`;
          break;
      case 'neon_border':
          style.border = `1px solid ${protocol.color}`;
          style.boxShadow = `0 0 5px ${protocol.color}, inset 0 0 5px ${protocol.color}20`;
          style.textShadow = `0 0 5px ${protocol.color}`;
          style.backgroundColor = 'transparent';
          break;
      case 'golden':
          style.background = 'linear-gradient(45deg, #FFD700, #FFFACD, #FFD700)';
          style.color = '#5B4800';
          style.border = '1px solid #B8860B';
          style.backgroundSize = '200% 200%';
          effectClass = "animate-shimmer";
          break;
      case 'glitch_heavy':
          effectClass = "badge-glitch-heavy"; // Defined in CSS
          style.backgroundColor = '#000';
          style.border = `1px solid ${protocol.color}`;
          break;
      case 'matrix':
          style.color = '#0f0';
          style.border = '1px solid #0f0';
          style.backgroundColor = '#000';
          style.fontFamily = 'monospace';
          effectClass = "badge-matrix";
          break;
      case 'fire':
          effectClass = "badge-inferno";
          break;
      case 'cosmic_void':
          effectClass = "badge-cosmic-void";
          break;
      case 'holographic':
          effectClass = "badge-holographic";
          break;
      case 'liquid':
          effectClass = "badge-liquid";
          break;
      case 'nebula':
          effectClass = "badge-nebula";
          break;
      case 'quantum':
          effectClass = "badge-quantum";
          break;
      case 'cyber':
          style.border = `1px solid ${protocol.color}`;
          style.boxShadow = `0 0 8px ${protocol.color}`;
          effectClass = "badge-cyber";
          break;
      default:
          style.border = `1px solid ${protocol.color}40`;
  }

  return (
      <span 
        className={`inline-flex items-center justify-center font-black uppercase tracking-widest rounded transition-all select-none relative overflow-hidden ${sizeClasses} ${effectClass} ${className}`}
        style={style}
        title={protocol.description}
      >
          <IconComp size={size === 'sm' ? 8 : size === 'lg' ? 14 : 10} className="fill-current opacity-80" />
          <span className="relative z-10">{protocol.name}</span>
          
          {/* Internal Glow for some effects */}
          {(protocol.effect === 'glow' || protocol.effect === 'neon_border') && (
              <div className="absolute inset-0 bg-white/5 blur-sm"></div>
          )}
      </span>
  );
};

export default AccessTag;
