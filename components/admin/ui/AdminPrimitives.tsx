import React from 'react';
import { ChevronRight, Loader2 } from 'lucide-react';

// --- WRAPPERS ---

export const AdminLayout: React.FC<{ children: React.ReactNode, title: string, subtitle?: string, icon?: React.ElementType, actions?: React.ReactNode }> = ({ children, title, subtitle, icon: Icon, actions }) => (
  <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4 duration-500">
    <div className="flex justify-between items-center mb-8 border-b border-white/5 pb-6 shrink-0">
      <div>
        <h3 className="text-2xl font-bold tracking-tight text-white flex items-center gap-3 font-['Plus_Jakarta_Sans']">
          {Icon && <div className="p-2 rounded-lg bg-white/5 text-indigo-400"><Icon size={20}/></div>}
          {title}
        </h3>
        {subtitle && <p className="text-xs text-zinc-500 font-medium mt-1 ml-1">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        {actions}
      </div>
    </div>
    <div className="flex-1 overflow-y-auto custom-scrollbar pr-2 pb-10 space-y-6">
      {children}
    </div>
  </div>
);

export const AdminSection: React.FC<{ title: string, children: React.ReactNode, noCard?: boolean }> = ({ title, children, noCard }) => (
  <div className="space-y-4">
    <h4 className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 pl-1 border-l-2 border-indigo-500 pl-3">{title}</h4>
    {noCard ? children : (
      <div className="grid gap-4">
        {children}
      </div>
    )}
  </div>
);

export const AdminCard: React.FC<{ children: React.ReactNode, className?: string, onClick?: () => void }> = ({ children, className = '', onClick }) => (
  <div 
    onClick={onClick}
    className={`bg-[#0c0c0e]/80 border border-white/[0.06] rounded-2xl p-5 hover:border-white/[0.12] transition-all duration-300 shadow-sm ${onClick ? 'cursor-pointer hover:bg-white/[0.02] active:scale-[0.99]' : ''} ${className}`}
  >
    {children}
  </div>
);

// --- CONTROLS ---

export const AdminInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label?: string, subLabel?: string }> = ({ label, subLabel, className, ...props }) => (
  <div className="space-y-1.5 w-full">
    {label && <label className="text-[11px] font-bold text-zinc-400 block">{label}</label>}
    <input 
      className={`w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 outline-none transition-all placeholder:text-zinc-700 font-medium ${className}`}
      {...props}
    />
    {subLabel && <p className="text-[10px] text-zinc-600">{subLabel}</p>}
  </div>
);

export const AdminSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label?: string, options: { label: string, value: string }[] }> = ({ label, options, className, ...props }) => (
  <div className="space-y-1.5 w-full">
    {label && <label className="text-[11px] font-bold text-zinc-400 block">{label}</label>}
    <div className="relative">
      <select 
        className={`w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 outline-none transition-all appearance-none cursor-pointer ${className}`}
        {...props}
      >
        {options.map(opt => <option key={opt.value} value={opt.value} className="bg-[#121214] text-white">{opt.label}</option>)}
      </select>
      <ChevronRight className="absolute right-3 top-3.5 text-zinc-600 rotate-90 pointer-events-none" size={14}/>
    </div>
  </div>
);

export const AdminToggle: React.FC<{ label: string, description?: string, checked: boolean, onChange: (v: boolean) => void, icon?: React.ElementType }> = ({ label, description, checked, onChange, icon: Icon }) => (
  <div 
    onClick={() => onChange(!checked)}
    className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer group ${checked ? 'bg-indigo-500/5 border-indigo-500/30' : 'bg-black/20 border-white/5 hover:border-white/10'}`}
  >
    <div className="flex items-center gap-4">
      {Icon && (
        <div className={`p-2 rounded-lg transition-colors ${checked ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-white/5 text-zinc-500'}`}>
          <Icon size={18} />
        </div>
      )}
      <div>
        <span className={`text-xs font-bold block ${checked ? 'text-white' : 'text-zinc-400'}`}>{label}</span>
        {description && <span className="text-[10px] text-zinc-600 font-medium">{description}</span>}
      </div>
    </div>
    
    <div className={`w-11 h-6 rounded-full relative transition-colors duration-300 ${checked ? 'bg-indigo-500' : 'bg-zinc-800'}`}>
      <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow-md transition-transform duration-300 ${checked ? 'translate-x-5' : 'translate-x-0'}`}></div>
    </div>
  </div>
);

export const AdminButton: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'danger' | 'secondary' | 'ghost', icon?: React.ElementType, isLoading?: boolean }> = ({ children, variant = 'primary', icon: Icon, className, isLoading, ...props }) => {
  const base = "px-4 py-2.5 rounded-xl font-bold text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
  const variants = {
    primary: "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20",
    danger: "bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20",
    secondary: "bg-white/5 hover:bg-white/10 text-white border border-white/10",
    ghost: "bg-transparent hover:bg-white/5 text-zinc-400 hover:text-white"
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {isLoading ? <Loader2 size={14} className="animate-spin"/> : (Icon && <Icon size={14} />)}
      {children}
    </button>
  );
};