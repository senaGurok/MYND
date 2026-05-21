
import React, { useState, useRef, useEffect } from 'react';
import { X, Zap, ArrowRight, BrainCircuit, Volume2, VolumeX, Crown, Shield, Activity, Headphones, Radio, Wind, CloudRain, Flame, Waves, Disc, Sliders, Play, Pause, ExternalLink, Settings, Plus, Star, Trash2, Cpu, Music, Coffee, Moon, Sun, Heart, Compass, Users, Sparkles, BookOpen } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { TUNA_ARES_PROMPTS, XSTANA_ARES_PROMPTS, GENERAL_ARES_PROMPTS } from '../../../constants';
import { audioService } from '../../../services/audioService';
import { authService } from '../../../services/authService';

// --- DYNAMIC MODE GENERATOR ---
export const getAresModes = (userType: 'tuna' | 'xstana' | 'general') => {
    if (userType === 'xstana') {
        return [
            { id: 'STRATEGY', label: 'Architect', icon: Crown, color: 'amber', prompt: XSTANA_ARES_PROMPTS.STRATEGY, desc: 'Sistem Manipülasyonu' },
            { id: 'PSYCH', label: 'Core Dump', icon: Terminal, color: 'red', prompt: XSTANA_ARES_PROMPTS.PSYCH, desc: 'Zihinsel Debug' },
            { id: 'SOCIAL', label: 'Social Eng.', icon: Users, color: 'zinc', prompt: XSTANA_ARES_PROMPTS.SOCIAL, desc: 'İnsan API Analizi' }
        ];
    }
    if (userType === 'tuna') {
        return [
            { id: 'STRATEGY', label: 'Planlama', icon: Compass, color: 'blue', prompt: TUNA_ARES_PROMPTS.STRATEGY, desc: 'Stratejik Yönetim' },
            { id: 'PSYCH', label: 'Rehberlik', icon: Heart, color: 'purple', prompt: TUNA_ARES_PROMPTS.PSYCH, desc: 'Denge & Farkındalık' },
            { id: 'REDPILL', label: 'Sosyal', icon: Flame, color: 'emerald', prompt: TUNA_ARES_PROMPTS.REDPILL, desc: 'İletişim Dinamikleri' }
        ];
    }
    // GENERAL / SENA
    return [
        { id: 'STRATEGY', label: 'Strateji', icon: Compass, color: 'emerald', prompt: GENERAL_ARES_PROMPTS.STRATEGY, desc: 'Plan & Verimlilik' },
        { id: 'PSYCH', label: 'İçsel Denge', icon: Sparkles, color: 'purple', prompt: GENERAL_ARES_PROMPTS.PSYCH, desc: 'Huzur & Farkındalık' },
        { id: 'SOCIAL', label: 'İletişim', icon: MessageCircle, color: 'blue', prompt: GENERAL_ARES_PROMPTS.SOCIAL, desc: 'Empati & İlişkiler' }
    ];
};

const MessageCircle = ({size, className}: any) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>;
const Terminal = ({size, className}: any) => <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/></svg>;

// --- TACTICAL UPLINK (CHAT SIDEBAR) ---
export const TacticalUplink = ({ isOpen, onClose, store, logic, activeMode, setActiveMode, setConfig }: any) => {
    const scrollRef = useRef<HTMLDivElement>(null);
    const currentUser = authService.getCurrentUser();
    
    // Determine User Type
    const userType = (currentUser?.username === 'Tuna') ? 'tuna' : (currentUser?.username.toLowerCase() === 'xstana' ? 'xstana' : 'general');
    const modes = getAresModes(userType);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [store.currentSession?.messages, logic.isStreaming, isOpen]);

    const handleModeChange = (modeId: string) => {
        setActiveMode(modeId);
        const mode = modes.find(m => m.id === modeId);
        if (mode && setConfig) {
            setConfig((prev: any) => ({ ...prev, customSystemInstruction: mode.prompt }));
            audioService.playClick();
        }
    };

    const activeModeDef = modes.find(m => m.id === activeMode) || modes[0];

    return (
        <div className={`absolute top-0 right-0 bottom-0 w-[400px] bg-[#0c0c0e]/95 backdrop-blur-2xl border-l border-white/10 shadow-2xl transition-transform duration-300 transform ${isOpen ? 'translate-x-0' : 'translate-x-full'} flex flex-col z-[100000]`}>
            {/* Header */}
            <div className="flex flex-col border-b border-white/5 bg-black/40">
                <div className="h-14 flex items-center justify-between px-6">
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-400 flex items-center gap-2">
                        <Zap size={14} className={`text-${activeModeDef.color}-500`}/> Yaşam Asistanı
                    </span>
                    <button onClick={onClose} className="text-zinc-500 hover:text-white"><X size={18}/></button>
                </div>
                {/* Mode Switcher */}
                <div className="px-6 pb-4">
                    <div className="flex bg-black/60 p-1 rounded-lg border border-white/5">
                        {modes.map(mode => {
                            const isActive = activeMode === mode.id;
                            const Icon = mode.icon;
                            return (
                                <button
                                    key={mode.id}
                                    onClick={() => handleModeChange(mode.id)}
                                    className={`flex-1 flex flex-col items-center gap-1 py-2 rounded-md transition-all ${isActive ? `bg-${mode.color}-900/30 text-${mode.color}-400 border border-${mode.color}-500/30` : 'text-zinc-600 hover:text-zinc-400 hover:bg-white/5'}`}
                                >
                                    <Icon size={14} />
                                    <span className="text-[9px] font-bold uppercase">{mode.label}</span>
                                </button>
                            )
                        })}
                    </div>
                    <div className={`mt-2 text-[9px] text-center text-${activeModeDef.color}-500/80 font-mono`}>
                        [{activeModeDef.desc.toUpperCase()}]
                    </div>
                </div>
            </div>
            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-gradient-to-b from-transparent to-black/20" ref={scrollRef}>
                {store.currentSession?.messages.slice(-15).map((msg: any, idx: number) => (
                    <div key={idx} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                        <div className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-zinc-800 text-white' : `bg-${activeModeDef.color}-900/10 text-zinc-300 border border-${activeModeDef.color}-500/20`}`}>
                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                    </div>
                ))}
                {logic.isStreaming && <div className="text-[10px] text-zinc-500 animate-pulse pl-4 flex items-center gap-2"><BrainCircuit size={10}/> Düşünüyor...</div>}
            </div>
            {/* Input */}
            <div className="p-4 border-t border-white/5 bg-black/60">
                <div className="relative">
                    <input 
                        value={logic.inputValue}
                        onChange={(e: any) => logic.setInputValue(e.target.value)}
                        onKeyDown={(e: any) => e.key === 'Enter' && !e.shiftKey && logic.handleSend()}
                        placeholder={`Soru sor veya talimat ver (${activeModeDef.label})...`}
                        className={`w-full bg-[#050505] border border-white/10 rounded-xl py-3 pl-4 pr-10 text-xs text-white focus:border-${activeModeDef.color}-500 outline-none transition-colors placeholder:text-zinc-700`}
                        autoFocus={isOpen}
                    />
                    <button onClick={() => logic.handleSend()} className={`absolute right-2 top-2 p-1.5 bg-${activeModeDef.color}-600 text-white rounded-lg hover:scale-105 transition-transform`}>
                        <ArrowRight size={12}/>
                    </button>
                </div>
            </div>
        </div>
    );
};

// --- NEURAL SOUNDSCAPE (ADVANCED AUDIO MIXER) ---
// FIXED: Updated iframe logic with user-provided sample and reliable IDs
export const SonicLab = ({ onClose }: { onClose: () => void }) => {
    // --- STATE ---
    const [noiseType, setNoiseType] = useState<'brown' | 'pink' | 'white' | 'none'>('none');
    const [binauralType, setBinauralType] = useState<'focus' | 'relax' | 'none'>('none');
    const [noiseVol, setNoiseVol] = useState(0.5);
    const [noiseDepth, setNoiseDepth] = useState(0.8);
    const [binauralVol, setBinauralVol] = useState(0.3);
    
    // Default to the User's Provided Working Video
    const [activeVideoId, setActiveVideoId] = useState<string | null>('RG2IK8oRZNA'); 
    const [customVideoUrl, setCustomVideoUrl] = useState('');
    const [isVideoPlaying, setIsVideoPlaying] = useState(false);
    
    // Playlist State
    const [favorites, setFavorites] = useState<string[]>(() => {
        const saved = localStorage.getItem('ares_sound_favorites');
        return saved ? JSON.parse(saved) : [];
    });
    const [customTracks, setCustomTracks] = useState<{id: string, label: string}[]>(() => {
        const saved = localStorage.getItem('ares_custom_tracks');
        return saved ? JSON.parse(saved) : [];
    });

    // --- RELIABLE EMBED-FRIENDLY LIBRARY ---
    const DEFAULT_PRESETS = [
        // 1. CONFIRMED WORKING (User Provided & Reliable Channels)
        { id: 'RG2IK8oRZNA', label: 'ADHD Relief (Tested)', cat: 'Odak', icon: BrainCircuit },
        { id: 'jfKfPfyJRdk', label: 'Lofi Girl - Radio', cat: 'Müzik', icon: Headphones },
        { id: '4xDzrJKXOOY', label: 'Synthwave Radio', cat: 'Müzik', icon: Radio },
        { id: '5qap5aO4i9A', label: 'Lofi Sleep/Chill', cat: 'Müzik', icon: Moon },
        
        // 2. AMBIENT & DARK
        { id: 'S4x3v7N_Xy8', label: 'Dark Ambient Focus', cat: 'Atmosfer', icon: CloudRain },
        { id: 'M73x3O7dbmE', label: 'Classical Study', cat: 'Klasik', icon: Activity },
        { id: '91s8eK7586Y', label: 'Hyperfocus Tools', cat: 'Odak', icon: Zap },
        
        // 3. NATURE
        { id: 'eKFTSSKCzWA', label: 'Rainy Night Coffee', cat: 'Doğa', icon: Coffee },
        { id: 'q76bMs-NwRk', label: 'Heavy Rain Window', cat: 'Doğa', icon: Wind },
    ];

    // --- EFFECTS ---
    useEffect(() => {
        if (noiseType !== 'none') {
            audioService.playNoise(noiseType, noiseVol, noiseDepth);
        } else {
            audioService.stopNoise();
        }
    }, [noiseType]);

    useEffect(() => {
        audioService.updateNoise(noiseVol, noiseDepth);
    }, [noiseVol, noiseDepth]);

    useEffect(() => {
        if (binauralType === 'focus') audioService.playBinaural(200, 40, binauralVol);
        else if (binauralType === 'relax') audioService.playBinaural(200, 6, binauralVol);
        else audioService.stopBinaural();
    }, [binauralType]);

    useEffect(() => {
        audioService.setBinauralVolume(binauralVol);
    }, [binauralVol]);

    // Save Logic
    useEffect(() => { localStorage.setItem('ares_sound_favorites', JSON.stringify(favorites)); }, [favorites]);
    useEffect(() => { localStorage.setItem('ares_custom_tracks', JSON.stringify(customTracks)); }, [customTracks]);

    // --- HELPERS ---
    const toggleFavorite = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (favorites.includes(id)) setFavorites(prev => prev.filter(f => f !== id));
        else setFavorites(prev => [id, ...prev]);
    };

    const addCustomTrack = () => {
        if (!customVideoUrl) return;
        try {
            let id = '';
            if (customVideoUrl.includes('youtu.be/')) id = customVideoUrl.split('youtu.be/')[1].split('?')[0];
            else if (customVideoUrl.includes('v=')) id = customVideoUrl.split('v=')[1].split('&')[0];
            else id = customVideoUrl;

            if (id.length < 5) throw new Error("Invalid ID");

            const newTrack = { id, label: `Custom Track (${id.slice(0,4)}...)` };
            setCustomTracks(prev => [newTrack, ...prev]);
            setCustomVideoUrl('');
            setActiveVideoId(id);
            setIsVideoPlaying(true);
        } catch (e) {
            alert("Geçersiz YouTube Linki. Lütfen ID veya tam URL girin.");
        }
    };

    const removeCustomTrack = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        setCustomTracks(prev => prev.filter(t => t.id !== id));
    };

    const combinedList = [
        ...customTracks.map(t => ({ ...t, cat: 'Özel', icon: Disc })),
        ...DEFAULT_PRESETS
    ].sort((a, b) => {
        const aFav = favorites.includes(a.id) ? 1 : 0;
        const bFav = favorites.includes(b.id) ? 1 : 0;
        return bFav - aFav;
    });

    return (
        <div className="fixed inset-0 z-[100000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-300">
            <div className="w-full max-w-4xl bg-[#0c0c0e]/95 border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col h-[80vh] backdrop-blur-3xl ring-1 ring-white/5">
                
                {/* HEADER */}
                <div className="h-16 border-b border-white/5 flex items-center justify-between px-6 bg-white/[0.02]">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-300 border border-indigo-500/20">
                            <Activity size={20}/>
                        </div>
                        <div>
                            <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white">Neural Soundscape</h3>
                            <p className="text-[10px] text-zinc-500 font-mono">Psiko-Akustik Sentez Motoru v2.1</p>
                        </div>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-zinc-500 hover:text-white transition-colors"><X size={20}/></button>
                </div>

                {/* MAIN CONTENT - 3 COLUMNS */}
                <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/5 overflow-hidden">
                    
                    {/* COL 1: SIGNAL GENERATOR */}
                    <div className="p-6 space-y-8 bg-gradient-to-b from-white/[0.02] to-transparent overflow-y-auto">
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-2 tracking-widest"><Radio size={12}/> Gürültü Sentezi</h4>
                            <div className="grid grid-cols-3 gap-2">
                                {['brown', 'pink', 'white'].map((t) => (
                                    <button 
                                        key={t}
                                        onClick={() => setNoiseType(t === noiseType ? 'none' : t as any)}
                                        className={`py-3 rounded-xl border text-[10px] font-bold uppercase transition-all ${noiseType === t ? 'bg-amber-600 border-amber-500 text-white shadow-lg' : 'bg-black/40 border-white/10 text-zinc-500 hover:text-white'}`}
                                    >
                                        {t}
                                    </button>
                                ))}
                            </div>
                            {noiseType !== 'none' && (
                                <div className="space-y-4 animate-in fade-in bg-black/20 p-4 rounded-xl border border-white/5">
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[9px] text-zinc-500 uppercase font-bold"><span>Güç</span><span>{Math.round(noiseVol * 100)}%</span></div>
                                        <input type="range" min="0" max="1" step="0.05" value={noiseVol} onChange={e => setNoiseVol(parseFloat(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-amber-500"/>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-[9px] text-zinc-500 uppercase font-bold"><span>Derinlik</span><span>{Math.round(noiseDepth * 100)}%</span></div>
                                        <input type="range" min="0" max="1" step="0.05" value={noiseDepth} onChange={e => setNoiseDepth(parseFloat(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-cyan-500"/>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="space-y-4 pt-6 border-t border-white/5">
                            <h4 className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-2 tracking-widest"><BrainCircuit size={12}/> Binaural Katman</h4>
                            <div className="grid grid-cols-2 gap-2">
                                <button 
                                    onClick={() => setBinauralType(binauralType === 'focus' ? 'none' : 'focus')}
                                    className={`py-3 rounded-xl border text-[10px] font-bold uppercase transition-all ${binauralType === 'focus' ? 'bg-indigo-600 border-indigo-500 text-white shadow-lg' : 'bg-black/40 border-white/10 text-zinc-500 hover:text-white'}`}
                                >
                                    Gamma (40Hz)
                                    <span className="block text-[8px] opacity-60 font-normal normal-case">Odaklanma</span>
                                </button>
                                <button 
                                    onClick={() => setBinauralType(binauralType === 'relax' ? 'none' : 'relax')}
                                    className={`py-3 rounded-xl border text-[10px] font-bold uppercase transition-all ${binauralType === 'relax' ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg' : 'bg-black/40 border-white/10 text-zinc-500 hover:text-white'}`}
                                >
                                    Theta (6Hz)
                                    <span className="block text-[8px] opacity-60 font-normal normal-case">Rahatlama</span>
                                </button>
                            </div>
                            {binauralType !== 'none' && (
                                <div className="space-y-2 animate-in fade-in bg-black/20 p-4 rounded-xl border border-white/5">
                                    <div className="flex justify-between text-[9px] text-zinc-500 uppercase font-bold"><span>Yoğunluk</span><span>{Math.round(binauralVol * 100)}%</span></div>
                                    <input type="range" min="0" max="1" step="0.05" value={binauralVol} onChange={e => setBinauralVol(parseFloat(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-indigo-500"/>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* COL 2: STREAM DECK */}
                    <div className="p-6 bg-white/[0.01] flex flex-col min-h-0">
                        <div className="flex justify-between items-center mb-4">
                            <h4 className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-2 tracking-widest"><Disc size={12}/> Akış Kütüphanesi</h4>
                            <div className="text-[9px] text-zinc-600">{combinedList.length} Tracks</div>
                        </div>
                        
                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                            {combinedList.map(track => {
                                const isFav = favorites.includes(track.id);
                                const isCustom = customTracks.some(t => t.id === track.id);
                                return (
                                    <button
                                        key={track.id}
                                        onClick={() => { setActiveVideoId(track.id); setIsVideoPlaying(true); }}
                                        className={`w-full p-3 rounded-xl border flex items-center gap-3 transition-all group relative ${activeVideoId === track.id ? 'bg-white/10 border-white/20 text-white' : 'bg-transparent border-white/5 text-zinc-500 hover:bg-white/5 hover:text-zinc-300'}`}
                                    >
                                        <div className={`p-2 rounded-lg ${activeVideoId === track.id ? 'bg-indigo-500 text-white' : 'bg-black text-zinc-600'}`}>
                                            <track.icon size={14}/>
                                        </div>
                                        <div className="text-left flex-1 min-w-0">
                                            <div className="text-[10px] font-bold uppercase truncate pr-4">{track.label}</div>
                                            <div className="text-[8px] opacity-60">{track.cat}</div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2">
                                            {isCustom && (
                                                <div onClick={(e) => removeCustomTrack(track.id, e)} className="p-1.5 hover:bg-red-500/20 hover:text-red-400 rounded transition-colors">
                                                    <Trash2 size={12}/>
                                                </div>
                                            )}
                                            <div onClick={(e) => toggleFavorite(track.id, e)} className={`p-1.5 rounded transition-colors hover:text-yellow-400 ${isFav ? 'text-yellow-400' : 'text-zinc-700'}`}>
                                                <Star size={12} fill={isFav ? "currentColor" : "none"}/>
                                            </div>
                                        </div>

                                        {activeVideoId === track.id && isVideoPlaying && (
                                            <div className="absolute right-3 bottom-3 flex gap-0.5 items-end h-3 pointer-events-none opacity-50">
                                                <div className="w-0.5 h-full bg-indigo-400 animate-[bounce_1s_infinite]"></div>
                                                <div className="w-0.5 h-2 bg-indigo-400 animate-[bounce_1.2s_infinite]"></div>
                                                <div className="w-0.5 h-full bg-indigo-400 animate-[bounce_0.8s_infinite]"></div>
                                            </div>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                        
                        <div className="pt-4 border-t border-white/5 mt-4 space-y-2">
                            <label className="text-[9px] font-bold text-zinc-500 uppercase block">Özel Bağlantı Ekle</label>
                            <div className="flex gap-2">
                                <input 
                                    value={customVideoUrl}
                                    onChange={e => setCustomVideoUrl(e.target.value)}
                                    placeholder="YouTube URL..."
                                    className="flex-1 bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-[10px] text-white focus:border-indigo-500 outline-none"
                                />
                                <button onClick={addCustomTrack} disabled={!customVideoUrl} className="p-2 bg-white/10 hover:bg-white/20 rounded-lg text-white disabled:opacity-50 transition-colors"><Plus size={14}/></button>
                            </div>
                            <p className="text-[8px] text-zinc-600">İpucu: Telif hakkı olmayan videolar tercih edin.</p>
                        </div>
                    </div>

                    {/* COL 3: PLAYER */}
                    <div className="p-6 flex flex-col relative overflow-hidden">
                        <div className="absolute inset-0 opacity-20 grayscale mix-blend-screen bg-black">
                            {activeVideoId && (
                                <iframe 
                                    key={activeVideoId} // Force remount on ID change
                                    width="100%" 
                                    height="100%" 
                                    src={`https://www.youtube.com/embed/${activeVideoId}?autoplay=${isVideoPlaying ? 1 : 0}&mute=0&controls=1&origin=${window.location.origin}&rel=0&showinfo=0&iv_load_policy=3`}
                                    title="SonicLab Audio"
                                    frameBorder="0"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                    className="w-full h-full object-cover"
                                ></iframe>
                            )}
                        </div>
                        
                        <div className="relative z-10 flex-1 flex flex-col justify-end pointer-events-none">
                            <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-6 shadow-2xl pointer-events-auto">
                                <div className="flex items-center justify-between mb-4">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-3 h-3 rounded-full ${isVideoPlaying ? 'bg-red-500 animate-pulse' : 'bg-zinc-700'}`}></div>
                                        <span className="text-xs font-bold text-white tracking-widest uppercase">
                                            {isVideoPlaying ? 'AKTARIM AKTİF' : 'BEKLEMEDE'}
                                        </span>
                                    </div>
                                    <span className="text-[9px] font-mono text-zinc-500">{activeVideoId}</span>
                                </div>

                                <div className="flex justify-center gap-6">
                                    <button 
                                        onClick={() => setIsVideoPlaying(!isVideoPlaying)}
                                        className={`w-16 h-16 rounded-full flex items-center justify-center transition-all ${isVideoPlaying ? 'bg-white text-black shadow-[0_0_30px_white]' : 'bg-white/10 text-white hover:bg-white/20'}`}
                                    >
                                        {isVideoPlaying ? <Pause size={24} fill="currentColor"/> : <Play size={28} fill="currentColor" className="ml-1"/>}
                                    </button>
                                </div>
                                <div className="mt-4 text-[8px] text-center text-zinc-600">
                                    Video açılmazsa tarayıcı ayarlarından (3. taraf çerezler) kaynaklanabilir.
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export const NeuroAudioPlayer = ({ activeModeColor, isActive, onOpenLab }: { activeModeColor: string, isActive: boolean, onOpenLab: () => void }) => {
    return (
        <button 
            onClick={onOpenLab}
            className={`
                group flex items-center gap-4 bg-[#0c0c0e]/60 border border-white/10 p-2 pr-6 rounded-full backdrop-blur-md transition-all hover:border-white/20 hover:scale-105 active:scale-95 shadow-lg
            `}
        >
            <div className={`w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-zinc-400 group-hover:text-white group-hover:bg-white/10 transition-colors`}>
                <Headphones size={18}/>
            </div>
            <div className="flex flex-col text-left">
                <span className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider group-hover:text-zinc-400">Neural Soundscape</span>
                <span className={`text-[10px] font-bold uppercase text-white flex items-center gap-2`}>
                    Ses Kontrolü <Sliders size={10} className="text-zinc-500"/>
                </span>
            </div>
        </button>
    );
};
