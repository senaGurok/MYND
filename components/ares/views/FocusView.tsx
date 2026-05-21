
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Play, Pause, RotateCcw, Maximize2, Minimize2, Settings2, Infinity, Hourglass, Coffee, Check, X, Sliders, StickyNote, Zap, BrainCircuit, Music, List, Clock, History, Trash2, CheckCircle2 } from 'lucide-react';
import { audioService } from '../../../services/audioService';
import { NeuroAudioPlayer, getAresModes, SonicLab } from '../modules/AresComponents';
import { AppConfig } from '../../../types';
import { FocusMode, SessionPhase } from '../AresWarRoom';
import { GoogleGenAI } from "@google/genai";
import { settingsService } from '../../../services/settingsService';
import { vertexService } from '../../../services/vertexService';
import { AresTask, FocusSession } from '../../../types/ares';
import { aresService } from '../../../services/aresService';
import { authService } from '../../../services/authService';

interface FocusViewProps {
    toggleChat: () => void;
    activeMode: string;
    setConfig: React.Dispatch<React.SetStateAction<AppConfig>>;
}

const FocusView: React.FC<FocusViewProps> = ({ toggleChat, activeMode, setConfig }) => {
    // --- PERSISTENT STATE MANAGEMENT ---
    const [timer, setTimer] = useState(25 * 60);
    const [maxTime, setMaxTime] = useState(25 * 60);
    const [stopwatch, setStopwatch] = useState(0);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState<FocusMode>('timer');
    const [phase, setPhase] = useState<SessionPhase>('work');
    
    // TASK STATE
    const [activeTask, setActiveTask] = useState<AresTask | null>(null);
    const [tasks, setTasks] = useState<AresTask[]>([]);
    
    // --- UI STATE ---
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isSonicLabOpen, setIsSonicLabOpen] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
    const [isTaskSelectorOpen, setIsTaskSelectorOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    
    // --- SETTINGS ---
    const [workDuration, setWorkDuration] = useState(25);
    const [breakDuration, setBreakDuration] = useState(5);
    
    // --- SESSION DATA ---
    const [localWork, setLocalWork] = useState(workDuration);
    const [localBreak, setLocalBreak] = useState(breakDuration);
    const [quickNote, setQuickNote] = useState('');

    // --- AI PULSE ENGINE ---
    const [aiPulseEnabled, setAiPulseEnabled] = useState(true);
    const [aiPulseInterval, setAiPulseInterval] = useState(5); 
    const [aiMessage, setAiMessage] = useState<string>('');
    const [isAiLoading, setIsAiLoading] = useState(false);
    
    // --- HISTORY DATA ---
    const [sessionHistory, setSessionHistory] = useState<FocusSession[]>([]);

    // --- TIMING REFS ---
    const pulseTimerRef = useRef<any>(null);
    const endTimeRef = useRef<number | null>(null); 
    const rafRef = useRef<number | null>(null); 

    // --- MODE LOGIC ---
    const currentUser = authService.getCurrentUser();
    const userType = (currentUser?.username === 'Tuna') ? 'tuna' : (currentUser?.username?.toLowerCase() === 'xstana' ? 'xstana' : 'general');
    const modes = getAresModes(userType);
    const activeModeDef = modes.find(m => m.id === activeMode) || modes[0];
    
    const displayColor = phase === 'break' ? 'emerald' : (mode === 'stopwatch' ? 'purple' : activeModeDef.color);
    const progress = maxTime > 0 ? timer / maxTime : 0;

    // --- LOAD DATA ---
    useEffect(() => {
        const state = aresService.getState();
        setTasks(state.tasks);
        setSessionHistory(state.focusHistory);
        
        // Try to restore active task
        const savedSession = localStorage.getItem('ares_active_session');
        if (savedSession) {
            try {
                const data = JSON.parse(savedSession);
                if (Date.now() - data.timestamp < 24 * 60 * 60 * 1000) {
                    if (data.taskId) {
                        const found = state.tasks.find(t => t.id === data.taskId);
                        if (found) setActiveTask(found);
                    }
                    
                    setPhase(data.phase);
                    setMode(data.mode);
                    setWorkDuration(data.workDuration || 25);
                    setBreakDuration(data.breakDuration || 5);
                    
                    if (data.isActive && data.endTime) {
                        const now = Date.now();
                        const remaining = Math.ceil((data.endTime - now) / 1000);
                        if (remaining > 0) {
                            setTimer(remaining);
                            setMaxTime(data.maxTime);
                            endTimeRef.current = data.endTime;
                            setIsActive(true);
                        } else {
                            setTimer(0);
                            setIsActive(false);
                        }
                    } else {
                        setTimer(data.timer);
                        setMaxTime(data.maxTime);
                        setIsActive(false);
                    }
                }
            } catch (e) { }
        }
    }, []);

    // --- SAVE STATE ---
    useEffect(() => {
        const state = {
            taskId: activeTask?.id,
            phase, mode, maxTime, timer,
            isActive, endTime: endTimeRef.current, timestamp: Date.now(),
            workDuration, breakDuration
        };
        localStorage.setItem('ares_active_session', JSON.stringify(state));
    }, [isActive, activeTask, timer, phase]);

    // --- REFRESH DATA ON UPDATE ---
    useEffect(() => {
        const handleUpdate = () => {
            const s = aresService.getState();
            setTasks(s.tasks);
            setSessionHistory(s.focusHistory);
            // Refresh active task instance
            if (activeTask) {
                const updated = s.tasks.find(t => t.id === activeTask.id);
                if (updated) setActiveTask(updated);
            }
        };
        window.addEventListener('ares-update', handleUpdate);
        return () => window.removeEventListener('ares-update', handleUpdate);
    }, [activeTask]);

    // --- TASK LOGIC ---
    const selectTask = (task: AresTask) => {
        setActiveTask(task);
        setIsTaskSelectorOpen(false);
        audioService.playClick();
    };

    const completeCurrentTask = () => {
        if (!activeTask) return;
        aresService.toggleTaskCompletion(activeTask.id);
        setActiveTask(null);
        audioService.playSuccess();
        // Reset timer? Maybe keep running.
    };

    const deleteCurrentTask = () => {
        if (!activeTask) return;
        if (confirm("Görevi silmek istediğine emin misin?")) {
            aresService.deleteTask(activeTask.id);
            setActiveTask(null);
        }
    };

    // --- TIMER LOGIC ---
    useEffect(() => {
        if (isActive && mode === 'timer') {
            if (!endTimeRef.current) endTimeRef.current = Date.now() + (timer * 1000);

            const tick = () => {
                if (!endTimeRef.current) return;
                const remaining = Math.ceil((endTimeRef.current - Date.now()) / 1000);
                if (remaining <= 0) {
                    setTimer(0);
                    handleTimerComplete();
                } else {
                    setTimer(remaining);
                    rafRef.current = requestAnimationFrame(tick);
                }
            };
            rafRef.current = requestAnimationFrame(tick);
        } else {
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            endTimeRef.current = null; 
        }
        return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
    }, [isActive, mode]);

    useEffect(() => {
        let interval: any;
        if (isActive && mode === 'stopwatch') {
            interval = setInterval(() => setStopwatch(p => p + 1), 1000);
        }
        return () => clearInterval(interval);
    }, [isActive, mode]);

    const handleTimerComplete = () => {
        setIsActive(false);
        audioService.playSuccess();
        const duration = Math.floor(maxTime / 60);
        aresService.logSession(activeTask?.content || 'Derin Odak', duration, 'pomodoro', undefined, activeTask?.id);
        
        if (phase === 'work') {
            setPhase('break');
            const newTime = breakDuration * 60;
            setTimer(newTime);
            setMaxTime(newTime);
            setAiMessage("Mola zamanı. Zihnini boşalt.");
        } else {
            setPhase('work');
            const newTime = workDuration * 60;
            setTimer(newTime);
            setMaxTime(newTime);
            setAiMessage("Odaklanma zamanı.");
        }
    };

    // --- AI PULSE (MOTIVATION ENGINE) ---
    useEffect(() => {
        if (isActive && aiPulseEnabled && phase === 'work') {
            generateAiPulse(); // Initial call
            pulseTimerRef.current = setInterval(generateAiPulse, aiPulseInterval * 60 * 1000);
        } else {
            if (pulseTimerRef.current) clearInterval(pulseTimerRef.current);
        }
        return () => { if (pulseTimerRef.current) clearInterval(pulseTimerRef.current); };
    }, [isActive, aiPulseEnabled, phase]);

    const generateAiPulse = async () => {
        setIsAiLoading(true);
        try {
            const settings = settingsService.getSettings();
            const credentials = settingsService.getCredentials();
            
            const prompt = `
            ROLE: You are a minimalist Stoic mentor.
            TASK: Give me ONE short, powerful Turkish sentence to keep me focused.
            CONTEXT: User is working on "${activeTask?.content || 'Deep Work'}".
            CONSTRAINT: Max 10 words. No emojis. No "System:" prefix. Just the raw text.
            TONE: Dark, electric, disciplined. Like a cyber-samurai.
            `;

            let generatedText = "";

            if (settings.vertexConfig?.projectId && settings.vertexConfig?.apiKey) {
                generatedText = await vertexService.generateContent(
                    'gemini-2.5-flash',  // Optimized for speed
                    prompt,
                    undefined,
                    { temperature: 1.0, maxOutputTokens: 64 }
                );
            } else {
                const apiKey = settings.globalApiKey || credentials.STUDIO_MAIN;
                if (!apiKey) throw new Error("No API Key");
                
                const ai = new GoogleGenAI({ apiKey });
                const response = await ai.models.generateContent({
                    model: 'gemini-2.5-flash', // Optimized for speed
                    contents: [{ role: 'user', parts: [{ text: prompt }] }],
                    config: { temperature: 1.0, maxOutputTokens: 64 }
                });
                generatedText = response.text || "";
            }

            if (generatedText) {
                setAiMessage(generatedText.trim());
            }
        } catch (e) {
            console.error("AI Pulse Error:", e);
            const backups = [
                "Disiplin özgürlüktür.", 
                "Sadece şu ana odaklan.", 
                "Bırakma. Devam et.", 
                "Acı geçici, zafer kalıcı.",
                "Kaosun içindeki sessizliği bul.",
                "Zihnini sustur, işini yap."
            ];
            setAiMessage(backups[Math.floor(Math.random() * backups.length)]);
        } finally {
            setIsAiLoading(false);
        }
    };

    const handleQuickNoteSave = () => {
        if (!quickNote.trim()) return;
        aresService.addNote(`Quick Note: ${activeTask?.content || 'Focus Session'}`, quickNote, 'session_log', activeTask?.id);
        setQuickNote('');
        setIsNoteModalOpen(false);
        audioService.playSuccess();
    };

    const applySettings = () => {
        setWorkDuration(localWork);
        setBreakDuration(localBreak);
        if (!isActive) {
            if (phase === 'work') {
                setTimer(localWork * 60);
                setMaxTime(localWork * 60);
            } else {
                setTimer(localBreak * 60);
                setMaxTime(localBreak * 60);
            }
        }
        audioService.playSuccess();
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60).toString().padStart(2, '0');
        const s = (seconds % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };

    const togglePlay = (e?: React.MouseEvent) => {
        e?.stopPropagation();
        if (isActive) {
            setIsActive(false);
        } else {
            if (timer === 0) {
                setTimer(workDuration * 60);
                setMaxTime(workDuration * 60);
            }
            setIsActive(true);
            audioService.playClick();
        }
    };

    const handleReset = () => {
        setIsActive(false);
        setTimer((phase === 'work' ? workDuration : breakDuration) * 60);
    };

    // --- RENDER HELPERS ---
    const TaskOverlay = () => (
        <div className="absolute inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in">
            <div className="w-full max-w-md bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 shadow-2xl relative max-h-[80vh] flex flex-col">
                <button onClick={() => setIsTaskSelectorOpen(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X size={20}/></button>
                <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-2"><List size={16}/> Görev Seç</h3>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                    {tasks.filter(t => !t.completed).length === 0 && (
                        <div className="text-center py-10 text-zinc-600 text-xs italic">Aktif görev yok. "Merkez" sekmesinden ekle.</div>
                    )}
                    {tasks.filter(t => !t.completed).map(task => (
                        <button 
                            key={task.id}
                            onClick={() => selectTask(task)}
                            className={`w-full p-4 rounded-xl border text-left transition-all group ${activeTask?.id === task.id ? 'bg-indigo-950/30 border-indigo-500 text-white' : 'bg-white/5 border-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'}`}
                        >
                            <span className="text-xs font-bold block mb-1">{task.content}</span>
                            <div className="flex gap-2">
                                <span className={`text-[9px] uppercase px-1.5 py-0.5 rounded bg-black/40 ${task.priority === 'high' ? 'text-red-400' : task.priority === 'med' ? 'text-yellow-400' : 'text-blue-400'}`}>
                                    {task.priority}
                                </span>
                                {task.totalMinutesSpent > 0 && <span className="text-[9px] text-zinc-500 font-mono">{Math.floor(task.totalMinutesSpent)}dk</span>}
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );

    const HistoryOverlay = () => (
        <div className="absolute inset-0 z-[500] flex items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in">
            <div className="w-full max-w-lg bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 shadow-2xl relative max-h-[80vh] flex flex-col">
                <button onClick={() => setIsHistoryOpen(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X size={20}/></button>
                <h3 className="text-sm font-bold text-white mb-6 uppercase tracking-widest flex items-center gap-2"><History size={16}/> Oturum Geçmişi</h3>
                
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                    {sessionHistory.length === 0 && (
                        <div className="text-center py-10 text-zinc-600 text-xs italic">Henüz kayıtlı oturum yok.</div>
                    )}
                    {sessionHistory.slice().reverse().map(session => (
                        <div key={session.id} className="p-3 rounded-xl bg-white/[0.03] border border-white/5 flex justify-between items-center">
                            <div>
                                <div className="text-xs font-bold text-zinc-300 mb-1">{session.taskLabel}</div>
                                <div className="text-[9px] text-zinc-500 font-mono flex gap-2">
                                    <span>{new Date(session.timestamp).toLocaleDateString()}</span>
                                    <span>{new Date(session.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-mono font-bold text-white">{session.durationMinutes} dk</div>
                                <div className="text-[9px] text-emerald-500 font-bold">+{session.score} XP</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    // --- FULLSCREEN RENDER ---
    if (isFullscreen) {
        return createPortal(
            <div className="fixed inset-0 bg-[#000000] z-[99999] flex flex-col items-center justify-center animate-in fade-in duration-700 font-sans selection:bg-white/20">
                {/* Overlays */}
                {isTaskSelectorOpen && <TaskOverlay />}
                {isHistoryOpen && <HistoryOverlay />}

                {/* Top Controls */}
                <div className="absolute top-8 right-8 z-[100001] flex gap-4 pointer-events-auto">
                    <button 
                        onClick={toggleChat} 
                        className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-full text-zinc-400 hover:text-white transition-colors backdrop-blur-md hover:scale-105" 
                        title="Ares Chat"
                    >
                        <Zap size={20}/>
                    </button>
                    <button 
                        onClick={() => setIsFullscreen(false)} 
                        className="p-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-full text-zinc-400 hover:text-white transition-colors backdrop-blur-md hover:scale-105" 
                        title="Minimize"
                    >
                        <Minimize2 size={20}/>
                    </button>
                </div>

                {/* Center Stage */}
                <div className="flex flex-col items-center justify-center flex-1 w-full max-w-5xl mx-auto pb-32">
                    <div className="mb-10 animate-in fade-in slide-in-from-top-4 duration-1000">
                        <span className="text-3xl md:text-4xl text-zinc-500 font-serif italic tracking-wide opacity-80">
                            {phase === 'break' ? 'Dinlen.' : 'Focus.'}
                        </span>
                    </div>

                    <div 
                        className={`font-['Inter'] font-bold tracking-tighter leading-none select-none tabular-nums text-zinc-200 transition-opacity duration-1000 cursor-pointer hover:text-white ${isActive ? 'opacity-100' : 'opacity-60'}`}
                        style={{ fontSize: 'min(20vw, 16rem)' }}
                        onClick={togglePlay}
                    >
                        {mode === 'timer' ? formatTime(timer) : formatTime(stopwatch)}
                    </div>

                    {/* Active Task Capsule */}
                    <div className="mt-12 flex items-center gap-3">
                        <div 
                            onClick={() => setIsTaskSelectorOpen(true)}
                            className="text-sm md:text-base font-bold uppercase tracking-[0.2em] text-zinc-400 bg-white/5 px-6 py-3 rounded-full border border-white/5 hover:bg-white/10 hover:text-white transition-all cursor-pointer flex items-center gap-2"
                        >
                            {activeTask ? activeTask.content : "GÖREV SEÇİN"} <List size={14}/>
                        </div>
                        {activeTask && (
                            <>
                                <button onClick={completeCurrentTask} className="p-3 bg-emerald-900/30 text-emerald-400 border border-emerald-500/30 rounded-full hover:bg-emerald-500 hover:text-black transition-colors" title="Tamamla"><Check size={16}/></button>
                                <button onClick={deleteCurrentTask} className="p-3 bg-white/5 text-zinc-500 border border-white/5 rounded-full hover:text-red-400 hover:border-red-500/30 transition-colors" title="Sil"><Trash2 size={16}/></button>
                            </>
                        )}
                    </div>

                    <div className="absolute bottom-40 text-center max-w-xl px-6 h-12">
                        {aiMessage && (
                            <p className="text-sm md:text-lg text-indigo-300/80 font-serif italic animate-in fade-in zoom-in duration-1000 drop-shadow-lg">
                                "{aiMessage}"
                            </p>
                        )}
                        {isAiLoading && <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full animate-ping mx-auto mt-2"></div>}
                    </div>
                </div>

                {/* Bottom Dock */}
                <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-[100001] animate-in fade-in slide-in-from-bottom-8 duration-700 delay-200 pointer-events-auto">
                    <div className="flex items-center gap-6 p-3 px-6 bg-[#1c1c1e]/80 backdrop-blur-2xl border border-white/10 rounded-full shadow-[0_20px_50px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/5 hover:bg-[#1c1c1e]/90 transition-colors">
                        <button onClick={() => setIsSonicLabOpen(true)} className="p-4 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors" title="Ses">
                            <Sliders size={22}/>
                        </button>
                        <button 
                            onClick={togglePlay} 
                            className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-lg hover:scale-105 active:scale-95 ${isActive ? 'bg-white text-black' : 'bg-white/10 text-white border border-white/20'}`}
                        >
                            {isActive ? <Pause size={32} fill="currentColor"/> : <Play size={32} fill="currentColor" className="ml-1"/>}
                        </button>
                        <button onClick={() => setIsNoteModalOpen(true)} className="p-4 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors" title="Not">
                            <StickyNote size={22}/>
                        </button>
                    </div>
                </div>

                {/* --- MODALS (Inner) --- */}
                {isNoteModalOpen && (
                    <div className="absolute inset-0 z-[100002] flex items-center justify-center bg-black/80 backdrop-blur-xl animate-in fade-in">
                        <div className="w-full max-w-md bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 shadow-2xl relative">
                            <button onClick={() => setIsNoteModalOpen(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X size={20}/></button>
                            <h3 className="text-sm font-bold text-white mb-4 uppercase tracking-widest">Hızlı Not</h3>
                            <textarea value={quickNote} onChange={e => setQuickNote(e.target.value)} className="w-full h-40 bg-black/50 border border-white/10 rounded-xl p-4 text-zinc-300 focus:border-white/30 outline-none resize-none mb-4" placeholder="Aklına geleni yaz..." autoFocus />
                            <div className="flex justify-end">
                                <button onClick={handleQuickNoteSave} className="bg-white text-black px-6 py-3 rounded-xl text-xs font-bold uppercase hover:bg-zinc-200 transition-colors">Kaydet</button>
                            </div>
                        </div>
                    </div>
                )}

                {isSonicLabOpen && (
                    <div className="absolute inset-0 z-[100002] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in">
                        <div className="relative w-full h-full max-w-5xl max-h-[85vh] p-4">
                            <SonicLab onClose={() => setIsSonicLabOpen(false)} />
                        </div>
                    </div>
                )}
            </div>,
            document.body
        );
    }

    // --- STANDARD RENDER ---
    return (
        <div className={`flex flex-col h-full w-full relative overflow-y-auto overflow-x-hidden animate-in fade-in duration-700`}>
            {/* Overlays */}
            {isTaskSelectorOpen && <TaskOverlay />}
            {isHistoryOpen && <HistoryOverlay />}

            {isActive && (
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-0">
                    <div className={`w-[60vw] h-[60vw] bg-${displayColor}-500/10 rounded-full blur-[120px] animate-pulse`} style={{animationDuration: '6s'}}></div>
                </div>
            )}

            {/* Standard Header */}
            <div className="relative z-20 flex justify-between items-center px-6 pt-2 shrink-0">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full border backdrop-blur-md transition-all ${isActive ? `bg-${displayColor}-900/40 border-${displayColor}-500/30` : 'bg-white/5 border-white/10'}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${isActive ? `bg-${displayColor}-400 animate-pulse` : 'bg-zinc-500'}`}></div>
                    <span className={`text-[9px] font-bold uppercase tracking-widest ${isActive ? `text-${displayColor}-200` : 'text-zinc-400'}`}>
                        {phase === 'break' ? 'RECHARGE' : 'DEEP WORK'}
                    </span>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => setIsHistoryOpen(true)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-400 hover:text-white transition-colors">
                        <History size={16}/>
                    </button>
                    <button onClick={() => setIsSonicLabOpen(true)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-400 hover:text-white transition-colors" title="Ses">
                        <Sliders size={16}/>
                    </button>
                    <button onClick={() => { setIsFullscreen(true); if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen(); }} className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-400 hover:text-white transition-colors">
                        <Maximize2 size={16}/>
                    </button>
                    <button onClick={() => setIsSettingsOpen(true)} className="p-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/5 text-zinc-400 hover:text-white transition-colors">
                        <Settings2 size={16}/>
                    </button>
                </div>
            </div>

            {/* Standard Center */}
            <div className="flex-1 flex flex-col items-center justify-center min-h-[400px] z-10 pb-12">
                
                {/* Timer Circle */}
                <div className="relative w-full max-w-[320px] aspect-square flex items-center justify-center p-4 cursor-pointer" onClick={togglePlay}>
                    <div className={`absolute inset-8 rounded-full border border-white/10 ${isActive ? 'animate-[spin_30s_linear_infinite]' : ''}`}></div>
                    <svg className="w-full h-full -rotate-90 drop-shadow-[0_0_30px_rgba(0,0,0,0.3)] overflow-visible">
                        <circle cx="50%" cy="50%" r="45%" stroke="rgba(255,255,255,0.05)" strokeWidth="1.5" fill="transparent"/>
                        <circle 
                            cx="50%" cy="50%" r="45%" 
                            stroke={isActive ? (phase === 'break' ? '#34d399' : '#a855f7') : '#3f3f46'} 
                            strokeWidth="3" 
                            fill="transparent" 
                            strokeDasharray={283} 
                            strokeDashoffset={283 - (progress * 283)} 
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-linear"
                            viewBox="0 0 100 100"
                        />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <div className={`text-[64px] font-black tracking-tighter leading-none tabular-nums ${isActive ? 'text-white' : 'text-zinc-600'}`}>
                            {formatTime(timer)}
                        </div>
                        <div className="mt-4 text-xs font-bold uppercase text-zinc-500 tracking-widest flex items-center gap-1.5 group hover:text-indigo-400 transition-colors" onClick={(e) => {e.stopPropagation(); setIsTaskSelectorOpen(true);}}>
                            {activeTask ? activeTask.content.slice(0, 20) + (activeTask.content.length > 20 ? '...' : '') : "READY"} <List size={10}/>
                        </div>
                    </div>
                </div>

                {/* Active Task Controls (Standard) */}
                {activeTask && (
                    <div className="flex gap-4 mt-6">
                        <button onClick={completeCurrentTask} className="px-4 py-2 bg-emerald-900/30 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold uppercase hover:bg-emerald-500 hover:text-black transition-colors flex items-center gap-2">
                            <CheckCircle2 size={14}/> Tamamla
                        </button>
                        <button onClick={deleteCurrentTask} className="px-4 py-2 bg-white/5 text-zinc-500 border border-white/5 rounded-xl text-xs font-bold uppercase hover:text-red-400 hover:border-red-500/30 transition-colors flex items-center gap-2">
                            <Trash2 size={14}/> Sil
                        </button>
                    </div>
                )}

                {/* Standard Controls */}
                <div className="flex items-center gap-8 mt-8">
                    <button onClick={handleReset} className="p-4 rounded-full text-zinc-500 hover:text-white transition-colors hover:bg-white/5"><RotateCcw size={20}/></button>
                    <button onClick={togglePlay} className={`w-16 h-16 rounded-3xl flex items-center justify-center transition-all duration-300 ${isActive ? 'bg-[#0c0c0e] border border-white/10 text-white' : 'bg-white text-black shadow-lg hover:scale-105'}`}>
                        {isActive ? <Pause size={24} fill="currentColor"/> : <Play size={28} fill="currentColor" className="ml-1"/>}
                    </button>
                    <button onClick={() => setPhase(phase === 'work' ? 'break' : 'work')} className="p-4 rounded-full text-zinc-500 hover:text-white transition-colors hover:bg-white/5"><Coffee size={20}/></button>
                </div>
            </div>

            {/* Settings Modal (Standard) */}
            {isSettingsOpen && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/60 backdrop-blur-xl animate-in fade-in">
                    <div className="w-full max-w-sm bg-[#0c0c0e] border border-white/10 rounded-3xl p-6 shadow-2xl relative">
                        <button onClick={() => setIsSettingsOpen(false)} className="absolute top-4 right-4 text-zinc-500 hover:text-white"><X size={18}/></button>
                        <h3 className="text-xs font-bold uppercase text-white mb-6 flex items-center gap-2"><Settings2 size={14}/> Ayarlar</h3>
                        
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-xs font-bold uppercase mb-2"><span className="text-blue-400">Çalışma</span><span>{localWork} dk</span></div>
                                <input type="range" min="15" max="90" step="5" value={localWork} onChange={e => setLocalWork(Number(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full accent-blue-500"/>
                            </div>
                            <div>
                                <div className="flex justify-between text-xs font-bold uppercase mb-2"><span className="text-emerald-400">Mola</span><span>{localBreak} dk</span></div>
                                <input type="range" min="5" max="30" step="5" value={localBreak} onChange={e => setLocalBreak(Number(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full accent-emerald-500"/>
                            </div>
                            <div className="flex items-center justify-between pt-4 border-t border-white/5">
                                <span className="text-xs font-bold text-zinc-400 uppercase">AI Motivasyon</span>
                                <button onClick={() => setAiPulseEnabled(!aiPulseEnabled)} className={`w-8 h-4 rounded-full relative transition-colors ${aiPulseEnabled ? 'bg-indigo-500' : 'bg-zinc-700'}`}>
                                    <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full transition-transform ${aiPulseEnabled ? 'translate-x-4' : ''}`}></div>
                                </button>
                            </div>
                        </div>
                        <button onClick={() => { applySettings(); setIsSettingsOpen(false); }} className="w-full mt-6 py-3 bg-white text-black font-bold uppercase text-xs rounded-xl hover:bg-zinc-200">Kaydet</button>
                    </div>
                </div>
            )}

            {/* SonicLab Overlay for Standard Mode */}
            {isSonicLabOpen && (
                <div className="fixed inset-0 z-[300] flex items-center justify-center bg-black/90 backdrop-blur-xl animate-in fade-in">
                    <div className="relative w-full h-full max-w-5xl max-h-[85vh] p-4">
                            <SonicLab onClose={() => setIsSonicLabOpen(false)} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default FocusView;
