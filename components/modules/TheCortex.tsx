
import React, { useEffect, useState, useRef } from 'react';
import { Message } from '../../types';
import { BrainCircuit, CheckCircle2, ChevronRight, Activity, Minimize2, Lightbulb, AlertTriangle, StopCircle, Clock, Loader2, List, FileText } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTheme } from '../../contexts/ThemeContext';
import { getTranslation } from '../../services/translationService';

interface TheCortexProps {
    message: Message;
    onClose: () => void;
}

const TheCortex: React.FC<TheCortexProps> = ({ message, onClose }) => {
    const { language } = useTheme();
    const logRef = useRef<HTMLDivElement>(null);
    const [thoughtLines, setThoughtLines] = useState<string[]>([]);
    const [phase, setPhase] = useState<string>('INITIALIZING');
    const [elapsed, setElapsed] = useState(0);
    const [isComplete, setIsComplete] = useState(false);
    
    // Theme Colors: purple (Plan), blue (Draft), orange (Critique), emerald (Synthesis)
    const [themeColor, setThemeColor] = useState('purple'); 

    // Timer
    useEffect(() => {
        if (!message.isThinking) return;
        const start = Date.now();
        const timer = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
        return () => clearInterval(timer);
    }, [message.isThinking]);

    const formatTime = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    // --- PARSING LOGIC ---
    useEffect(() => {
        if (message.thinkingProcess) {
            const rawLines = message.thinkingProcess.split('\n').filter(l => l.trim());
            setThoughtLines(rawLines);
            
            const textBuffer = message.thinkingProcess.toUpperCase();
            
            // Robust Phase Detection (RegEx)
            const phaseRegex = /(?:PHASE|FAZ|ADIM|STEP)\s*(\d)/i;
            const match = textBuffer.match(phaseRegex);
            
            // Priority Check via Keywords if Regex fails
            if (textBuffer.includes('SYNTHESIS') || textBuffer.includes('SENTEZ') || (match && match[1] === '4')) {
                setPhase("FINAL SYNTHESIS");
                setThemeColor('emerald');
            } else if (textBuffer.includes('CRITIQUE') || textBuffer.includes('ELEŞTİRİ') || textBuffer.includes('DENETİM') || (match && match[1] === '3')) {
                setPhase("ADVERSARIAL CRITIQUE");
                setThemeColor('orange');
            } else if (textBuffer.includes('DRAFT') || textBuffer.includes('TASLAK') || (match && match[1] === '2')) {
                setPhase("DRAFTING PROTOCOL");
                setThemeColor('blue');
            } else if (textBuffer.includes('PLAN') || (match && match[1] === '1')) {
                setPhase("STRATEGIC PLANNING");
                setThemeColor('purple');
            }
        }
        
        // Completion Check
        // Critical: Check if text exists AND thinking flag is off
        if (!message.isThinking && message.text && message.text.length > 0) {
            setIsComplete(true);
            setPhase("REASONING COMPLETE");
            setThemeColor('emerald');
        }
    }, [message.thinkingProcess, message.isThinking, message.text]);

    // Auto-scroll Logs
    useEffect(() => {
        if (logRef.current) {
            logRef.current.scrollTo({ top: logRef.current.scrollHeight, behavior: 'smooth' });
        }
    }, [thoughtLines.length]);

    return (
        <div className="h-full w-full bg-[#F5F5F7] dark:bg-[#000000] text-zinc-900 dark:text-zinc-100 relative overflow-hidden flex flex-col font-sans transition-colors duration-500">
            
            {/* iOS-style Animated Background */}
            <div className={`absolute inset-0 bg-gradient-to-br from-${themeColor}-500/5 via-transparent to-${themeColor}-500/5 pointer-events-none transition-colors duration-1000`}></div>
            
            {/* HEADER */}
            <div className="h-16 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between px-6 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl shrink-0 z-30 sticky top-0 supports-[backdrop-filter]:bg-white/60">
                <div className="flex items-center gap-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${!isComplete ? `bg-${themeColor}-500 text-white shadow-lg shadow-${themeColor}-500/30` : 'bg-zinc-200 dark:bg-zinc-800 text-zinc-500'}`}>
                        {!isComplete ? <Loader2 size={16} className="animate-spin"/> : <CheckCircle2 size={16}/>}
                    </div>
                    <div className="flex flex-col">
                        <h1 className="text-sm font-semibold tracking-tight">
                            Cognitive Processor
                        </h1>
                        <span className={`text-[10px] font-bold uppercase tracking-wider text-${themeColor}-600 dark:text-${themeColor}-400`}>
                            {phase}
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

            {/* MAIN CONTENT AREA */}
            <div className="flex-1 overflow-hidden relative z-10 flex flex-col md:flex-row p-6 gap-6">
                
                {/* LEFT: PHASES & LOGS */}
                <div className="w-full md:w-1/3 flex flex-col min-h-0 bg-white dark:bg-[#0c0c0e] rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                            <Activity size={14}/> Neural Trace
                        </h3>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-5 custom-scrollbar space-y-4" ref={logRef}>
                        {thoughtLines.length === 0 && !isComplete && (
                            <div className="text-center py-20 text-zinc-400 italic text-xs">Initializing neural pathways...</div>
                        )}
                        {thoughtLines.map((line, i) => {
                            const isHeader = /PHASE|FAZ|STEP|ADIM/.test(line.toUpperCase());
                            const isWarning = /CRITIQUE|ERROR|WARNING|UYARI|HATA/.test(line.toUpperCase());
                            
                            if (isHeader) {
                                return (
                                    <div key={i} className="mt-4 mb-2 flex items-center gap-2">
                                        <div className={`h-px flex-1 bg-${themeColor}-500/20`}></div>
                                        <span className={`text-[9px] font-black uppercase text-${themeColor}-600 dark:text-${themeColor}-400 px-2 py-1 rounded bg-${themeColor}-50 dark:bg-${themeColor}-900/20 border border-${themeColor}-200 dark:border-${themeColor}-800`}>
                                            {line.replace(/[\*\[\]]/g, '')}
                                        </span>
                                        <div className={`h-px flex-1 bg-${themeColor}-500/20`}></div>
                                    </div>
                                );
                            }

                            return (
                                <div key={i} className={`flex gap-3 text-[11px] font-mono leading-relaxed ${isWarning ? 'text-orange-500 bg-orange-50 dark:bg-orange-900/10 p-2 rounded border border-orange-200 dark:border-orange-800' : 'text-zinc-600 dark:text-zinc-400'}`}>
                                    <span className="text-zinc-300 dark:text-zinc-700 select-none w-6 text-right">{i+1}</span>
                                    <span>{line.replace(/>/g, '').trim()}</span>
                                </div>
                            );
                        })}
                        {!isComplete && (
                            <div className="flex justify-center py-4">
                                <span className={`w-1.5 h-1.5 rounded-full bg-${themeColor}-500 animate-pulse`}></span>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT: OUTPUT PREVIEW */}
                <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-[#0c0c0e] rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 flex items-center gap-2">
                            <BrainCircuit size={14}/> {isComplete ? 'Synthesized Output' : 'Working Memory'}
                        </h3>
                        {isComplete && <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 px-2 py-1 rounded border border-emerald-200 dark:border-emerald-800">FINALIZED</span>}
                    </div>
                    
                    <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                        {message.text ? (
                            <div className="prose prose-sm md:prose-base max-w-none text-zinc-800 dark:text-zinc-300">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>{message.text}</ReactMarkdown>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full text-zinc-400 gap-4 opacity-50">
                                <Lightbulb size={48} strokeWidth={1} className="animate-pulse"/>
                                <p className="text-sm font-medium">Constructing response...</p>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default TheCortex;
