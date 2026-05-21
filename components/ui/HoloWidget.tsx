
import React from 'react';
import { LucideIcon } from 'lucide-react';

interface HoloWidgetProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  color: string;
  align?: 'left' | 'right';
  delay?: number;
  sub?: string;
}

const HoloWidget: React.FC<HoloWidgetProps> = ({ 
  label, 
  value, 
  icon: Icon, 
  color, 
  align = 'left', 
  delay = 0, 
  sub 
}) => {
  return (
    <div 
        className={`flex flex-col gap-1 p-3 rounded-lg bg-black/20 border border-white/5 backdrop-blur-sm min-w-[140px] animate-in fade-in zoom-in duration-700 fill-mode-forwards opacity-0`}
        style={{ animationDelay: `${delay}ms` }}
    >
        <div className={`flex items-center gap-2 text-[9px] font-bold uppercase tracking-widest ${color} ${align === 'right' ? 'flex-row-reverse' : ''}`}>
            <Icon size={12} /> {label}
        </div>
        <div className={`text-xl font-mono text-white font-medium tracking-tight ${align === 'right' ? 'text-right' : ''}`}>{value}</div>
        {sub && <div className={`text-[8px] text-zinc-500 font-mono ${align === 'right' ? 'text-right' : ''}`}>{sub}</div>}
        
        {/* Micro Bar */}
        <div className={`flex items-center gap-1 mt-1.5 ${align === 'right' ? 'justify-end' : ''}`}>
            <div className={`h-0.5 w-full bg-white/5 rounded-full overflow-hidden max-w-[60px]`}>
                <div className={`h-full ${color.replace('text-', 'bg-')} w-[60%] animate-[pulse_3s_infinite]`}></div>
            </div>
        </div>
    </div>
  );
};

export default HoloWidget;
