
import React, { useState, useEffect, useRef } from 'react';
import { AppConfig } from '../../types';
import { PromptAnalysis, PromptRefinement, EnhancementMode } from '../../types/enhance';
import { promptEnhancementService } from '../../services/promptEnhancementService';
import { audioService } from '../../services/audioService';
import { X, Check, Activity, AlertTriangle, Zap, BrainCircuit, ScanLine, Search, Code, Feather, ArrowRight, Wand2, Sparkles } from 'lucide-react';

interface EnhancerModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalPrompt: string;
  onApply: (newPrompt: string) => void;
  config: AppConfig;
}

// --- MICRO COMPONENTS (VISIONOS STYLE) ---

const RadarChart = ({ scores }: { scores: { clarity: number, context: number, constraints: number, feasibility: number } }) => {
    const center = 50;
    const radius = 35; 
    
    const getPoint = (score: number, angle: number) => {
        const r = (score / 100) * radius;
        const x = center + r * Math.cos(angle);
        const y = center + r * Math.sin(angle);
        return `${x},${y}`;
    };

    const p1 = getPoint(scores.clarity || 0, -Math.PI/2); // Top
    const p2 = getPoint(scores.context || 0, 0);          // Right
    const p3 = getPoint(scores.constraints || 0, Math.PI/2); // Bottom
    const p4 = getPoint(scores.feasibility || 0, Math.PI);   // Left

    const polyPoints = `${p1} ${p2} ${p3} ${p4}`;

    return (
        <div className="relative w-full aspect-square max-w-[140px] flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]">
                {/* Background Grid */}
                <circle cx="50" cy="50" r="35" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
                <circle cx="50" cy="50" r="17.5" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5"/>
                <line x1="50" y1="15" x2="50" y2="85" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>
                <line x1="15" y1="50" x2="85" y2="50" stroke="rgba(255,255,255,0.1)" strokeWidth="0.5"/>

                {/* Data Polygon (Animated) */}
                <polygon points={polyPoints} fill="rgba(16, 185, 129, 0.2)" stroke="#34d399" strokeWidth="1.5" className="animate-in zoom-in duration-700 ease-out"/>
                
                {/* Glowing Dots */}
                <circle cx={p1.split(',')[0]} cy={p1.split(',')[1]} r="2" fill="#fff" className="animate-pulse"/>
                <circle cx={p2.split(',')[0]} cy={p2.split(',')[1]} r="2" fill="#fff" className="animate-pulse delay-75"/>
                <circle cx={p3.split(',')[0]} cy={p3.split(',')[1]} r="2" fill="#fff" className="animate-pulse delay-150"/>
                <circle cx={p4.split(',')[0]} cy={p4.split(',')[1]} r="2" fill="#fff" className="animate-pulse delay-200"/>
            </svg>
            
            {/* Labels */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 text-[8px] font-black uppercase text-emerald-400 tracking-wider">Netlik</div>
            <div className="absolute right-0 top-1/2 -translate-y-1/2 text-[8px] font-black uppercase text-blue-400 tracking-wider">Bağlam</div>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[8px] font-black uppercase text-purple-400 tracking-wider">Sınır</div>
            <div className="absolute left-0 top-1/2 -translate-y-1/2 text-[8px] font-black uppercase text-orange-400 tracking-wider">Uygunluk</div>
        </div>
    );
};

const ModeSelector = ({ activeMode, setMode }: { activeMode: EnhancementMode, setMode: (m: EnhancementMode) => void }) => {
    const modes: { id: EnhancementMode, icon: any, label: string, color: string }[] = [
        { id: 'standard', icon: Zap, label: 'Standart', color: 'text-zinc-400' },
        { id: 'deep_research', icon: Search, label: 'Research', color: 'text-blue-400' },
        { id: 'deep_thinking', icon: BrainCircuit, label: 'Thinking', color: 'text-purple-400' },
        { id: 'coder', icon: Code, label: 'Coder', color: 'text-emerald-400' },
        { id: 'creative', icon: Feather, label: 'Creative', color: 'text-pink-400' },
    ];

    return (
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none snap-x mask-fade-sides">
            {modes.map(m => (
                <button
                    key={m.id}
                    onClick={() => setMode(m.id)}
                    className={`
                        snap-start px-4 py-2.5 rounded-2xl flex items-center gap-2 text-[10px] font-bold uppercase transition-all duration-300 whitespace-nowrap
                        ${activeMode === m.id 
                            ? 'bg-white text-black shadow-[0_0_20px_rgba(255,255,255,0.3)] scale-105' 
                            : 'bg-white/5 text-zinc-500 hover:text-white hover:bg-white/10'
                        }
                    `}
                >
                    <m.icon size={12} className={activeMode === m.id ? 'text-black' : m.color}/>
                    {m.label}
                </button>
            ))}
        </div>
    );
};

const EnhancerModal: React.FC<EnhancerModalProps> = ({ isOpen, onClose, originalPrompt, onApply, config }) => {
    const [step, setStep] = useState<'analyzing' | 'review' | 'enhancing' | 'complete'>('analyzing');
    const [analysis, setAnalysis] = useState<PromptAnalysis | null>(null);
    const [refinement, setRefinement] = useState<PromptRefinement | null>(null);
    const [selectedMode, setSelectedMode] = useState<EnhancementMode>('standard');
    const [error, setError] = useState<string | null>(null);
    
    const abortControllerRef = useRef<AbortController | null>(null);

    useEffect(() => {
        if (isOpen && step === 'analyzing') {
            runAnalysis();
        }
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
    }, [isOpen]);

    const runAnalysis = async () => {
        if (abortControllerRef.current) abortControllerRef.current.abort();
        abortControllerRef.current = new AbortController();

        try {
            setError(null);
            setStep('analyzing');
            const result = await promptEnhancementService.analyze(originalPrompt, config, abortControllerRef.current.signal);
            setAnalysis(result);
            setStep('review');
            audioService.playSuccess();
        } catch (e: any) {
            if (e.message === "ABORT_SIGNAL") return;
            setError(e.message || "Analiz başarısız.");
            audioService.playError();
        } finally {
            abortControllerRef.current = null;
        }
    };

    const runEnhancement = async () => {
        if (!analysis) return;
        if (abortControllerRef.current) abortControllerRef.current.abort();
        abortControllerRef.current = new AbortController();

        setStep('enhancing');
        audioService.playProcessing();
        
        try {
            const result = await promptEnhancementService.enhance(
                originalPrompt, 
                analysis, 
                selectedMode, 
                config, 
                abortControllerRef.current.signal
            );
            setRefinement(result);
            setStep('complete');
            audioService.playSuccess();
        } catch (e: any) {
            if (e.message === "ABORT_SIGNAL") return;
            setError(e.message || "İyileştirme başarısız.");
            setStep('review'); 
            audioService.playError();
        } finally {
            abortControllerRef.current = null;
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/60 backdrop-blur-md animate-in fade-in duration-500">
            
            {/* VisionOS GLASS CONTAINER */}
            <div className="w-full max-w-5xl bg-[#0c0c0e]/80 backdrop-blur-3xl border border-white/10 rounded-[40px] shadow-[0_0_80px_-20px_rgba(0,0,0,0.5)] flex flex-col overflow-hidden max-h-[85vh] h-auto relative ring-1 ring-white/5 transition-all duration-500 transform scale-100">
                
                {/* AMBIENT GLOW */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[300px] bg-indigo-500/20 rounded-full blur-[120px] pointer-events-none opacity-50"></div>

                {/* HEADER */}
                <div className="h-20 flex items-center justify-between px-8 shrink-0 z-20 relative">
                    <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-500 ${step === 'complete' ? 'bg-emerald-500 text-black shadow-[0_0_20px_rgba(16,185,129,0.4)]' : 'bg-white/10 text-white shadow-inner border border-white/5'}`}>
                            {step === 'analyzing' || step === 'enhancing' ? <Sparkles size={20} className="animate-spin-slow"/> : <Wand2 size={20}/>}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white tracking-tight">
                                {step === 'analyzing' ? 'Analyzing Signal...' : 
                                 step === 'enhancing' ? 'Refining Logic...' :
                                 step === 'complete' ? 'Enhancement Ready' : 'Prompt Architect'}
                            </h3>
                            <div className="flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
                                <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider">Gemini 3 Pro</p>
                            </div>
                        </div>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors border border-white/5">
                        <X size={16}/>
                    </button>
                </div>

                {/* CONTENT BODY */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-8 pt-0 z-10 relative">
                    
                    {error && (
                        <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-200 text-xs flex items-center gap-3 animate-in slide-in-from-top-2">
                            <AlertTriangle size={16}/> {error}
                        </div>
                    )}

                    {/* STATE: LOADING */}
                    {(step === 'analyzing' || step === 'enhancing') && (
                        <div className="h-[400px] flex flex-col items-center justify-center gap-8">
                            <div className="relative">
                                <div className="absolute inset-0 bg-indigo-500 blur-2xl opacity-20 animate-pulse"></div>
                                <div className="w-24 h-24 rounded-full border-2 border-indigo-500/30 flex items-center justify-center relative">
                                    <div className="absolute inset-0 border-t-2 border-indigo-400 rounded-full animate-spin"></div>
                                    <BrainCircuit size={32} className="text-white animate-pulse"/>
                                </div>
                            </div>
                            <div className="text-center space-y-2">
                                <h3 className="text-xl font-medium text-white tracking-tight animate-pulse">
                                    {step === 'analyzing' ? 'Deconstructing Prompt...' : 'Synthesizing Improvements...'}
                                </h3>
                                <p className="text-xs text-zinc-500 font-mono">
                                    Optimizing context vectors & semantic clarity
                                </p>
                            </div>
                        </div>
                    )}

                    {/* STATE: REVIEW (ANALYSIS) */}
                    {step === 'review' && analysis && (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in slide-in-from-bottom-8 duration-700">
                            {/* LEFT: HEALTH CARD */}
                            <div className="lg:col-span-4 space-y-6">
                                <div className="bg-black/20 border border-white/10 rounded-3xl p-6 flex flex-col items-center relative overflow-hidden group">
                                    <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                                    <div className="relative z-10 w-full flex flex-col items-center">
                                        <div className="text-5xl font-black text-white mb-2 tracking-tight drop-shadow-xl">{analysis.totalScore}</div>
                                        <div className="text-[10px] font-bold uppercase text-zinc-500 tracking-[0.2em] mb-6">Prompt Score</div>
                                        <RadarChart scores={analysis.scores} />
                                    </div>
                                </div>
                                
                                <div className="space-y-3">
                                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase px-2">Critical Issues</h4>
                                    {analysis.critical_issues.length === 0 ? (
                                        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-3">
                                            <Check size={16}/> No critical issues found.
                                        </div>
                                    ) : (
                                        analysis.critical_issues.map((issue, i) => (
                                            <div key={i} className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-200 text-xs leading-relaxed flex gap-3 backdrop-blur-sm">
                                                <AlertTriangle size={14} className="shrink-0 mt-0.5 text-red-400"/> {issue}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>

                            {/* RIGHT: STRATEGY & ACTIONS */}
                            <div className="lg:col-span-8 flex flex-col gap-8">
                                <div className="bg-white/5 border border-white/10 rounded-3xl p-6 space-y-4 shadow-inner">
                                    <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                                        <Activity size={12} className="text-indigo-400"/> Optimization Strategy
                                    </h4>
                                    <div className="space-y-3">
                                        {analysis.suggestions.map((sugg, i) => (
                                            <div key={i} className="flex gap-4 text-xs text-zinc-200 items-start">
                                                <div className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-300 flex items-center justify-center text-[10px] font-bold shrink-0 border border-indigo-500/30">{i+1}</div>
                                                <span className="leading-relaxed pt-0.5">{sugg}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-4 px-1">Select Enhancement Protocol</h4>
                                    <ModeSelector activeMode={selectedMode} setMode={setSelectedMode} />
                                </div>

                                <div className="mt-auto flex justify-end gap-3 pt-4 border-t border-white/5">
                                    <button onClick={onClose} className="px-6 py-3 rounded-2xl border border-white/10 text-zinc-400 hover:text-white text-xs font-bold uppercase transition-colors">
                                        Cancel
                                    </button>
                                    <button onClick={runEnhancement} className="px-8 py-3 rounded-2xl bg-white text-black hover:bg-indigo-50 text-xs font-bold uppercase tracking-widest shadow-[0_0_30px_rgba(255,255,255,0.2)] transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                                        <Wand2 size={14}/> Enhance
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* VIEW: COMPLETE (SPLIT VIEW) */}
                    {step === 'complete' && refinement && (
                        <div className="flex flex-col h-full gap-6 animate-in slide-in-from-bottom-8 duration-700">
                            
                            {/* COMPARISON GRID */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-[300px]">
                                {/* ORIGINAL */}
                                <div className="flex flex-col gap-3">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest px-1">Original Input</span>
                                    <div className="flex-1 bg-black/20 border border-white/5 rounded-3xl p-6 text-xs text-zinc-400 font-mono leading-relaxed whitespace-pre-wrap overflow-y-auto custom-scrollbar shadow-inner">
                                        {refinement.originalPrompt}
                                    </div>
                                </div>
                                
                                {/* ENHANCED */}
                                <div className="flex flex-col gap-3">
                                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest px-1 flex items-center gap-2">
                                        <Sparkles size={12}/> Optimized Output
                                    </span>
                                    <div className="flex-1 bg-gradient-to-br from-emerald-900/10 to-black/40 border border-emerald-500/20 rounded-3xl p-6 text-xs text-emerald-50 font-mono leading-relaxed whitespace-pre-wrap overflow-y-auto custom-scrollbar shadow-[inset_0_0_40px_rgba(16,185,129,0.05)] relative group">
                                        <div className="absolute inset-0 border-2 border-emerald-500/20 rounded-3xl pointer-events-none group-hover:border-emerald-500/40 transition-colors"></div>
                                        {refinement.enhancedPrompt}
                                    </div>
                                </div>
                            </div>

                            {/* FOOTER */}
                            <div className="h-24 shrink-0 bg-white/[0.03] border border-white/5 rounded-3xl p-6 flex flex-col md:flex-row justify-between items-center gap-6 backdrop-blur-md">
                                <div className="space-y-2 w-full md:w-auto">
                                    <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Changelog</h4>
                                    <div className="flex gap-2 flex-wrap">
                                        {refinement.changelog.slice(0, 3).map((change, i) => (
                                            <span key={i} className="text-[9px] px-3 py-1 rounded-lg bg-white/5 text-zinc-300 border border-white/5">{change}</span>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-3 w-full md:w-auto">
                                    <button onClick={() => setStep('review')} className="flex-1 md:flex-none px-6 py-3 rounded-2xl border border-white/10 text-zinc-400 hover:text-white text-xs font-bold uppercase transition-colors">
                                        Back
                                    </button>
                                    <button onClick={() => { onApply(refinement.enhancedPrompt); onClose(); }} className="flex-1 md:flex-none px-10 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold uppercase tracking-widest shadow-[0_0_20px_rgba(16,185,129,0.3)] flex items-center justify-center gap-2 transition-all hover:scale-105 active:scale-95">
                                        <Check size={16} strokeWidth={3}/> Apply
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    );
};

export default EnhancerModal;
