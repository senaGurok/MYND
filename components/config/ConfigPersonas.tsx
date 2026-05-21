
import React from 'react';
import { AppConfig, Persona } from '../../types';
import { settingsService } from '../../services/settingsService';
import { audioService } from '../../services/audioService';
import { Check, BrainCircuit, Code2, Heart, Shield, Cpu, Zap, Ghost, Eye, Edit3, Bot, Terminal, Feather, Activity, TrendingUp, BookOpen, Video, BarChart, Languages, Crown, Compass, User } from 'lucide-react';

// Icon Map matching constants
const ICON_MAP: Record<string, React.FC<any>> = {
    BrainCircuit, Code2, Heart, Shield, Cpu, Zap, Ghost, Eye, Edit3, Bot, Terminal,
    Feather, Activity, TrendingUp, BookOpen, Video, BarChart, Languages, Crown, Compass
};

interface ConfigPersonasProps {
    config: AppConfig;
    setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}

const ConfigPersonas: React.FC<ConfigPersonasProps> = ({ config, setConfig }) => {
    const settings = settingsService.getSettings();
    const personas = settings.personas || [];

    const handleSelect = (p: Persona) => {
        setConfig(prev => ({
            ...prev,
            activePersonaId: p.id,
            // Automatically apply persona defaults if available
            temperature: p.configOverrides?.temperature ?? prev.temperature,
            thinkingBudget: p.configOverrides?.thinkingBudget ?? prev.thinkingBudget,
            model: p.configOverrides?.model ?? prev.model,
            safetyFilterLevel: p.configOverrides?.safetyLevel ?? prev.safetyFilterLevel
        }));
        audioService.playSuccess();
    };

    return (
        <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-right-4">
            {/* Header Section */}
            <div className="flex items-center gap-4 mb-2">
                <div className="p-3 bg-orange-500/10 rounded-2xl text-orange-400 border border-orange-500/20">
                    <User size={24}/>
                </div>
                <div>
                    <h3 className="text-xl font-bold text-white">Persona Matriksi</h3>
                    <p className="text-xs text-zinc-500">Yapay zekanın uzmanlık alanını ve kişiliğini seçin.</p>
                </div>
            </div>

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {personas.map((p) => {
                    const isActive = config.activePersonaId === p.id;
                    const Icon = ICON_MAP[p.icon] || BrainCircuit;
                    
                    return (
                        <button 
                            key={p.id}
                            onClick={() => handleSelect(p)}
                            className={`
                                relative group flex flex-col items-start text-left p-6 rounded-3xl border transition-all duration-300 h-full min-h-[220px] overflow-hidden
                                ${isActive 
                                    ? 'bg-[#18181b] border-orange-500/50 shadow-[0_0_30px_-10px_rgba(249,115,22,0.3)] ring-1 ring-orange-500/20 scale-[1.02]' 
                                    : 'bg-[#0c0c0e] border-white/5 hover:border-white/10 hover:bg-[#121214]'
                                }
                            `}
                        >
                            {/* Background Glow */}
                            <div 
                                className={`absolute inset-0 opacity-[0.03] transition-opacity group-hover:opacity-[0.08]`} 
                                style={{ background: p.color || '#fff' }}
                            ></div>

                            {/* Header */}
                            <div className="flex justify-between items-start w-full mb-4 relative z-10">
                                <div 
                                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110 duration-500 border border-white/10`}
                                    style={{ backgroundColor: `${p.color}20`, color: p.color }}
                                >
                                    <Icon size={24} strokeWidth={1.5}/>
                                </div>
                                {isActive && (
                                    <div className="bg-orange-500 rounded-full p-1.5 shadow-lg animate-in zoom-in duration-300">
                                        <Check size={12} className="text-black stroke-[3]"/>
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="relative z-10 flex-1 flex flex-col">
                                <h4 className={`text-sm font-bold mb-1 transition-colors ${isActive ? 'text-white' : 'text-zinc-300 group-hover:text-white'}`}>
                                    {p.name}
                                </h4>
                                <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-3 block">
                                    {p.role}
                                </span>
                                <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-3">
                                    {p.description}
                                </p>
                            </div>

                            {/* Footer Tags */}
                            <div className="mt-4 pt-3 border-t border-white/5 w-full flex gap-2 relative z-10">
                                <span className="text-[9px] font-bold text-zinc-500 bg-black/40 px-2 py-1 rounded border border-white/5 uppercase">
                                    {p.category}
                                </span>
                                {p.configOverrides?.thinkingBudget ? (
                                    <span className="text-[9px] font-bold text-purple-400 bg-purple-900/10 px-2 py-1 rounded border border-purple-500/20 uppercase flex items-center gap-1">
                                        <BrainCircuit size={10}/> Think
                                    </span>
                                ) : null}
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default ConfigPersonas;
