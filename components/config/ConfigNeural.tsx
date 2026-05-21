
import React, { useEffect, useState, useRef } from 'react';
import { AppConfig, VoiceName, Language } from '../../types';
import { getTranslation } from '../../services/translationService';
import { Power, Cpu, AudioWaveform, Mic2, Activity, Sliders, Terminal, ChevronDown, Info, BrainCircuit, Zap, Image, Video, Search, Code2, Users, ShieldCheck, FileText, Cloud, Server, Eye, Box, Check, Globe, PenTool } from 'lucide-react';
import { audioService } from '../../services/audioService';
import { settingsService } from '../../services/settingsService';
import { authService } from '../../services/authService';
import { modelRegistryService } from '../../services/modelRegistryService';
import { EnrichedModelData } from '../../types/models';
import { AdminToggle } from '../admin/ui/AdminPrimitives'; 

interface ConfigNeuralProps {
    config: AppConfig;
    setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
    language: Language;
    canUseGodMode: boolean;
    isSena: boolean;
}

// --- VISUAL SLIDER COMPONENT ---
const NeuralSlider = ({ label, value, onChange, min, max, step, displayValue, color, desc }: any) => (
    <div className="space-y-3 p-5 bg-[#0c0c0e] rounded-2xl border border-white/5 hover:border-white/10 transition-colors group">
        <div className="flex justify-between items-start">
            <div>
                <span className="text-[10px] font-bold uppercase text-zinc-400 group-hover:text-white transition-colors">{label}</span>
                <p className="text-[9px] text-zinc-600 mt-1 max-w-[150px] leading-tight">{desc}</p>
            </div>
            <span className={`text-xs font-mono font-bold text-${color}-400 bg-${color}-900/10 px-2 py-1 rounded border border-${color}-500/20`}>{displayValue}</span>
        </div>
        <div className="relative h-2 w-full">
            <div className="absolute inset-0 bg-zinc-900 rounded-full overflow-hidden">
                <div className={`h-full bg-${color}-500 transition-all duration-300`} style={{ width: `${((value - min) / (max - min)) * 100}%` }}></div>
            </div>
            <input 
                type="range" min={min} max={max} step={step} value={value} 
                onChange={(e) => onChange(parseFloat(e.target.value))} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className={`absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-lg border-2 border-[#0c0c0e] pointer-events-none transition-all duration-300`} style={{ left: `calc(${((value - min) / (max - min)) * 100}% - 8px)` }}></div>
        </div>
    </div>
);

const ConfigNeural: React.FC<ConfigNeuralProps> = ({ config, setConfig, language, canUseGodMode, isSena }) => {
    const settings = settingsService.getSettings();
    const currentUser = authService.getCurrentUser();
    const [availableModels, setAvailableModels] = useState<EnrichedModelData[]>([]);
    const [showSystemPrompt, setShowSystemPrompt] = useState(false);
    
    useEffect(() => {
        const loadModels = async () => {
            const models = await modelRegistryService.getModels();
            setAvailableModels(models);
        };
        loadModels();
    }, []);

    return (
        <div className="flex flex-col gap-12 animate-in fade-in slide-in-from-right-4 duration-500">
            
            {/* 0. COMPUTE BACKBONE (PROVIDER) */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20"><Globe size={24}/></div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{getTranslation('neu.backbone.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('neu.backbone.desc', language)}</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <button
                        onClick={() => { setConfig({...config, activeProvider: 'studio'}); audioService.playClick(); }}
                        className={`p-4 rounded-2xl border text-left transition-all ${config.activeProvider === 'studio' ? 'bg-zinc-800 border-white/20 text-white' : 'bg-[#0c0c0e] border-white/5 text-zinc-500 hover:text-white'}`}
                    >
                        <div className="text-xs font-bold uppercase mb-1">Google AI Studio</div>
                        <div className="text-[9px] opacity-60">Standard API Key Route</div>
                    </button>

                    <button
                        onClick={() => { setConfig({...config, activeProvider: 'vertex'}); audioService.playClick(); }}
                        className={`p-4 rounded-2xl border text-left transition-all ${config.activeProvider === 'vertex' ? 'bg-blue-900/30 border-blue-500 text-blue-100 shadow-[0_0_15px_rgba(59,130,246,0.2)]' : 'bg-[#0c0c0e] border-white/5 text-zinc-500 hover:text-white'}`}
                    >
                        <div className="flex justify-between items-center mb-1">
                            <div className="text-xs font-bold uppercase">Vertex AI Cloud</div>
                            <Cloud size={14}/>
                        </div>
                        <div className="text-[9px] opacity-60">Enterprise Pipeline (GCP)</div>
                    </button>
                </div>
            </section>

            {/* 1. NEURAL CORES GRID (MODEL SELECTION) */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-purple-500/10 rounded-xl text-purple-400 border border-purple-500/20"><BrainCircuit size={24}/></div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{getTranslation('neu.cores.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('neu.cores.desc', language)}</p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {availableModels.map(model => {
                        const isActive = config.model === model.id;
                        return (
                            <button
                                key={model.id}
                                onClick={() => { setConfig({ ...config, model: model.id }); audioService.playClick(); }}
                                className={`
                                    relative p-5 rounded-3xl border text-left transition-all duration-300 flex flex-col justify-between group overflow-hidden min-h-[160px]
                                    ${isActive 
                                        ? 'bg-[#121214] border-purple-500 shadow-[0_0_30px_-10px_rgba(168,85,247,0.3)] ring-1 ring-purple-500/50' 
                                        : 'bg-[#0c0c0e] border-white/5 hover:border-white/10 hover:bg-[#121214]'
                                    }
                                `}
                            >
                                <div className="flex justify-between items-start mb-4 z-10 relative">
                                    <div className={`p-2.5 rounded-xl ${isActive ? 'bg-purple-600 text-white' : 'bg-black text-zinc-600 border border-white/5'}`}>
                                        <Cpu size={20}/>
                                    </div>
                                    {isActive && <div className="bg-purple-500 rounded-full p-1"><Check size={12} className="text-white"/></div>}
                                </div>
                                
                                <div className="z-10 relative">
                                    <h4 className={`text-sm font-bold uppercase mb-1 ${isActive ? 'text-white' : 'text-zinc-400 group-hover:text-zinc-200'}`}>
                                        {model.displayName}
                                    </h4>
                                    <div className="flex gap-2 text-[9px] font-mono text-zinc-500">
                                        <span>{(model.contextWindow/1000).toFixed(0)}k CTX</span>
                                        <span>•</span>
                                        <span className="uppercase">{model.provider}</span>
                                    </div>
                                </div>

                                {/* Capabilities Row */}
                                <div className="flex gap-1 mt-4 z-10 relative flex-wrap">
                                    {model.capabilities.slice(0,3).map(cap => (
                                        <span key={cap} className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-purple-400' : 'bg-zinc-700'}`} title={cap}></span>
                                    ))}
                                </div>

                                {/* Background Glow */}
                                {isActive && <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 to-transparent pointer-events-none"></div>}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* 2. CUSTOM SYSTEM INSTRUCTION (NEW) */}
            <section>
                <button 
                    onClick={() => setShowSystemPrompt(!showSystemPrompt)}
                    className="flex items-center gap-3 mb-6 group w-full text-left"
                >
                    <div className="p-2 bg-pink-500/10 rounded-xl text-pink-400 border border-pink-500/20"><PenTool size={24}/></div>
                    <div className="flex-1">
                        <h3 className="text-xl font-bold text-white">{getTranslation('neu.system.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('neu.system.desc', language)}</p>
                    </div>
                    <ChevronDown size={20} className={`text-zinc-500 transition-transform ${showSystemPrompt ? 'rotate-180' : ''}`}/>
                </button>

                {showSystemPrompt && (
                    <div className="bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 animate-in fade-in slide-in-from-top-2">
                        <textarea 
                            value={config.customSystemInstruction}
                            onChange={(e) => setConfig({ ...config, customSystemInstruction: e.target.value })}
                            placeholder="Enter custom system prompt here... (e.g. 'You are a helpful coding assistant.')"
                            className="w-full h-48 bg-black/40 border border-white/5 rounded-xl p-4 text-xs text-white font-mono focus:border-pink-500 outline-none leading-relaxed resize-none custom-scrollbar"
                        />
                        <div className="flex justify-between items-center mt-3 text-[10px] text-zinc-500">
                            <span>Markdown supported. This overrides the default persona.</span>
                            <button onClick={() => setConfig({ ...config, customSystemInstruction: '' })} className="hover:text-red-400 transition-colors">Clear</button>
                        </div>
                    </div>
                )}
            </section>

            {/* 3. HYPERPARAMETERS */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20"><Sliders size={24}/></div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{getTranslation('neu.hyper.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('neu.hyper.desc', language)}</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <NeuralSlider
                        label="Entropy (Temp)" 
                        value={config.temperature} 
                        onChange={(v: number) => setConfig({...config, temperature: v})} 
                        min={0} max={2} step={0.1} 
                        displayValue={config.temperature.toFixed(1)} 
                        color="emerald"
                        desc="Controls randomness. High = Creative, Low = Precise."
                    />
                    <NeuralSlider
                        label="Token Limit" 
                        value={config.maxOutputTokens} 
                        onChange={(v: number) => setConfig({...config, maxOutputTokens: v})} 
                        min={1024} max={65536} step={1024} 
                        displayValue={`${(config.maxOutputTokens / 1024).toFixed(0)}k`} 
                        color="blue"
                        desc="Max response length."
                    />
                    <NeuralSlider
                        label="Thinking Budget" 
                        value={config.thinkingBudget} 
                        onChange={(v: number) => setConfig({...config, thinkingBudget: v})} 
                        min={0} max={32768} step={1024} 
                        displayValue={`${(config.thinkingBudget / 1024).toFixed(0)}k`} 
                        color="purple"
                        desc="Internal reasoning allocation (Gemini 2.0+)."
                    />
                </div>
            </section>

            {/* 4. CAPABILITY MODULES */}
            <section>
                <div className="flex items-center gap-3 mb-6">
                    <div className="p-2 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20"><Zap size={24}/></div>
                    <div>
                        <h3 className="text-xl font-bold text-white">{getTranslation('neu.modules.title', language)}</h3>
                        <p className="text-xs text-zinc-500">{getTranslation('neu.modules.desc', language)}</p>
                    </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {/* God Mode Toggle */}
                    <div 
                        onClick={() => { if(canUseGodMode) { setConfig({...config, godMode: !config.godMode}); audioService.playClick(); }}}
                        className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 group ${config.godMode ? 'bg-red-900/10 border-red-500/40' : 'bg-[#0f0f11] border-white/5 hover:border-white/10'}`}
                    >
                        <div className={`p-3 rounded-xl transition-colors ${config.godMode ? 'bg-red-600 text-white' : 'bg-white/5 text-zinc-500'}`}>
                            <Power size={20}/>
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-white uppercase">{getTranslation('neu.godmode', language)}</h4>
                            <p className="text-[10px] text-zinc-500">{getTranslation('neu.godmode.desc', language)}</p>
                        </div>
                        <div className={`ml-auto w-10 h-6 rounded-full border relative transition-colors ${config.godMode ? 'bg-red-600 border-red-600' : 'bg-black border-zinc-700'}`}>
                            <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${config.godMode ? 'translate-x-4' : ''}`}></div>
                        </div>
                    </div>

                    {/* Google Search Toggle */}
                    <div 
                        onClick={() => { setConfig({...config, enableGoogleSearch: !config.enableGoogleSearch}); audioService.playClick(); }}
                        className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 group ${config.enableGoogleSearch ? 'bg-blue-900/10 border-blue-500/40' : 'bg-[#0f0f11] border-white/5 hover:border-white/10'}`}
                    >
                        <div className={`p-3 rounded-xl transition-colors ${config.enableGoogleSearch ? 'bg-blue-500 text-white' : 'bg-white/5 text-zinc-500'}`}>
                            <Search size={20}/>
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-white uppercase">{getTranslation('neu.grounding', language)}</h4>
                            <p className="text-[10px] text-zinc-500">{getTranslation('neu.grounding.desc', language)}</p>
                        </div>
                        <div className={`ml-auto w-10 h-6 rounded-full border relative transition-colors ${config.enableGoogleSearch ? 'bg-blue-500 border-blue-500' : 'bg-black border-zinc-700'}`}>
                            <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${config.enableGoogleSearch ? 'translate-x-4' : ''}`}></div>
                        </div>
                    </div>

                    {/* Code Execution Toggle */}
                    <div 
                        onClick={() => { setConfig({...config, allowCodeExecution: !config.allowCodeExecution}); audioService.playClick(); }}
                        className={`p-5 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 group ${config.allowCodeExecution ? 'bg-emerald-900/10 border-emerald-500/40' : 'bg-[#0f0f11] border-white/5 hover:border-white/10'}`}
                    >
                        <div className={`p-3 rounded-xl transition-colors ${config.allowCodeExecution ? 'bg-emerald-500 text-white' : 'bg-white/5 text-zinc-500'}`}>
                            <Terminal size={20}/>
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-white uppercase">{getTranslation('neu.sandbox', language)}</h4>
                            <p className="text-[10px] text-zinc-500">{getTranslation('neu.sandbox.desc', language)}</p>
                        </div>
                        <div className={`ml-auto w-10 h-6 rounded-full border relative transition-colors ${config.allowCodeExecution ? 'bg-emerald-500 border-emerald-500' : 'bg-black border-zinc-700'}`}>
                            <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform ${config.allowCodeExecution ? 'translate-x-4' : ''}`}></div>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default ConfigNeural;
