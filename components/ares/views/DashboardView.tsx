
import React, { useMemo, useState } from 'react';
import { AresState } from '../../../types/ares';
import { User } from '../../../types';
import { Battery, Zap, Smile, Wallet, CloudSun, Target, List, Plus, Check, Calendar, ArrowUpRight, TrendingUp, BookOpen, Database, BarChart3, Clock, Layout, Droplets, Moon } from 'lucide-react';
import { aresService } from '../../../services/aresService';
import { ViewType } from '../AresWarRoom';

interface DashboardViewProps {
    state: AresState;
    currentUser: User | null;
    setActiveView: (v: ViewType) => void;
    logic: any;
}

const Widget = ({ children, className = "", onClick }: { children?: React.ReactNode, className?: string, onClick?: () => void }) => (
    <div 
        onClick={onClick}
        className={`bg-[#0c0c0e]/40 backdrop-blur-xl border border-white/5 rounded-3xl p-6 relative overflow-hidden group hover:border-white/10 hover:bg-[#0c0c0e]/60 transition-all duration-300 ${onClick ? 'cursor-pointer active:scale-[0.98]' : ''} ${className}`}
    >
        {children}
    </div>
);

const MetricRing = ({ value, color, icon: Icon, label }: any) => {
    const radius = 28;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (value / 100) * circumference;
    
    return (
        <div className="flex flex-col items-center gap-2">
            <div className="relative w-16 h-16 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90">
                    <circle cx="50%" cy="50%" r={radius} stroke="rgba(255,255,255,0.05)" strokeWidth="4" fill="transparent"/>
                    <circle 
                        cx="50%" cy="50%" r={radius} 
                        stroke={`var(--${color}-500)`} strokeWidth="4" 
                        fill="transparent" 
                        strokeDasharray={circumference} 
                        strokeDashoffset={offset} 
                        strokeLinecap="round"
                        className={`text-${color}-500 transition-all duration-1000`}
                    />
                </svg>
                <Icon size={18} className={`absolute text-${color}-400`}/>
            </div>
            <div className="text-center">
                <div className="text-lg font-bold text-white leading-none">{value}%</div>
                <div className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider mt-1">{label}</div>
            </div>
            {/* Hidden Input for Adjustment */}
            <input 
                type="range" min="0" max="100" value={value}
                onChange={(e) => aresService.updateMetrics({ [label.toLowerCase()]: parseInt(e.target.value) })}
                className="absolute inset-0 opacity-0 cursor-ns-resize z-10"
                title={`${label} Ayarla`}
            />
        </div>
    );
}

const FinanceWidget = ({ value }: { value: number }) => (
    <div className="relative overflow-hidden h-full flex flex-col justify-between">
        <div className="flex justify-between items-start">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20"><Wallet size={18}/></div>
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Finans</span>
        </div>
        <div className="mt-2">
            <div className="text-2xl font-mono font-bold text-white tracking-tight">% {value}</div>
            <div className="text-[9px] text-emerald-400 mt-1">Bütçe Dengesi</div>
        </div>
        {/* Mock Chart */}
        <div className="flex items-end gap-1 h-8 mt-2 opacity-50">
            <div className="w-1/5 bg-emerald-500/20 h-[40%] rounded-sm"></div>
            <div className="w-1/5 bg-emerald-500/40 h-[60%] rounded-sm"></div>
            <div className="w-1/5 bg-emerald-500/30 h-[50%] rounded-sm"></div>
            <div className="w-1/5 bg-emerald-500/60 h-[80%] rounded-sm"></div>
            <div className="w-1/5 bg-emerald-500 h-[70%] rounded-sm"></div>
        </div>
        {/* Slider */}
        <input 
            type="range" min="0" max="100" value={value}
            onChange={(e) => aresService.updateMetrics({ finance: parseInt(e.target.value) })}
            className="absolute inset-0 opacity-0 cursor-pointer z-10"
        />
    </div>
);

const WellnessWidget = ({ health }: { health: number }) => (
    <div className="relative overflow-hidden h-full flex flex-col justify-between">
        <div className="flex justify-between items-start">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20"><Droplets size={18}/></div>
            <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-wider">Wellness</span>
        </div>
        <div className="mt-2 flex items-center gap-4">
            <div>
                <div className="text-xl font-mono font-bold text-white tracking-tight">2.1L</div>
                <div className="text-[9px] text-blue-400 mt-1">Su Tüketimi</div>
            </div>
            <div className="h-8 w-px bg-white/10"></div>
            <div>
                <div className="text-xl font-mono font-bold text-white tracking-tight">7h</div>
                <div className="text-[9px] text-purple-400 mt-1 flex items-center gap-1"><Moon size={8}/> Uyku</div>
            </div>
        </div>
        {/* Visual Bar */}
        <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-3 overflow-hidden">
            <div className="h-full bg-blue-500" style={{ width: `${health}%` }}></div>
        </div>
        <input 
            type="range" min="0" max="100" value={health}
            onChange={(e) => aresService.updateMetrics({ health: parseInt(e.target.value) })}
            className="absolute inset-0 opacity-0 cursor-pointer z-10"
        />
    </div>
);

const DashboardView: React.FC<DashboardViewProps> = ({ state, currentUser, setActiveView, logic }) => {
    const isTuna = currentUser?.username === 'Tuna';
    const accentColor = isTuna ? 'blue' : 'emerald';
    
    // Greeting Logic
    const hour = new Date().getHours();
    const greeting = hour < 12 ? 'Günaydın' : hour < 18 ? 'Tünaydın' : 'İyi Akşamlar';

    // Local State for Inline Task Add
    const [newTaskInput, setNewTaskInput] = useState('');
    const [isAddingTask, setIsAddingTask] = useState(false);

    const handleAddTask = () => {
        if (newTaskInput.trim()) {
            aresService.addTask(newTaskInput);
            setNewTaskInput('');
            setIsAddingTask(false);
        }
    };

    // --- ANALYTICS DATA PREP ---
    const weeklyActivity = useMemo(() => {
        const last7Days = Array.from({length: 7}, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - (6 - i));
            return d.setHours(0,0,0,0);
        });
        
        return last7Days.map(dateMs => {
            const daySessions = state.focusHistory.filter(s => {
                const sDate = new Date(s.timestamp).setHours(0,0,0,0);
                return sDate === dateMs;
            });
            const totalMin = daySessions.reduce((acc, s) => acc + s.durationMinutes, 0);
            return {
                day: new Date(dateMs).toLocaleDateString('tr-TR', { weekday: 'short' }),
                minutes: totalMin,
                // Improved scale: Max of 4h or highest day + buffer
                heightPercent: 0 // calculated below
            };
        });
    }, [state.focusHistory]);

    // Calculate max minutes for dynamic scaling
    const maxMinutes = Math.max(...weeklyActivity.map(d => d.minutes), 240); // Minimum 4 hours scale
    weeklyActivity.forEach(d => {
        d.heightPercent = Math.min(100, Math.max(5, (d.minutes / maxMinutes) * 100)); // Min 5% height for visibility
    });

    const activeTasks = state.tasks.filter(t => !t.completed && t.status !== 'done');

    return (
        <div className="h-full overflow-y-auto custom-scrollbar p-6 md:p-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-6 gap-4 md:gap-6 max-w-7xl mx-auto">
                
                {/* 1. HERO WIDGET (Welcome & Brief) */}
                <Widget className="col-span-full lg:col-span-4 min-h-[220px] flex flex-col justify-between relative overflow-hidden">
                    <div className={`absolute top-0 right-0 w-[400px] h-[400px] bg-${accentColor}-500/20 rounded-full blur-[120px] -translate-y-1/2 translate-x-1/3 pointer-events-none`}></div>
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                                {new Date().toLocaleDateString('tr-TR', { weekday: 'long', month: 'long', day: 'numeric' })}
                            </span>
                        </div>
                        <h1 className="text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
                            {greeting}, <br/> <span className={`text-${accentColor}-400`}>{currentUser?.username}</span>.
                        </h1>
                    </div>
                    <div className="flex gap-4 relative z-10 mt-6">
                        <button 
                            onClick={() => logic.handleSend("[KOMUT]: Günlük brifing ver. Öncelikler, finansal durum (simüle), sağlık hedefleri.")} 
                            className="px-5 py-3 bg-white text-black rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-zinc-200 transition-colors flex items-center gap-2 shadow-lg"
                        >
                            <CloudSun size={16}/> Günlük Brifing
                        </button>
                        <button 
                            onClick={() => setActiveView('focus')}
                            className="px-5 py-3 bg-white/10 text-white border border-white/10 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-white/20 transition-colors flex items-center gap-2 backdrop-blur-md"
                        >
                            <Target size={16}/> Odaklan
                        </button>
                    </div>
                </Widget>

                {/* 2. BIO-METRICS (Rings) */}
                <Widget className="col-span-full md:col-span-2 lg:col-span-2 flex items-center justify-around bg-black/20">
                    <MetricRing label="Enerji" value={state.metrics.energy} icon={Battery} color="emerald" />
                    <MetricRing label="Odak" value={state.metrics.focus} icon={Zap} color="blue" />
                    <MetricRing label="Mod" value={state.metrics.mood} icon={Smile} color="purple" />
                </Widget>

                {/* 3. NEW WIDGETS (Finance & Wellness) */}
                <Widget className="col-span-1 md:col-span-2 lg:col-span-1 bg-[#0f0f11]">
                    <FinanceWidget value={state.metrics.finance} />
                </Widget>
                <Widget className="col-span-1 md:col-span-2 lg:col-span-1 bg-[#0f0f11]">
                    <WellnessWidget health={state.metrics.health} />
                </Widget>

                {/* 4. DEEP WORK ANALYTICS */}
                <Widget className="col-span-full md:col-span-4 lg:col-span-4 min-h-[250px] flex flex-col bg-[#0f0f11]">
                    <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
                        <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-2">
                            <BarChart3 size={16}/> Performans Analizi (7 Gün)
                        </h3>
                        <span className="text-[10px] text-zinc-500 font-mono">
                            TOPLAM: {Math.round(weeklyActivity.reduce((a,b)=>a+b.minutes,0)/60)} SAAT
                        </span>
                    </div>
                    <div className="flex items-end justify-between h-40 gap-2 mb-2">
                        {weeklyActivity.map((day, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                                <div className="w-full bg-zinc-800/50 rounded-t-lg relative flex flex-col justify-end overflow-hidden h-full group-hover:bg-zinc-800 transition-colors">
                                    <div 
                                        className="w-full bg-indigo-500/80 transition-all duration-1000 group-hover:bg-indigo-400" 
                                        style={{ height: `${day.heightPercent}%` }}
                                    ></div>
                                    <div className="absolute top-0 w-full text-center text-[9px] text-white font-bold opacity-0 group-hover:opacity-100 mt-2 transition-opacity">
                                        {day.minutes}dk
                                    </div>
                                </div>
                                <span className="text-[9px] font-bold text-zinc-500 uppercase">{day.day}</span>
                            </div>
                        ))}
                    </div>
                </Widget>

                {/* 5. ACTIVE TASKS LIST (Enhanced) */}
                <Widget className="col-span-full md:col-span-4 lg:col-span-3 min-h-[300px] flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                            <List size={16} className="text-zinc-400"/> Aktif Görevler
                        </h3>
                        <button onClick={() => setIsAddingTask(!isAddingTask)} className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors">
                            <Plus size={16}/>
                        </button>
                    </div>
                    
                    {/* Inline Task Input */}
                    {isAddingTask && (
                        <div className="mb-4 animate-in fade-in slide-in-from-top-2">
                            <div className="flex gap-2">
                                <input 
                                    value={newTaskInput}
                                    onChange={e => setNewTaskInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleAddTask()}
                                    className="flex-1 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:border-indigo-500 outline-none"
                                    placeholder="Görev adı girin..."
                                    autoFocus
                                />
                                <button onClick={handleAddTask} className="px-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-500 transition-colors">
                                    <Check size={16}/>
                                </button>
                            </div>
                        </div>
                    )}

                    <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-2">
                        {activeTasks.length === 0 && !isAddingTask && (
                            <div className="flex flex-col items-center justify-center h-full text-zinc-600 gap-2 opacity-50">
                                <Check size={32}/>
                                <span className="text-xs uppercase font-bold">Tüm Görevler Tamamlandı</span>
                            </div>
                        )}
                        {activeTasks.map(task => {
                            const progress = task.targetMinutes ? Math.min(100, (task.totalMinutesSpent / task.targetMinutes) * 100) : 0;
                            return (
                                <div key={task.id} className="group flex flex-col gap-2 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all relative overflow-hidden">
                                    <div className="flex items-center gap-4 relative z-10">
                                        <button 
                                            onClick={() => aresService.toggleTaskCompletion(task.id)}
                                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${task.completed ? 'bg-emerald-500 border-emerald-500' : 'border-zinc-600 hover:border-white'}`}
                                        >
                                            {task.completed && <Check size={12} className="text-black stroke-[3]"/>}
                                        </button>
                                        <div className="flex-1">
                                            <span className="text-sm text-zinc-200 font-medium block">{task.content}</span>
                                            <div className="flex items-center gap-2 mt-1">
                                                {task.category && <span className="text-[9px] bg-black/40 px-1.5 rounded text-zinc-500 uppercase font-bold">{task.category}</span>}
                                                <span className="text-[9px] text-zinc-500 font-mono">{Math.floor(task.totalMinutesSpent)}dk harcandı</span>
                                            </div>
                                        </div>
                                        <div className={`w-2 h-2 rounded-full ${task.priority === 'high' ? 'bg-red-500 shadow-[0_0_8px_red]' : task.priority === 'med' ? 'bg-yellow-500' : 'bg-blue-500'}`}></div>
                                    </div>
                                    
                                    {/* Task Progress Bar */}
                                    {task.targetMinutes && (
                                        <div className="w-full h-1 bg-black/40 rounded-full overflow-hidden mt-1">
                                            <div className="h-full bg-indigo-500" style={{ width: `${progress}%` }}></div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </Widget>

                {/* 6. XP / LEVEL CARD */}
                <Widget className="col-span-full md:col-span-4 lg:col-span-3 flex flex-col justify-center relative overflow-hidden bg-gradient-to-br from-indigo-900/20 to-black/40">
                    <div className="absolute top-0 right-0 p-6 opacity-20"><TrendingUp size={80} className="text-indigo-400"/></div>
                    <div className="relative z-10">
                        <span className="text-[10px] font-bold uppercase text-indigo-300 tracking-widest mb-1 block">Sistem Seviyesi</span>
                        <div className="flex items-end gap-3 mb-4">
                            <span className="text-5xl font-black text-white">{state.currentLevel}</span>
                            <span className="text-sm font-mono text-indigo-200 mb-2">/ {state.totalXP} XP</span>
                        </div>
                        <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
                            <div className="h-full bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" style={{ width: `${(state.totalXP % 500) / 5}%` }}></div>
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-3 font-mono">Sonraki Seviye: {500 - (state.totalXP % 500)} XP kaldı</p>
                    </div>
                </Widget>

                {/* 7. QUICK SHORTCUTS (Small Tiles) */}
                <div className="col-span-full grid grid-cols-2 md:grid-cols-4 gap-4">
                    <Widget onClick={() => setActiveView('journal')} className="flex items-center gap-4 hover:bg-white/5">
                        <div className="p-3 rounded-xl bg-purple-500/20 text-purple-400"><BookOpen size={20}/></div>
                        <div>
                            <span className="block text-xs font-bold text-white uppercase">Günlük</span>
                            <span className="text-[10px] text-zinc-500">Kayıt Gir</span>
                        </div>
                    </Widget>
                    <Widget onClick={() => setActiveView('vault')} className="flex items-center gap-4 hover:bg-white/5">
                        <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400"><Database size={20}/></div>
                        <div>
                            <span className="block text-xs font-bold text-white uppercase">Kasa</span>
                            <span className="text-[10px] text-zinc-500">Bilgi Bankası</span>
                        </div>
                    </Widget>
                </div>

            </div>
        </div>
    );
};

export default DashboardView;
