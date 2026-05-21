
import React, { useState, useEffect } from 'react';
import { CouncilState, Language } from '../types';
import { settingsService } from '../services/settingsService';
import { getTranslation } from '../services/translationService';
import { Bot, Code2, Zap, BrainCircuit, Cpu, Scroll, Sparkles, Maximize2, Minimize2, Plus, Settings2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface CouncilViewProps {
  councilState: CouncilState;
  onUpdateAgents: (agentIds: string[]) => void;
  selectedIds: string[];
}

// Available agents
const AVAILABLE_AGENTS = [
  { id: 'deepseek', name: 'DeepSeek R1', icon: Cpu, color: 'text-blue-500' },
  { id: 'kimi', name: 'Kimi K2', icon: Scroll, color: 'text-purple-400' },
  { id: 'grok', name: 'Grok 2', icon: Zap, color: 'text-white' },
  { id: 'llama', name: 'Llama 3.3', icon: Bot, color: 'text-blue-300' },
  { id: 'qwen', name: 'Qwen 2.5', icon: Code2, color: 'text-green-400' },
  { id: 'claude', name: 'Claude 3.5', icon: Bot, color: 'text-orange-400' },
  { id: 'gpt5', name: 'GPT-4o', icon: Sparkles, color: 'text-emerald-400' },
  { id: 'gemini_flash', name: 'Gemini Flash', icon: Zap, color: 'text-yellow-400' },
];

const CouncilView: React.FC<CouncilViewProps> = ({ councilState, onUpdateAgents, selectedIds = [] }) => {
  const { themeClasses } = useTheme();
  const settings = settingsService.getSettings();
  const lang: Language = settings.uiOverrides.language || 'en';
  
  const [localExpanded, setLocalExpanded] = useState(false);
  const [isManaging, setIsManaging] = useState(false);

  // Robust check for selectedIds
  const safeSelectedIds = Array.isArray(selectedIds) ? selectedIds : [];

  // Auto-expand supervisor when thinking
  useEffect(() => {
     if (councilState.supervisorThinking || councilState.synthesis.length > 10) {
        setLocalExpanded(true);
     }
  }, [councilState.supervisorThinking, councilState.synthesis]);

  const toggleAgent = (id: string) => {
     if (safeSelectedIds.includes(id)) {
        onUpdateAgents(safeSelectedIds.filter(a => a !== id));
     } else {
        if (safeSelectedIds.length >= 6) return; 
        onUpdateAgents([...safeSelectedIds, id]);
     }
  };

  const getIcon = (id: string) => {
     const agentDef = AVAILABLE_AGENTS.find(a => a.id === id);
     const IconComp = agentDef?.icon || BrainCircuit;
     return <IconComp className={agentDef?.color || 'text-cyan-400'} size={16}/>;
  };

  return (
    <div className="flex flex-col h-full w-full relative overflow-hidden bg-[#020204]">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none"></div>

      {/* --- HEADER --- */}
      <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-white/5 bg-[#020204]/80 backdrop-blur-md sticky top-0 z-30 pt-safe">
         <div className="flex flex-col">
            <h2 className="text-xs font-black tracking-[0.2em] text-cyan-400 uppercase flex items-center gap-2">
               <BrainCircuit size={14}/> {getTranslation('council.title', lang)}
            </h2>
            <div className="flex items-center gap-2 mt-1">
               <span className="text-[9px] font-bold bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-1.5 rounded flex items-center gap-1">
                  <AlertTriangle size={8}/> {getTranslation('council.beta', lang)}
               </span>
            </div>
         </div>
         <button 
            onClick={() => setIsManaging(!isManaging)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-[10px] font-bold uppercase tracking-wider transition-all ${isManaging ? 'bg-cyan-500 text-black border-cyan-400' : 'bg-black/40 border-white/10 text-zinc-400 hover:text-white'}`}
         >
            <Settings2 size={12}/> {safeSelectedIds.length} {getTranslation('council.agents', lang)}
         </button>
      </div>

      {/* --- AGENT MANAGEMENT OVERLAY --- */}
      {isManaging && (
         <div className="bg-[#050505] border-b border-white/10 p-6 animate-in slide-in-from-top-5 z-20 shadow-2xl relative">
            <h3 className="text-xs font-bold text-zinc-300 mb-4 flex items-center gap-2">
               {getTranslation('council.init', lang)} <span className="text-zinc-600 font-mono font-normal">{getTranslation('council.max', lang)}</span>
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
               {AVAILABLE_AGENTS.map(agent => {
                  const isSelected = safeSelectedIds.includes(agent.id);
                  return (
                     <button
                        key={agent.id}
                        onClick={() => toggleAgent(agent.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                           isSelected 
                           ? 'bg-cyan-900/20 border-cyan-500/50 text-white shadow-[0_0_10px_rgba(6,182,212,0.1)]' 
                           : 'bg-zinc-900/30 border-white/5 text-zinc-500 hover:bg-zinc-800'
                        }`}
                     >
                        <agent.icon size={14} className={isSelected ? agent.color : 'text-zinc-600'}/>
                        <span className="text-[10px] font-bold uppercase tracking-wider">{agent.name}</span>
                        {isSelected && <CheckCircle2 size={12} className="ml-auto text-cyan-500"/>}
                     </button>
                  )
               })}
            </div>
         </div>
      )}

      {/* --- CONTENT --- */}
      <div className="flex-1 overflow-y-auto p-4 pb-48 md:pb-40 space-y-4">
         
         {/* Agents Grid */}
         <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 transition-all duration-500 ease-in-out ${localExpanded ? 'opacity-50 blur-[1px] scale-95 pointer-events-none' : 'opacity-100 scale-100'}`}>
            {councilState.agents.map((agent) => (
               <div 
               key={agent.id} 
               className={`relative flex flex-col rounded-2xl border bg-[#0a0a0a]/80 backdrop-blur-md overflow-hidden transition-all duration-300 min-h-[160px] group ${agent.isStreaming ? 'border-cyan-500/50 shadow-[0_0_20px_-5px_rgba(6,182,212,0.15)] ring-1 ring-cyan-500/20' : 'border-white/5 hover:border-white/10'}`}
               >
                  {/* Agent Header */}
                  <div className={`h-10 border-b flex items-center px-4 justify-between transition-colors ${agent.isStreaming ? 'bg-cyan-950/20 border-cyan-500/20' : 'bg-white/[0.02] border-white/5'}`}>
                     <div className="flex items-center gap-2.5">
                        {getIcon(agent.id)}
                        <span className={`font-bold text-[9px] uppercase tracking-widest truncate ${agent.isStreaming ? 'text-cyan-300' : 'text-zinc-300'}`}>{agent.name}</span>
                     </div>
                     <div className="flex items-center gap-2">
                        {agent.isStreaming && <span className="text-[8px] text-cyan-400 font-mono animate-pulse">{getTranslation('council.generating', lang)}</span>}
                        <div className={`w-1.5 h-1.5 rounded-full ${!agent.isStreaming ? 'bg-emerald-500 shadow-[0_0_5px_lime]' : 'bg-blue-500 animate-pulse'}`}></div>
                     </div>
                  </div>
                  
                  {/* Agent Content */}
                  <div className="flex-1 p-4 overflow-y-auto font-mono text-[10px] text-zinc-400 scrollbar-none leading-relaxed max-h-[200px] md:max-h-none">
                     {agent.response ? (
                        <span className="animate-in fade-in duration-500">{agent.response}</span>
                     ) : (
                        <div className="flex items-center gap-1 opacity-20 mt-1">
                           <span className="w-1 h-1 bg-zinc-500 rounded-full animate-bounce"></span>
                           <span className="w-1 h-1 bg-zinc-500 rounded-full animate-bounce delay-75"></span>
                           <span className="w-1 h-1 bg-zinc-500 rounded-full animate-bounce delay-150"></span>
                        </div>
                     )}
                  </div>
                  
                  {/* Active Indicator Line */}
                  {agent.isStreaming && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent animate-pulse"></div>}
               </div>
            ))}

            {/* Empty State */}
            {safeSelectedIds.length === 0 && !isManaging && (
               <div onClick={() => setIsManaging(true)} className="col-span-full flex flex-col items-center justify-center min-h-[200px] md:min-h-[300px] rounded-2xl border border-dashed border-white/10 bg-white/5 hover:bg-white/10 hover:border-cyan-500/30 cursor-pointer transition-all gap-4 group">
                  <div className="p-4 rounded-full bg-black border border-white/10 group-hover:border-cyan-500/50 group-hover:text-cyan-400 transition-colors">
                     <Plus size={24} className="text-zinc-600 group-hover:text-cyan-400"/>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-zinc-500 group-hover:text-cyan-400">{getTranslation('council.init_btn', lang)}</span>
               </div>
            )}
         </div>

         {/* --- SUPERVISOR NODE --- */}
         {safeSelectedIds.length > 0 && (
            <div 
               onClick={() => setLocalExpanded(!localExpanded)}
               className={`w-full relative transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] cursor-pointer group z-10 ${localExpanded ? 'min-h-[400px]' : 'min-h-[240px]'}`}
            >
               <div className={`rounded-2xl border-2 ${councilState.supervisorThinking ? 'border-cyan-500 shadow-[0_0_30px_-5px_rgba(6,182,212,0.3)]' : 'border-zinc-800 group-hover:border-zinc-600'} bg-[#080808] flex flex-col overflow-hidden transition-all h-full`}>
                  
                  {/* Supervisor Header */}
                  <div className="h-12 border-b border-white/10 flex items-center px-5 justify-between bg-gradient-to-r from-cyan-950/20 to-transparent shrink-0">
                     <div className="flex items-center gap-3">
                        <div className="relative">
                           <BrainCircuit size={20} className="text-cyan-400"/>
                           {councilState.supervisorThinking && <div className="absolute inset-0 bg-cyan-400 blur-lg opacity-50 animate-pulse"></div>}
                        </div>
                        <div className="flex flex-col">
                           <span className="font-black text-xs uppercase tracking-[0.15em] text-cyan-100">{getTranslation('council.supervisor', lang)}</span>
                           <span className="text-[8px] text-cyan-600 font-mono tracking-widest">{getTranslation('council.synthesis_active', lang)}</span>
                        </div>
                     </div>
                     <div className="flex items-center gap-4">
                        {councilState.supervisorThinking && (
                           <span className="text-[9px] text-cyan-400 animate-pulse font-mono tracking-widest border border-cyan-500/30 px-2 py-0.5 rounded bg-cyan-950/30 hidden md:inline">
                              {getTranslation('council.synthesizing', lang)}
                           </span>
                        )}
                        {localExpanded ? <Minimize2 size={16} className="text-zinc-500 hover:text-white"/> : <Maximize2 size={16} className="text-zinc-500 hover:text-white"/>}
                     </div>
                  </div>
                  
                  {/* Supervisor Content */}
                  <div className="flex-1 p-4 md:p-8 overflow-y-auto scrollbar-thin scrollbar-thumb-cyan-900/50 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-cyan-950/10 via-transparent to-transparent">
                     <div className="prose prose-invert prose-sm max-w-none prose-p:text-zinc-300 prose-headings:text-cyan-100 prose-strong:text-cyan-400 font-sans leading-relaxed">
                        {councilState.synthesis ? (
                           <div className="animate-in fade-in slide-in-from-bottom-2 duration-700 whitespace-pre-wrap">
                              {councilState.synthesis}
                              {councilState.supervisorThinking && <span className="inline-block w-1.5 h-4 ml-1 bg-cyan-500 animate-pulse align-middle"></span>}
                           </div>
                        ) : (
                           <div className="flex flex-col items-center justify-center h-full opacity-20 text-xs font-mono gap-4 py-10">
                              <Cpu size={48} strokeWidth={1}/>
                              <span className="tracking-widest text-center">{getTranslation('council.awaiting', lang)}</span>
                           </div>
                        )}
                     </div>
                  </div>
               </div>
            </div>
         )}
      </div>
    </div>
  );
};

export default CouncilView;
