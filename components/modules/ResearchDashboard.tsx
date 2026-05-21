import React, { useState, useEffect, useRef } from 'react';
import { ResearchState, WebSnapshot } from '../../types';
import { Network, Globe, Loader2, Activity, Target, Database, BrainCircuit, BarChart3, List, Terminal, Layers, ChevronDown, Clock, Box, ExternalLink, X, ShieldCheck, Search, Maximize2, Minimize2, Square } from 'lucide-react';
import SourceCard from './SourceCard';

interface ResearchDashboardProps {
    state: ResearchState;
    onStop?: () => void;
}

const ResearchDashboard: React.FC<ResearchDashboardProps> = ({ state, onStop }) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const logRef = useRef<HTMLDivElement>(null);
    
    // View State
    const [isFullScreen, setIsFullScreen] = useState(state.isActive); // Default to full screen if active
    const [isMinimized, setIsMinimized] = useState(false);
    
    const [elapsed, setElapsed] = useState(0);
    const [activeTab, setActiveTab] = useState<'insights' | 'entities'>('insights');
    
    // INSPECTOR STATE
    const [selectedSnapshot, setSelectedSnapshot] = useState<WebSnapshot | null>(null);

    // Live Timer
    useEffect(() => {
        if (!state.isActive) return;
        const start = Date.now();
        const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
        return () => clearInterval(timer);
    }, [state.isActive]);

    // Auto-minimize on Complete
    useEffect(() => {
        if (!state.isActive && state.currentPhase === 'COMPLETE') {
            const t = setTimeout(() => {
                setIsFullScreen(false);
                setIsMinimized(true);
            }, 2000); 
            return () => clearTimeout(t);
        }
    }, [state.isActive, state.currentPhase]);

    // Auto-scroll logic for Live Feed
    useEffect(() => {
        const el = scrollRef.current;
        if (el && state.isActive) {
            el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
        }
    }, [state.snapshots.length, state.isActive]);

    // Auto-scroll for Logs
    useEffect(() => {
        const el = logRef.current;
        if (el) {
            el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
        }
    }, [state.thoughts.length]);

    const verifiedCount = state.snapshots.filter(s => s.status === 'verified').length;
    const progress = Math.min(100, Math.max(5, state.progress));

    // Filter Data
    const insights = state.insights.filter(i => i.category === 'stat' || i.category === 'fact');
    const entities = state.insights.filter(i => i.category === 'entity');

    const formatTime = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const getStatusColor = () => {
        if (state.currentPhase === 'ABORTED') return 'text-red-500';
        if (state.currentPhase === 'COMPLETE') return 'text-emerald-500';
        return 'text-blue-400';
    };

    const getSnapshotInsights = (id: string) => {
        return state.insights.filter(i => i.sourceId === id);
    };

    // --- RENDER HELPERS ---
    
    // Dynamic Classes based on Mode
    const containerClasses = isFullScreen 
        ? "fixed inset-0 z-[150] bg-[#050505]/95 backdrop-blur-xl flex flex-col animate-in fade-in zoom-in duration-300"
        : `w-full bg-[#050505]/90 backdrop-blur-3xl border border-white/[0.08] rounded-[32px] overflow-hidden shadow-2xl transition-all duration-500 ${state.isActive ? 'hover:border-blue-500/20' : 'border-emerald-500/10'}`;

    const contentGridClasses = isFullScreen
        ? "flex-1 p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-y-auto"
        : "p-6 grid grid-cols-1 lg:grid-cols-12 gap-6";

    const headerClasses = isFullScreen
        ? "h-20 flex items-center justify-between px-8 border-b border-white/10 bg-black/40 shrink-0"
        : "h-16 flex items-center justify-between px-6 border-b border-white/5 bg-gradient-to-r from-blue-900/10 via-transparent to-transparent cursor-pointer";

    // Minimize logic
    if (isMinimized && !isFullScreen) {
        return (
            <div 
                onClick={() => setIsMinimized(false)}
                className="w-full h-16 bg-[#0c0c0e] border border-white/10 rounded-2xl flex items-center justify-between px-6 cursor-pointer hover:bg-white/5 transition-colors group"
            >
                <div className="flex items-center gap-3">
                    <Globe size={16} className={state.isActive ? "text-blue-400 animate-pulse" : "text-emerald-500"}/>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 group-hover:text-white">
                        DEEP RESEARCH <span className="text-zinc-600">MINIMIZED</span>
                    </span>
                </div>
                <ChevronDown size={16} className="text-zinc-500"/>
            </div>
        )
    }

    return (
        <div className={containerClasses}>
            
            {/* SOURCE INSPECTOR MODAL (Z-Index boost) */}
            {selectedSnapshot && (
                <div className="absolute inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
                    <div className="relative w-full max-w-lg bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90%] animate-in zoom-in duration-300">
                        {/* Modal Header */}
                        <div className="p-4 border-b border-white/10 flex justify-between items-start bg-white/[0.02]">
                            <div className="flex gap-3">
                                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
                                    <Globe size={20}/>
                                </div>
                                <div>
                                    <h4 className="text-xs font-bold text-white leading-tight max-w-[250px] line-clamp-2">{selectedSnapshot.title}</h4>
                                    <a href={selectedSnapshot.url} target="_blank" rel="noreferrer" className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-1 mt-1">
                                        {new URL(selectedSnapshot.url).hostname} <ExternalLink size={10}/>
                                    </a>
                                </div>
                            </div>
                            <button onClick={() => setSelectedSnapshot(null)} className="p-1 hover:bg-white/10 rounded-full text-zinc-500 hover:text-white"><X size={16}/></button>
                        </div>
                        
                        {/* Modal Content */}
                        <div className="p-5 overflow-y-auto custom-scrollbar space-y-5">
                            <div className="grid grid-cols-2 gap-3">
                                <div className="p-3 rounded-xl bg-emerald-900/10 border border-emerald-500/20 flex flex-col gap-1">
                                    <span className="text-[9px] font-bold uppercase text-emerald-500 flex items-center gap-1"><ShieldCheck size={10}/> Relevance</span>
                                    <span className="text-xl font-mono font-bold text-white">{selectedSnapshot.relevanceScore}%</span>
                                </div>
                                <div className="p-3 rounded-xl bg-purple-900/10 border border-purple-500/20 flex flex-col gap-1">
                                    <span className="text-[9px] font-bold uppercase text-purple-500 flex items-center gap-1"><Database size={10}/> Extracted Data</span>
                                    <span className="text-xl font-mono font-bold text-white">{getSnapshotInsights(selectedSnapshot.id).length}</span>
                                </div>
                            </div>
                            <div>
                                <h5 className="text-[10px] font-bold uppercase text-zinc-500 mb-3 flex items-center gap-2">
                                    <Search size={12}/> Extracted Findings
                                </h5>
                                <div className="space-y-2">
                                    {getSnapshotInsights(selectedSnapshot.id).length > 0 ? (
                                        getSnapshotInsights(selectedSnapshot.id).map(insight => (
                                            <div key={insight.id} className="p-3 rounded-lg bg-white/[0.03] border border-white/5 text-[11px] text-zinc-300">
                                                <span className="inline-block px-1.5 py-0.5 rounded bg-white/10 text-white text-[9px] font-bold mr-2 mb-1">{insight.category.toUpperCase()}</span>
                                                {insight.content}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="text-center py-6 text-zinc-700 text-[10px] italic border border-dashed border-white/10 rounded-xl">
                                            No structured data extracted from this node.
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* HEADER */}
            <div 
                className={headerClasses}
                onClick={() => !isFullScreen && setIsMinimized(true)}
            >
                <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-xl border ${state.isActive ? 'bg-blue-500/10 border-blue-500/20 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.3)] animate-pulse' : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'}`}>
                        <Globe size={isFullScreen ? 24 : 18} />
                    </div>
                    <div className="flex flex-col">
                        <span className={`font-black uppercase tracking-[0.2em] text-white ${isFullScreen ? 'text-lg' : 'text-[10px]'}`}>
                            DEEP RESEARCH <span className="text-zinc-600 font-mono">v3.0</span>
                        </span>
                        <span className={`font-bold uppercase tracking-wider flex items-center gap-2 ${getStatusColor()} ${isFullScreen ? 'text-xs' : 'text-[9px]'}`}>
                            {state.currentPhase === 'COMPLETE' ? 'MISSION ACCOMPLISHED' : state.currentPhase}
                            {state.isActive && <Loader2 size={isFullScreen ? 12 : 8} className="animate-spin"/>}
                        </span>
                    </div>
                </div>
                
                <div className="flex items-center gap-4">
                    {/* Timer */}
                    <div className={`flex items-center gap-2 px-3 py-1 rounded-full border border-white/5 font-mono ${state.isActive ? 'bg-black/40 text-zinc-400' : 'bg-emerald-500/10 text-emerald-400'} ${isFullScreen ? 'text-xs px-4 py-1.5' : 'text-[10px]'}`}>
                        <Clock size={isFullScreen ? 12 : 10} className={state.isActive ? 'text-blue-500' : 'text-emerald-500'}/>
                        {formatTime(elapsed)}
                    </div>

                    {/* Progress Circle */}
                    <div className={`relative ${isFullScreen ? 'w-12 h-12' : 'w-10 h-10'}`}>
                        <svg className="w-full h-full -rotate-90">
                            <circle cx="50%" cy="50%" r="40%" stroke="rgba(255,255,255,0.1)" strokeWidth="3" fill="transparent"/>
                            <circle cx="50%" cy="50%" r="40%" stroke={state.isActive ? '#3b82f6' : '#10b981'} strokeWidth="3" fill="transparent" strokeDasharray="251.2" strokeDashoffset={251.2 - (251.2 * progress / 100)} className="transition-all duration-500 ease-out"/>
                        </svg>
                        <span className={`absolute inset-0 flex items-center justify-center font-bold text-white ${isFullScreen ? 'text-[10px]' : 'text-[8px]'}`}>{progress.toFixed(0)}%</span>
                    </div>

                    {/* CONTROLS */}
                    <div className="flex items-center gap-2 border-l border-white/10 pl-4 ml-2">
                        {state.isActive && onStop && (
                            <button 
                                onClick={(e) => { e.stopPropagation(); onStop(); }}
                                className={`flex items-center gap-2 rounded-lg font-bold uppercase tracking-wider transition-all hover:scale-105 active:scale-95 ${isFullScreen ? 'px-4 py-2 bg-red-600/20 text-red-400 border border-red-500/50 hover:bg-red-600 hover:text-white' : 'p-2 bg-red-900/20 text-red-400'}`}
                            >
                                <Square size={isFullScreen ? 14 : 12} fill="currentColor"/>
                                {isFullScreen && <span className="text-[10px]">ABORT</span>}
                            </button>
                        )}

                        <button 
                            onClick={(e) => { e.stopPropagation(); setIsFullScreen(!isFullScreen); }}
                            className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                            title={isFullScreen ? "Minimize" : "Maximize"}
                        >
                            {isFullScreen ? <Minimize2 size={16}/> : <Maximize2 size={14}/>}
                        </button>
                        
                        {isFullScreen && (
                            <button 
                                onClick={() => { setIsFullScreen(false); setIsMinimized(true); }}
                                className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"
                            >
                                <X size={16}/>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* CONTENT GRID */}
            <div className={contentGridClasses}>
                
                {/* LEFT COLUMN (Control & Logs) */}
                <div className="lg:col-span-4 flex flex-col gap-4 h-full min-h-0">
                    {/* Stats Row */}
                    <div className="grid grid-cols-2 gap-3 shrink-0">
                        <div className="bg-[#0c0c0e] border border-white/10 rounded-2xl p-4 flex flex-col gap-1 relative overflow-hidden group">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Sources Scanned</span>
                            <span className="text-2xl font-black text-white font-mono group-hover:text-blue-400 transition-colors">{verifiedCount}</span>
                            <div className="absolute right-3 top-3 text-zinc-800 group-hover:text-blue-900/40 transition-colors"><Network size={24}/></div>
                        </div>
                        <div className="bg-[#0c0c0e] border border-white/10 rounded-2xl p-4 flex flex-col gap-1 relative overflow-hidden group">
                            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Data Points</span>
                            <span className="text-2xl font-black text-white font-mono group-hover:text-purple-400 transition-colors">{state.insights.length}</span>
                            <div className="absolute right-3 top-3 text-zinc-800 group-hover:text-purple-900/40 transition-colors"><List size={24}/></div>
                        </div>
                    </div>

                    {/* Neural Processor (Current Action) */}
                    <div className="bg-gradient-to-b from-blue-900/10 to-[#0c0c0e] border border-blue-500/20 rounded-2xl p-5 relative overflow-hidden shrink-0">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-[9px] font-bold uppercase text-blue-400 flex items-center gap-1.5"><Activity size={10}/> Neural Processor</span>
                            {state.isActive && <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-ping"></span>}
                        </div>
                        {state.activeQuery ? (
                            <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                                <p className="text-[10px] text-zinc-500 font-mono mb-1">SCANNING VECTOR:</p>
                                <p className={`font-medium text-white leading-snug ${isFullScreen ? 'text-lg' : 'text-sm'}`}>"{state.activeQuery}"</p>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-16 text-zinc-600 gap-2">
                                <BrainCircuit size={24} className="opacity-50"/>
                                <span className="text-[10px] uppercase font-bold tracking-wider">
                                    {state.currentPhase === 'COMPLETE' ? 'SYSTEM IDLE' : 'STANDBY'}
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Execution Log */}
                    <div className="bg-black/40 border border-white/5 rounded-2xl p-4 flex-1 flex flex-col font-mono text-[10px] min-h-[200px] overflow-hidden">
                        <div className="flex items-center gap-2 mb-3 pb-2 border-b border-white/5 text-zinc-500 shrink-0">
                            <Terminal size={10}/>
                            <span className="font-bold uppercase tracking-wider">System Kernel Log</span>
                        </div>
                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2" ref={logRef}>
                            {state.thoughts.length === 0 ? <span className="text-zinc-700 italic">Initializing...</span> : 
                                state.thoughts.slice().reverse().map((thought) => (
                                    <div key={thought.id} className="flex gap-2 animate-in fade-in slide-in-from-left-2">
                                        <span className={`shrink-0 font-bold uppercase ${thought.phase === 'strategy' ? 'text-purple-400' : 'text-blue-400'}`}>[{thought.phase.slice(0,3)}]</span>
                                        <span className="text-zinc-300 opacity-90">{thought.text}</span>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                </div>

                {/* RIGHT COLUMN (Data & Visuals) */}
                <div className="lg:col-span-8 flex flex-col gap-6 h-full min-h-0">
                    
                    {/* Source Reel */}
                    <div className="bg-[#0c0c0e] border border-white/10 rounded-2xl p-1 overflow-hidden flex flex-col shadow-inner relative shrink-0">
                        <div className="px-5 py-4 flex justify-between items-center border-b border-white/5 bg-white/[0.01]">
                            <span className="text-[10px] font-bold uppercase text-zinc-400 tracking-wider flex items-center gap-2"><Database size={12}/> Global Knowledge Graph</span>
                            <span className="text-[9px] font-mono text-zinc-600 flex items-center gap-1"><span className={`w-1.5 h-1.5 rounded-full ${state.isActive ? 'bg-emerald-500 animate-pulse' : 'bg-zinc-600'}`}></span> LIVE FEED</span>
                        </div>
                        <div className="p-4 overflow-x-auto custom-scrollbar flex items-center gap-4 snap-x min-h-[160px]" ref={scrollRef}>
                            {state.snapshots.length === 0 ? (
                                <div className="w-full flex flex-col items-center justify-center text-zinc-700 gap-3 opacity-60 py-10">
                                    <div className="p-4 rounded-full bg-white/5 border border-white/5 animate-pulse"><Target size={24}/></div>
                                    <span className="text-[10px] font-mono uppercase tracking-widest">Initializing Scanners...</span>
                                </div>
                            ) : (
                                state.snapshots.map(snap => (
                                    <div key={snap.id} className="snap-start">
                                        <SourceCard 
                                            snapshot={snap} 
                                            isActive={false} // Hover effect handles interaction
                                            onClick={() => setSelectedSnapshot(snap)}
                                        />
                                    </div>
                                ))
                            )}
                        </div>
                    </div>

                    {/* Tabbed Insights Panel */}
                    <div className="flex-1 bg-[#0c0c0e] border border-white/10 rounded-2xl overflow-hidden flex flex-col min-h-0">
                        <div className="flex border-b border-white/5 shrink-0">
                            <button 
                                onClick={() => setActiveTab('insights')} 
                                className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-wider transition-colors ${activeTab === 'insights' ? 'bg-white/5 text-blue-400 border-b-2 border-blue-500' : 'text-zinc-600 hover:text-zinc-400'}`}
                            >
                                Key Insights ({insights.length})
                            </button>
                            <button 
                                onClick={() => setActiveTab('entities')} 
                                className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-wider transition-colors ${activeTab === 'entities' ? 'bg-white/5 text-purple-400 border-b-2 border-purple-500' : 'text-zinc-600 hover:text-zinc-400'}`}
                            >
                                Entities & Terms ({entities.length})
                            </button>
                        </div>

                        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                            {activeTab === 'insights' && (
                                <div className={`grid gap-3 ${isFullScreen ? 'grid-cols-2 xl:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'}`}>
                                    {insights.length === 0 ? <div className="col-span-full text-center py-20 text-zinc-700 text-[10px] font-mono uppercase">Awaiting Data Analysis...</div> : 
                                        insights.map((insight) => (
                                            <div key={insight.id} className="bg-white/[0.03] border border-white/5 rounded-xl p-4 flex gap-3 hover:bg-white/[0.05] hover:border-white/10 transition-all animate-in fade-in slide-in-from-bottom-2 group cursor-default">
                                                <div className={`shrink-0 mt-0.5 p-1.5 rounded-lg bg-black/40 ${insight.category === 'stat' ? 'text-emerald-400' : 'text-blue-400'}`}>{insight.category === 'stat' ? <BarChart3 size={14}/> : <List size={14}/>}</div>
                                                <div className="flex flex-col gap-1.5">
                                                    <span className="text-[9px] font-bold uppercase text-zinc-500 tracking-wider group-hover:text-zinc-400 transition-colors">{insight.category}</span>
                                                    <p className="text-xs text-zinc-300 leading-relaxed font-medium">"{insight.content}"</p>
                                                </div>
                                            </div>
                                        ))
                                    }
                                </div>
                            )}

                            {activeTab === 'entities' && (
                                <div className="flex flex-wrap gap-2 content-start">
                                    {entities.length === 0 ? <div className="w-full text-center py-20 text-zinc-700 text-[10px] font-mono uppercase">No Entities Extracted Yet...</div> :
                                        entities.map((entity) => (
                                            <div key={entity.id} className="px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-[11px] font-bold animate-in zoom-in duration-300 flex items-center gap-2 hover:bg-purple-500/20 hover:border-purple-500/40 transition-all cursor-default">
                                                <Box size={12} className="text-purple-500"/>
                                                {entity.content}
                                            </div>
                                        ))
                                    }
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResearchDashboard;