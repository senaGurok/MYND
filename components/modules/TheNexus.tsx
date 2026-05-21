
import React, { useEffect, useRef, useState } from 'react';
import { Message, WebSnapshot } from '../../types';
import { Globe, Loader2, Minimize2, Clock, CheckCircle2, Search, X, ShieldCheck, Database, List, BarChart3, ExternalLink } from 'lucide-react';
import SourceCard from './SourceCard';
import { useTheme } from '../../contexts/ThemeContext';

interface TheNexusProps {
    message: Message;
    onClose: () => void;
}

const TheNexus: React.FC<TheNexusProps> = ({ message, onClose }) => {
    const state = message.researchState;
    const { language } = useTheme();
    const [elapsed, setElapsed] = useState(0);
    const [selectedSnapshot, setSelectedSnapshot] = useState<WebSnapshot | null>(null);
    
    // Timer
    useEffect(() => {
        if (!state?.isActive) return;
        const startTime = Date.now();
        const interval = setInterval(() => {
            setElapsed(Math.floor((Date.now() - startTime) / 1000));
        }, 1000);
        return () => clearInterval(interval);
    }, [state?.isActive]);

    if (!state) return null;

    const formatTime = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const isTr = language === 'tr';

    return (
        <div className="h-full w-full bg-[#F5F5F7] dark:bg-[#000000] text-zinc-900 dark:text-zinc-100 relative overflow-hidden flex flex-col font-sans transition-colors duration-500">
            
            {/* Source Inspector Overlay */}
            {selectedSnapshot && (
                <div className="absolute inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-white dark:bg-[#121214] w-full max-w-lg rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden flex flex-col max-h-[80%]">
                        <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-start">
                            <h3 className="text-sm font-bold line-clamp-2">{selectedSnapshot.title}</h3>
                            <button onClick={() => setSelectedSnapshot(null)} className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"><X size={16}/></button>
                        </div>
                        <div className="p-6 overflow-y-auto custom-scrollbar space-y-4">
                            <a href={selectedSnapshot.url} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-xs text-blue-500 hover:underline">
                                <ExternalLink size={12}/> {selectedSnapshot.url}
                            </a>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-3 bg-emerald-50 dark:bg-emerald-900/10 rounded-xl border border-emerald-100 dark:border-emerald-800">
                                    <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-400 block mb-1">Relevance</span>
                                    <span className="text-xl font-mono font-bold text-emerald-700 dark:text-emerald-300">{selectedSnapshot.relevanceScore}%</span>
                                </div>
                                <div className="p-3 bg-zinc-50 dark:bg-zinc-800/50 rounded-xl border border-zinc-100 dark:border-zinc-700">
                                    <span className="text-[10px] uppercase font-bold text-zinc-500 block mb-1">Status</span>
                                    <span className="text-xl font-mono font-bold text-zinc-700 dark:text-zinc-300">{selectedSnapshot.status}</span>
                                </div>
                            </div>
                            <div className="p-4 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800">
                                <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">{selectedSnapshot.summary || "No summary available."}</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* HEADER */}
            <div className="h-16 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-6 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl shrink-0 z-30 sticky top-0 supports-[backdrop-filter]:bg-white/60">
                <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${state.isActive ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/30' : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>
                        {state.isActive ? <Loader2 size={16} className="animate-spin"/> : <CheckCircle2 size={16}/>}
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-sm font-semibold tracking-tight">
                            {isTr ? 'Araştırma Merkezi' : 'Research Hub'}
                        </h1>
                        <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide">
                            {state.currentPhase}
                        </span>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
                        <Clock size={12} className="text-zinc-500"/>
                        <span className="text-xs font-mono font-medium tabular-nums">{formatTime(elapsed)}</span>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full text-zinc-500 transition-colors">
                        <Minimize2 size={18}/>
                    </button>
                </div>
            </div>

            {/* MAIN CONTENT AREA (SPLIT VIEW) */}
            <div className="flex-1 overflow-hidden relative z-10 flex flex-col md:flex-row p-6 gap-6">
                
                {/* LEFT: STRATEGY & PLAN */}
                <div className="w-full md:w-1/3 flex flex-col min-h-0 bg-white dark:bg-[#0c0c0e] rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                            <List size={14}/> {isTr ? 'Operasyon Planı' : 'Execution Plan'}
                        </h3>
                    </div>
                    <div className="flex-1 overflow-y-auto p-5 space-y-3 custom-scrollbar">
                        {/* Goal Card */}
                        <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 mb-4">
                            <span className="text-[9px] font-bold uppercase text-blue-500 block mb-1">Target Objective</span>
                            <p className="text-xs font-medium text-blue-900 dark:text-blue-100 leading-relaxed">{state.goal}</p>
                        </div>

                        {(!state.plan?.steps || state.plan.steps.length === 0) ? (
                            <div className="text-center py-10 text-zinc-400 italic text-xs">
                                Formulating strategy...
                            </div>
                        ) : (
                            state.plan.steps.map((step, idx) => (
                                <div key={step.id || idx} className={`flex gap-3 p-3 rounded-xl border transition-all items-start ${
                                    step.status === 'active' ? 'bg-white dark:bg-zinc-800 border-blue-500 shadow-md' :
                                    step.status === 'completed' ? 'bg-zinc-50 dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 opacity-60' :
                                    'bg-transparent border-transparent opacity-40'
                                }`}>
                                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                                        step.status === 'active' ? 'bg-blue-500 text-white' :
                                        step.status === 'completed' ? 'bg-emerald-500 text-white' :
                                        'bg-zinc-200 dark:bg-zinc-700 text-zinc-500'
                                    }`}>
                                        {step.status === 'completed' ? <CheckCircle2 size={10}/> : idx + 1}
                                    </div>
                                    <div className="min-w-0">
                                        <p className={`text-xs font-bold ${step.status === 'active' ? 'text-blue-600 dark:text-blue-400' : 'text-zinc-700 dark:text-zinc-300'}`}>
                                            {step.label}
                                        </p>
                                        <p className="text-[10px] text-zinc-500 font-mono truncate mt-0.5">{step.vector}</p>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

                {/* RIGHT: SOURCES GRID */}
                <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-[#0c0c0e] rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                            <Database size={14}/> {isTr ? 'Canlı Veri Akışı' : 'Live Data Feed'}
                        </h3>
                        {state.activeQuery && (
                            <span className="text-xs text-blue-500 font-medium flex items-center gap-2 animate-pulse bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded border border-blue-100 dark:border-blue-800">
                                <Search size={12}/> Scanning: {state.activeQuery.slice(0, 30)}...
                            </span>
                        )}
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 content-start custom-scrollbar">
                        {state.snapshots.length === 0 ? (
                            <div className="col-span-full flex flex-col items-center justify-center h-full text-zinc-400 gap-4 opacity-50">
                                <Globe size={48} strokeWidth={1} className="animate-pulse"/>
                                <p className="text-sm font-medium">Scanning global networks...</p>
                            </div>
                        ) : (
                            state.snapshots.map(snap => (
                                <SourceCard 
                                    key={snap.id}
                                    snapshot={snap} 
                                    isActive={selectedSnapshot?.id === snap.id} 
                                    onClick={() => setSelectedSnapshot(snap)}
                                />
                            ))
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default TheNexus;
