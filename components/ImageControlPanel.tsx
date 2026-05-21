
import React from 'react';
import { ImageGenerationConfig, IMAGE_MODELS, AspectRatio, ImageResolution } from '../types/image';
import { Settings2, Zap, Image as ImageIcon, Sparkles, ShieldCheck, Ratio, Crown, Rocket, Aperture, Monitor, Box, Check, X, Grid3X3, Smartphone, MonitorPlay, Square } from 'lucide-react';

interface ImageControlPanelProps {
  config: ImageGenerationConfig;
  setConfig: React.Dispatch<React.SetStateAction<ImageGenerationConfig>>;
  isOpen: boolean;
  onClose: () => void;
}

const ImageControlPanel: React.FC<ImageControlPanelProps> = ({ config, setConfig, isOpen, onClose }) => {
  if (!isOpen) return null;

  const activeModelDef = IMAGE_MODELS.find(m => m.id === config.modelId);
  const supportsRes = activeModelDef?.capabilities.resolutions;

  // Helper for glass segments
  const Segment = ({ active, onClick, children, className="" }: any) => (
      <button 
        onClick={onClick}
        className={`
            relative px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all duration-300
            flex items-center gap-2 border
            ${active 
                ? 'bg-white/90 text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.4)] scale-105 z-10' 
                : 'bg-black/20 text-zinc-400 border-white/5 hover:bg-white/10 hover:text-white hover:border-white/20'
            } ${className}
        `}
      >
          {children}
      </button>
  );

  return (
    <div className="w-full px-2 sm:px-0 animate-in slide-in-from-bottom-6 duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] origin-bottom">
        
        {/* Main Glass Dock */}
        <div className="
            w-full bg-[#0c0c0e]/95 backdrop-blur-3xl
            border border-white/10 border-b-0
            rounded-t-[32px] shadow-2xl
            flex flex-col overflow-hidden ring-1 ring-white/5
        ">
            
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/5 bg-gradient-to-r from-white/[0.02] to-transparent">
                <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 ring-1 ring-white/10">
                        <Sparkles size={14} className="text-white fill-white/20"/>
                    </div>
                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-200 drop-shadow-md">
                        Visual Engine <span className="text-indigo-400">Online</span>
                    </span>
                </div>
                <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-zinc-500 hover:text-white transition-colors">
                    <X size={16}/>
                </button>
            </div>

            {/* Content Area */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                
                {/* LEFT: MODEL SELECTION GRID */}
                <div className="space-y-3">
                    <label className="text-[9px] font-bold text-zinc-500 uppercase flex items-center gap-2 px-1">
                        <Rocket size={10} className="text-indigo-400"/> Model Architecture
                    </label>
                    
                    <div className="grid grid-cols-2 gap-3 max-h-[220px] overflow-y-auto custom-scrollbar pr-2">
                        {IMAGE_MODELS.map(model => {
                            const isSelected = config.modelId === model.id;
                            const isPro = model.tier === 'PRO' || model.tier === 'ULTRA';
                            const isVertex = model.provider === 'vertex';

                            return (
                                <button
                                    key={model.id}
                                    onClick={() => setConfig({ ...config, modelId: model.id })}
                                    className={`
                                        relative p-3 rounded-xl border text-left transition-all duration-300 group flex flex-col justify-between min-h-[90px]
                                        ${isSelected 
                                            ? 'bg-indigo-600/10 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]' 
                                            : 'bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/10 text-zinc-400'
                                        }
                                    `}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-indigo-500 text-white' : 'bg-black/40 text-zinc-600'}`}>
                                            {isPro ? <Crown size={12}/> : <Zap size={12}/>}
                                        </div>
                                        {isVertex && <span className="text-[8px] font-black uppercase text-blue-400 bg-blue-900/20 px-1.5 py-0.5 rounded">Vertex</span>}
                                    </div>
                                    <div>
                                        <div className={`text-[10px] font-bold uppercase leading-tight mb-0.5 ${isSelected ? 'text-indigo-200' : 'text-zinc-300'}`}>
                                            {model.name.replace(' (Vertex)', '').replace('Gemini', 'Mynd')}
                                        </div>
                                        <div className="text-[8px] opacity-60 font-mono">
                                            {model.tier} TIER
                                        </div>
                                    </div>
                                    {isSelected && <div className="absolute inset-0 border-2 border-indigo-500 rounded-xl pointer-events-none animate-pulse-slow opacity-50"></div>}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* RIGHT: CONFIGURATION */}
                <div className="flex flex-col gap-6">
                    
                    {/* Aspect Ratio */}
                    <div className="space-y-3">
                        <label className="text-[9px] font-bold text-zinc-500 uppercase flex items-center gap-2 px-1">
                            <Ratio size={10} className="text-pink-400"/> Aspect Ratio
                        </label>
                        <div className="grid grid-cols-4 gap-2">
                            {[
                                { r: '1:1', i: Square, l: 'Square' },
                                { r: '16:9', i: MonitorPlay, l: 'Wide' },
                                { r: '9:16', i: Smartphone, l: 'Mobile' },
                                { r: '4:3', i: Grid3X3, l: 'Classic' }
                            ].map((item) => (
                                <button 
                                    key={item.r} 
                                    onClick={() => setConfig({ ...config, aspectRatio: item.r as AspectRatio })}
                                    className={`
                                        flex flex-col items-center justify-center gap-1.5 py-3 rounded-xl border transition-all
                                        ${config.aspectRatio === item.r 
                                            ? 'bg-pink-600 text-white border-pink-500 shadow-lg' 
                                            : 'bg-white/5 border-white/5 text-zinc-500 hover:text-zinc-300 hover:bg-white/10'
                                        }
                                    `}
                                >
                                    <item.i size={14}/>
                                    <span className="text-[8px] font-bold">{item.r}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Enhancements */}
                    <div className="space-y-3">
                        <label className="text-[9px] font-bold text-zinc-500 uppercase flex items-center gap-2 px-1">
                            <Settings2 size={10} className="text-emerald-400"/> Enhancements
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                            <button 
                                onClick={() => setConfig({...config, enhancePrompt: !config.enhancePrompt})}
                                className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${config.enhancePrompt ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400' : 'bg-white/5 border-white/5 text-zinc-500 hover:text-zinc-300'}`}
                            >
                                <div className={`p-1.5 rounded-full ${config.enhancePrompt ? 'bg-emerald-500 text-black' : 'bg-black/40'}`}>
                                    <Sparkles size={12}/>
                                </div>
                                <div className="text-left">
                                    <div className="text-[9px] font-bold uppercase">Prompt Magic</div>
                                    <div className="text-[8px] opacity-60">Auto-Detailing</div>
                                </div>
                            </button>

                            <button 
                                onClick={() => setConfig({...config, safetyFilter: config.safetyFilter === 'block_few' ? 'block_some' : 'block_few'})}
                                className={`p-3 rounded-xl border flex items-center gap-3 transition-all ${config.safetyFilter === 'block_few' ? 'bg-red-500/10 border-red-500/50 text-red-400' : 'bg-white/5 border-white/5 text-zinc-500 hover:text-zinc-300'}`}
                            >
                                <div className={`p-1.5 rounded-full ${config.safetyFilter === 'block_few' ? 'bg-red-500 text-white' : 'bg-black/40'}`}>
                                    <ShieldCheck size={12}/>
                                </div>
                                <div className="text-left">
                                    <div className="text-[9px] font-bold uppercase">Safety Level</div>
                                    <div className="text-[8px] opacity-60">{config.safetyFilter === 'block_few' ? 'Permissive' : 'Standard'}</div>
                                </div>
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    </div>
  );
};

export default ImageControlPanel;
