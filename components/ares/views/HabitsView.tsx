
import React, { useMemo } from 'react';
import { AresState } from '../../../types/ares';
import { Check, Activity, Flame } from 'lucide-react';
import { aresService } from '../../../services/aresService';
import { audioService } from '../../../services/audioService';

interface HabitsViewProps {
    state: AresState;
}

const HabitsView: React.FC<HabitsViewProps> = ({ state }) => {
    
    const toggle = (id: string) => {
        aresService.toggleHabit(id);
        audioService.playClick();
    };

    // GENERATE HEATMAP FROM REAL FOCUS HISTORY
    const heatmapData = useMemo(() => {
        // Map timestamps to intensities (minutes worked)
        const activityMap = new Map<string, number>();
        state.focusHistory.forEach(session => {
            const dateStr = new Date(session.timestamp).toDateString();
            const current = activityMap.get(dateStr) || 0;
            activityMap.set(dateStr, current + session.durationMinutes);
        });

        // Generate last 365 days
        const days = [];
        const now = new Date();
        for (let i = 0; i < 365; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() - (364 - i));
            
            const minutes = activityMap.get(date.toDateString()) || 0;
            
            // Determine intensity level (0-4)
            let intensity = 0;
            if (minutes > 0) intensity = 1;
            if (minutes > 30) intensity = 2;
            if (minutes > 60) intensity = 3;
            if (minutes > 120) intensity = 4;

            days.push({ date, intensity, minutes });
        }
        return days;
    }, [state.focusHistory]);

    const getIntensityColor = (level: number) => {
        switch(level) {
            case 1: return 'bg-emerald-900/40';
            case 2: return 'bg-emerald-700/60';
            case 3: return 'bg-emerald-500';
            case 4: return 'bg-emerald-300';
            default: return 'bg-white/5';
        }
    };

    return (
        <div className="flex flex-col h-full p-8 animate-in fade-in slide-in-from-right-4 overflow-y-auto custom-scrollbar">
            
            {/* Header Stats */}
            <div className="flex gap-4 mb-8">
                <div className="flex-1 bg-gradient-to-br from-emerald-900/20 to-black border border-emerald-500/20 rounded-2xl p-6 relative overflow-hidden">
                    <div className="relative z-10">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-2">
                            <Flame size={12}/> Günlük Momentum
                        </span>
                        <div className="text-3xl font-black text-white mt-2">
                            {state.habits.filter(h => h.completed).length}/{state.habits.length}
                        </div>
                    </div>
                    <div className="absolute right-0 top-0 p-4 opacity-10 text-emerald-500"><Activity size={64}/></div>
                </div>
            </div>

            {/* Habits Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {state.habits.map(habit => (
                    <button 
                        key={habit.id}
                        onClick={() => toggle(habit.id)}
                        className={`
                            p-5 rounded-2xl border transition-all flex flex-col gap-3 group relative overflow-hidden text-left
                            ${habit.completed 
                                ? 'bg-emerald-900/10 border-emerald-500/50 shadow-[0_0_20px_rgba(16,185,129,0.1)]' 
                                : 'bg-[#0c0c0e] border-white/5 hover:border-white/10 hover:bg-white/5'
                            }
                        `}
                    >
                        <div className="flex justify-between items-start z-10 relative w-full">
                            <span className={`text-xs font-bold uppercase tracking-wide ${habit.completed ? 'text-white' : 'text-zinc-400'}`}>
                                {habit.label}
                            </span>
                            <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${habit.completed ? 'bg-emerald-500 border-emerald-500 text-black' : 'border-zinc-700 bg-black'}`}>
                                {habit.completed && <Check size={14} strokeWidth={4}/>}
                            </div>
                        </div>
                        
                        <div className="z-10 relative mt-auto pt-2 border-t border-white/5 w-full flex justify-between items-center">
                            <span className="text-[9px] font-mono text-zinc-500 flex items-center gap-1">
                                <Flame size={10} className={habit.completed ? 'text-orange-500' : 'text-zinc-600'}/> 
                                {habit.streak} GÜN SERİSİ
                            </span>
                            {habit.category && (
                                <span className="text-[8px] font-bold text-zinc-600 uppercase bg-white/5 px-1.5 py-0.5 rounded">
                                    {habit.category}
                                </span>
                            )}
                        </div>

                        {habit.completed && <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none"></div>}
                    </button>
                ))}
            </div>
            
            {/* MATRIX VISUALIZER */}
            <div className="bg-[#0c0c0e] border border-white/5 rounded-3xl p-6 overflow-hidden">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                        <Activity size={12}/> Focus Consistency (Yearly)
                    </h3>
                    <div className="flex gap-1 text-[8px] text-zinc-600 uppercase font-bold items-center">
                        Low <div className="w-2 h-2 bg-white/5 rounded-sm"></div>
                        <div className="w-2 h-2 bg-emerald-900/40 rounded-sm"></div>
                        <div className="w-2 h-2 bg-emerald-500 rounded-sm"></div> High
                    </div>
                </div>
                
                {/* CSS Grid for Heatmap */}
                <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-none opacity-80 hover:opacity-100 transition-opacity" style={{ direction: 'rtl' }}>
                    {Array.from({ length: 52 }).map((_, weekIndex) => (
                        <div key={weekIndex} className="grid grid-rows-7 gap-1">
                            {Array.from({ length: 7 }).map((_, dayIndex) => {
                                const dayData = heatmapData[weekIndex * 7 + dayIndex];
                                return (
                                    <div 
                                        key={dayIndex} 
                                        className={`w-2.5 h-2.5 rounded-sm ${getIntensityColor(dayData?.intensity || 0)}`}
                                        title={`${dayData?.date.toLocaleDateString()}: ${dayData?.minutes || 0} mins`}
                                    ></div>
                                )
                            })}
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default HabitsView;
