
import React, { useState } from 'react';
import { AresState, JournalEntry } from '../../../types/ares';
import { Smile, Frown, Meh, Save, BookOpen, Clock, Mic, MicOff } from 'lucide-react';
import { aresService } from '../../../services/aresService';
import { audioService } from '../../../services/audioService';
import { useSpeech } from '../../../hooks/useSpeech';

interface JournalViewProps {
    state: AresState;
    logic: any;
}

const JournalView: React.FC<JournalViewProps> = ({ state, logic }) => {
    const [entry, setEntry] = useState('');
    const [mood, setMood] = useState<JournalEntry['mood']>('good');

    // Speech Hook Integration
    const { isRecording, toggleMic } = useSpeech({
        language: 'tr',
        onInput: (text) => setEntry(prev => prev + ' ' + text),
        soundEnabled: true
    });

    const handleSave = () => {
        if (!entry.trim()) return;
        aresService.addJournalEntry(entry, mood, ['daily']);
        setEntry('');
        audioService.playSuccess();
        
        // AI Reflection Trigger
        if (logic && logic.handleSend) {
            logic.handleSend(`[JOURNAL ENTRY LOGGED]\nMood: ${mood}\nContent: "${entry}"\n\nBu girişi analiz et ve bana kısa, içgörülü bir psikolojik yansıma ver.`);
        }
    };

    return (
        <div className="flex h-full gap-6 p-6 md:p-8 animate-in fade-in slide-in-from-right-4">
            
            {/* INPUT AREA */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
                <div className="bg-[#0c0c0e]/80 backdrop-blur-xl border border-white/5 rounded-3xl p-6 flex flex-col gap-4 shadow-xl h-full relative overflow-hidden">
                    
                    <div className="flex justify-between items-center border-b border-white/5 pb-4">
                        <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                            <BookOpen size={16} className="text-purple-400"/> Günlük Kaydı
                        </h3>
                        <div className="flex gap-1 bg-black/20 p-1 rounded-lg border border-white/5">
                            {(['terrible', 'bad', 'neutral', 'good', 'great'] as const).map(m => (
                                <button 
                                    key={m} 
                                    onClick={() => setMood(m)}
                                    className={`p-2 rounded-md transition-all ${mood === m ? 'bg-purple-600 text-white shadow-lg' : 'text-zinc-600 hover:text-zinc-300 hover:bg-white/5'}`}
                                    title={m}
                                >
                                    {m === 'great' || m === 'good' ? <Smile size={16}/> : m === 'terrible' || m === 'bad' ? <Frown size={16}/> : <Meh size={16}/>}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="relative flex-1">
                        <textarea 
                            value={entry}
                            onChange={e => setEntry(e.target.value)}
                            placeholder="Zihninden geçenleri serbest bırak..."
                            className="w-full h-full bg-transparent border-none text-sm text-zinc-300 placeholder:text-zinc-700 outline-none resize-none font-mono leading-relaxed p-0"
                        />
                        {/* Mic Button Floating */}
                        <button 
                            onClick={toggleMic}
                            className={`absolute bottom-0 right-0 p-3 rounded-full transition-all duration-300 shadow-lg ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-white/10 hover:bg-white/20 text-zinc-400 hover:text-white'}`}
                        >
                            {isRecording ? <MicOff size={18}/> : <Mic size={18}/>}
                        </button>
                    </div>
                    
                    <div className="flex justify-end pt-4 border-t border-white/5">
                        <button 
                            onClick={handleSave} 
                            disabled={!entry.trim()}
                            className="px-6 py-3 bg-white text-black rounded-xl font-bold uppercase text-xs tracking-widest hover:bg-zinc-200 transition-all flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_20px_rgba(255,255,255,0.2)]"
                        >
                            <Save size={14}/> Kaydet & Analiz Et
                        </button>
                    </div>
                </div>
            </div>

            {/* HISTORY SIDEBAR (Hidden on mobile) */}
            <div className="w-80 hidden lg:flex flex-col gap-4 bg-[#0c0c0e]/60 backdrop-blur-md border border-white/5 rounded-3xl p-6 overflow-hidden">
                <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-1">Geçmiş Kayıtlar</h3>
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                    {state.journal.length === 0 && <p className="text-zinc-700 text-xs italic px-1">Henüz kayıt yok.</p>}
                    {state.journal.map(entry => (
                        <div key={entry.id} className="bg-black/20 border border-white/5 rounded-xl p-4 hover:bg-white/5 transition-colors group cursor-pointer">
                            <div className="flex justify-between items-start mb-2">
                                <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                                    <Clock size={10}/> {new Date(entry.date).toLocaleDateString()}
                                </span>
                                <span className={`text-[9px] uppercase font-bold px-2 py-0.5 rounded bg-white/5 ${
                                    entry.mood === 'great' || entry.mood === 'good' ? 'text-emerald-400' : 
                                    entry.mood === 'terrible' || entry.mood === 'bad' ? 'text-red-400' : 'text-zinc-400'
                                }`}>
                                    {entry.mood}
                                </span>
                            </div>
                            <p className="text-xs text-zinc-300 leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all">{entry.content}</p>
                        </div>
                    ))}
                </div>
            </div>

        </div>
    );
};

export default JournalView;
