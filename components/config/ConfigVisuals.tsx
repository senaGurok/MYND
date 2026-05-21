
import React, { useState } from 'react';
import { ThemePreset, FontFamily, BubbleStyle, InputStyle, ButtonStyle, AVAILABLE_FONTS, Language, VoiceName } from '../../types';
import { Palette, Type, MessageSquare, Volume2, Activity, Terminal, BoxSelect, Square, Eye, Layout, MousePointer2, Play } from 'lucide-react';
import { audioService } from '../../services/audioService';
import { settingsService } from '../../services/settingsService';
import { authService } from '../../services/authService'; // ADDED
import { useTheme } from '../../contexts/ThemeContext'; 
import { getTranslation } from '../../services/translationService';

interface ConfigVisualsProps {
    isSena: boolean;
    setGhostMode: (v: boolean) => void;
    isGhostMode: boolean;
}

const THEME_GROUPS = {
    'Essential': ['main', 'minimal', 'designer', 'paper', 'zen'],
    'Dark/Cyber': ['cyberpunk', 'hacker', 'terminal', 'matrix', 'glitch'],
    'Atmosphere': ['midnight', 'obsidian', 'glass', 'ocean', 'mountain'],
    'Vibrant': ['rose', 'aurora', 'biolume', 'sunset', 'synthwave']
};

const BUBBLE_OPTS: {id: BubbleStyle, label: string, desc: string}[] = [
    { id: 'modern', label: 'Modern', desc: 'Smooth, standard curvature' },
    { id: 'glass', label: 'Glass', desc: 'Frosted blur aesthetic' },
    { id: 'neon', label: 'Neon', desc: 'High contrast glow' },
    { id: 'retro', label: 'Retro', desc: 'Pixelated terminal' },
    { id: 'liquid', label: 'Liquid', desc: 'Organic morphing shapes' },
    { id: 'comic', label: 'Comic', desc: 'Bold outlines & pop art' },
    { id: 'cyber', label: 'Cyber', desc: 'Angled sci-fi cuts' },
    { id: 'glitch', label: 'Glitch', desc: 'Distorted signal effect' },
    { id: 'minimal', label: 'Minimal', desc: 'Clean, text-focused' },
    { id: 'chat_app', label: 'Messenger', desc: 'Classic chat tails' },
    { id: 'futuristic', label: 'HUD', desc: 'Heads-up display' },
];

const INPUT_OPTS: {id: InputStyle, label: string, desc: string}[] = [
    { id: 'modern', label: 'Modern Blur', desc: 'Frosted glass capsule' },
    { id: 'classic', label: 'Classic Box', desc: 'Standard input field' },
    { id: 'glass', label: 'Aeroglass', desc: 'High transparency' },
    { id: 'gaming', label: 'Gaming HUD', desc: 'RGB accents, sharp' },
    { id: 'structure', label: 'Structure', desc: 'Architectural grid' },
    { id: 'fluid', label: 'Liquid Morph', desc: 'Soft, dynamic radius' },
    { id: 'mechanical', label: 'Mechanical', desc: 'Industrial metal' },
    { id: 'focus', label: 'Zen Focus', desc: 'Distraction free' },
    { id: 'brutalist', label: 'Brutalist', desc: 'Raw, heavy borders' },
    { id: 'terminal', label: 'Terminal', desc: 'Command line prompt' },
    { id: 'void', label: 'Void Text', desc: 'Floating text only' },
    { id: 'pill', label: 'Capsule', desc: 'Fully rounded pill' },
    { id: 'neon', label: 'Cyber Neon', desc: 'Cyberpunk glow' },
    { id: 'paper', label: 'Paper', desc: 'Serif typewriter' },
    { id: 'luxury', label: 'Luxury', desc: 'Gold accents & serif' },
];

const BTN_OPTS: {id: ButtonStyle, label: string}[] = [
    { id: 'minimal', label: 'Minimal' },
    { id: 'solid', label: 'Solid' },
    { id: 'outline', label: 'Outline' },
    { id: 'soft', label: 'Soft' },
    { id: 'retro', label: 'Retro' },
    { id: 'glow', label: 'Glow' },
    { id: 'glass', label: 'Glass' },
    { id: 'skeuomorphic', label: '3D' },
    { id: 'neuromorphic', label: 'Soft UI' },
    { id: 'cyber_grid', label: 'Grid' },
    { id: 'tactile', label: 'Tactile' },
    { id: 'liquid', label: 'Liquid' },
];

// Reusable Section Header
const SectionHeader = ({ icon: Icon, title, desc, action }: any) => (
    <div className="flex justify-between items-end mb-6 border-b border-white/5 pb-4">
        <div className="flex items-center gap-4">
            <div className="p-3 bg-white/5 rounded-2xl text-zinc-400 border border-white/5 shadow-inner">
                <Icon size={24} strokeWidth={1.5} />
            </div>
            <div>
                <h3 className="text-lg font-bold text-white tracking-tight">{title}</h3>
                <p className="text-xs text-zinc-500 font-medium">{desc}</p>
            </div>
        </div>
        {action}
    </div>
);

const ConfigVisuals: React.FC<ConfigVisualsProps> = ({
    isSena, setGhostMode, isGhostMode
}) => {
    // Correctly consume context
    const { 
        themePreset, setThemePreset,
        fontFamily, setFontFamily,
        bubbleStyle, setBubbleStyle,
        inputStyle, setInputStyle, 
        buttonStyle, setButtonStyle,
        language
    } = useTheme(); 

    const settings = settingsService.getSettings();
    const [soundConfig, setSoundConfig] = useState(settings.uiOverrides.soundSettings || { enabled: true, volume: 0.5, uiClicks: true, typing: false, notifications: true, voiceName: 'Kore' as VoiceName });
    const [activeThemeGroup, setActiveThemeGroup] = useState<keyof typeof THEME_GROUPS>('Essential');

    // HELPER: Auto-Trigger Ghost Mode on Change
    const triggerAutoPeek = () => {
        setGhostMode(true);
        setTimeout(() => setGhostMode(false), 800); // 0.8s peek
    };

    const updateSound = (key: keyof typeof soundConfig, val: any) => {
        const newSound = { ...soundConfig, [key]: val };
        setSoundConfig(newSound);
        const currentSettings = settingsService.getSettings();
        settingsService.saveSettings({
            ...currentSettings,
            uiOverrides: { ...currentSettings.uiOverrides, soundSettings: newSound }
        });
        audioService.setConfig(newSound.enabled, newSound.volume);
        if (val === true) audioService.playClick();
    };

    const handleThemeChange = (t: ThemePreset) => {
        setThemePreset(t);
        saveVisuals({ theme: t });
        audioService.playSuccess();
        triggerAutoPeek();
    };

    const handleStyleChange = (key: string, val: any, setter: (v: any) => void) => {
        setter(val);
        saveVisuals({ [key]: val });
        audioService.playClick();
        triggerAutoPeek();
    };

    const saveVisuals = (update: any) => {
        // --- FIX: RACE CONDITION SOLVED ---
        // We must update the USER PROFILE first. 
        // If we update Global Settings first, the app reloads immediately 
        // and reads the OLD user profile before the new one is saved.
        
        // 1. Update CURRENT USER Preferences (Priority)
        const currentUser = authService.getCurrentUser();
        if (currentUser) {
            // Merge updates into existing preferences
            const newPreferences = {
                ...currentUser.preferences,
                ...update // This will cover theme, bubbleStyle, inputStyle, buttonStyle
            };
            
            // Persist to user record synchronously in memory, then storage
            authService.updateUser({
                ...currentUser,
                preferences: newPreferences as any
            });
        }

        // 2. Update Global Settings (Triggers the 'settings-updated' event which reloads app)
        // Now when it reloads, the User Profile (step 1) is already fresh.
        const currentSettings = settingsService.getSettings();
        settingsService.saveSettings({
            ...currentSettings,
            uiOverrides: { ...currentSettings.uiOverrides, ...update }
        });
    };

    return (
        <div className={`flex flex-col gap-16 ${isGhostMode ? 'opacity-0 pointer-events-none' : 'opacity-100'} transition-opacity duration-300`}>
            
            {/* 1. THEME ENGINE */}
            <section>
                <SectionHeader 
                    icon={Palette} 
                    title={getTranslation('vis.theme.title', language)} 
                    desc={getTranslation('vis.theme.desc', language)}
                    action={
                        <button 
                            onMouseDown={(e) => { e.preventDefault(); setGhostMode(true); }}
                            className="px-4 py-2 rounded-full bg-white/5 hover:bg-white/10 text-xs font-bold uppercase tracking-wider text-zinc-400 hover:text-white transition-all border border-white/5 hover:border-white/20 flex items-center gap-2 cursor-help active:scale-95 active:bg-white/20"
                        >
                            <Eye size={14}/> Live Peek
                        </button>
                    }
                />

                <div className="bg-[#0f0f11] rounded-3xl p-1.5 border border-white/5 inline-flex mb-6 overflow-x-auto max-w-full no-scrollbar shadow-inner">
                    {Object.keys(THEME_GROUPS).map((group) => (
                        <button
                            key={group}
                            onClick={() => setActiveThemeGroup(group as any)}
                            className={`px-6 py-2 rounded-2xl text-xs font-bold uppercase tracking-wide transition-all duration-300 ${activeThemeGroup === group ? 'bg-white text-black shadow-lg scale-105' : 'text-zinc-500 hover:text-zinc-300'}`}
                        >
                            {group}
                        </button>
                    ))}
                </div>
                
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {THEME_GROUPS[activeThemeGroup].map((t) => {
                        const isSelected = themePreset === t;
                        return (
                            <button 
                                key={t} 
                                onClick={() => handleThemeChange(t as ThemePreset)} 
                                className={`
                                    relative group aspect-[4/3] rounded-2xl border transition-all duration-300 overflow-hidden flex flex-col items-center justify-center gap-2
                                    ${isSelected 
                                        ? 'bg-white/10 border-white/40 shadow-[0_0_30px_-10px_rgba(255,255,255,0.2)] scale-105' 
                                        : 'bg-black/40 border-white/5 hover:bg-white/5 hover:border-white/20'
                                    }
                                `}
                            >
                                <div className={`w-8 h-8 rounded-full shadow-lg mb-2 transform group-hover:scale-110 transition-transform duration-500 bg-gradient-to-br from-zinc-700 to-black ring-1 ring-white/10`}></div>
                                <span className={`text-xs font-bold uppercase tracking-widest ${isSelected ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'}`}>{t}</span>
                                {isSelected && (
                                    <div className="absolute top-2 right-2 w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_#10b981]"></div>
                                )}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* 2. INTERFACE GEOMETRY */}
            <section>
                <SectionHeader icon={Layout} title={getTranslation('vis.ui.title', language)} desc={getTranslation('vis.ui.desc', language)} />
                
                <div className="space-y-12">
                    {/* BUBBLES */}
                    <div>
                        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 pl-1 flex items-center gap-2"><MessageSquare size={14}/> {getTranslation('vis.bubbles', language)}</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {BUBBLE_OPTS.map((s) => (
                                <button key={s.id} onClick={() => handleStyleChange('bubbleStyle', s.id, setBubbleStyle)} 
                                    className={`p-4 rounded-xl border text-left transition-all group relative overflow-hidden ${bubbleStyle === s.id ? 'bg-purple-500/10 border-purple-500/50 shadow-inner' : 'bg-black/20 border-white/5 hover:bg-white/5'}`}
                                >
                                    <div className={`text-xs font-bold mb-1 transition-colors ${bubbleStyle === s.id ? 'text-purple-300' : 'text-zinc-300 group-hover:text-white'}`}>{s.label}</div>
                                    <div className="text-[10px] text-zinc-600 leading-tight group-hover:text-zinc-500">{s.desc}</div>
                                    {bubbleStyle === s.id && <div className="absolute right-0 bottom-0 p-2 text-purple-500 opacity-20"><MessageSquare size={32}/></div>}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* INPUTS */}
                    <div>
                        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 pl-1 flex items-center gap-2"><BoxSelect size={14}/> {getTranslation('vis.inputs', language)}</h4>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                            {INPUT_OPTS.map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => handleStyleChange('inputStyle', opt.id, setInputStyle)}
                                    className={`p-3 rounded-xl border text-left transition-all ${inputStyle === opt.id ? 'bg-emerald-500/10 border-emerald-500/50 shadow-inner' : 'bg-black/20 border-white/5 hover:bg-white/5'}`}
                                >
                                    <div className={`text-[10px] font-bold uppercase mb-1 ${inputStyle === opt.id ? 'text-emerald-400' : 'text-zinc-400'}`}>{opt.label}</div>
                                    <div className="h-1.5 w-12 bg-current rounded-full opacity-20"></div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* BUTTONS */}
                    <div>
                        <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-4 pl-1 flex items-center gap-2"><MousePointer2 size={14}/> {getTranslation('vis.buttons', language)}</h4>
                        <div className="flex flex-wrap gap-2">
                            {BTN_OPTS.map((opt) => (
                                <button
                                    key={opt.id}
                                    onClick={() => handleStyleChange('buttonStyle', opt.id, setButtonStyle)}
                                    className={`px-4 py-2 rounded-lg border text-[10px] font-bold uppercase transition-all ${buttonStyle === opt.id ? 'bg-blue-500/20 border-blue-500/50 text-blue-300 shadow-sm' : 'bg-black/20 border-white/5 text-zinc-500 hover:text-white'}`}
                                >
                                    {opt.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. TYPOGRAPHY (VISUAL PREVIEW) */}
            <section>
                <SectionHeader icon={Type} title={getTranslation('vis.typo.title', language)} desc={getTranslation('vis.typo.desc', language)} />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {AVAILABLE_FONTS.filter(f => !settings.disabledFonts?.includes(f)).slice(0, 12).map(f => (
                        <button key={f} onClick={() => { setFontFamily(f); saveVisuals({ fontFamily: f }); audioService.playHover(); triggerAutoPeek(); }} 
                            className={`
                                h-32 rounded-2xl border flex flex-col justify-between p-4 text-left transition-all relative overflow-hidden group
                                ${fontFamily === f ? 'bg-amber-500/10 border-amber-500/50 text-amber-100 shadow-inner' : 'bg-black/20 border-white/5 text-zinc-500 hover:text-white hover:bg-white/5'}
                            `}
                        >
                            <span className="text-3xl transition-transform group-hover:scale-105 duration-500 block" style={{ fontFamily: f }}>Ag</span>
                            <div>
                                <span className="text-[12px] font-bold block" style={{ fontFamily: f }}>The quick brown fox</span>
                                <span className="text-[9px] uppercase font-bold tracking-wider opacity-60 mt-1 block">{f}</span>
                            </div>
                        </button>
                    ))}
                </div>
            </section>

            {/* 4. ACOUSTICS */}
            <section className="pb-10">
                <SectionHeader icon={Volume2} title={getTranslation('vis.audio.title', language)} desc={getTranslation('vis.audio.desc', language)} />
                <div className="bg-[#0c0c0e] border border-white/5 rounded-3xl p-8 flex flex-col gap-8 shadow-inner">
                    
                    <div className="flex items-center gap-6">
                        <div className="flex-1 space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-bold uppercase text-zinc-400">Master Volume</span>
                                <span className="text-xs font-mono text-emerald-400">{Math.round(soundConfig.volume * 100)}%</span>
                            </div>
                            <input 
                                type="range" min="0" max="1" step="0.1" 
                                value={soundConfig.volume} 
                                onChange={e => updateSound('volume', parseFloat(e.target.value))}
                                className="w-full h-2 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-emerald-500"
                            />
                        </div>
                    </div>

                    <div className="flex gap-4">
                        <div className="flex flex-col gap-2 items-center">
                            <button onClick={() => updateSound('uiClicks', !soundConfig.uiClicks)} className={`w-24 h-24 rounded-2xl border flex flex-col items-center justify-center gap-3 transition-all ${soundConfig.uiClicks ? 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400 shadow-lg' : 'bg-black/40 border-white/5 text-zinc-600 hover:text-white'}`}>
                                <Activity size={24}/>
                                <span className="text-[9px] font-bold uppercase tracking-wider">Interface</span>
                            </button>
                            <button onClick={() => audioService.playClick()} className="text-[9px] text-zinc-500 hover:text-white flex items-center gap-1"><Play size={8}/> Test</button>
                        </div>

                        <div className="flex flex-col gap-2 items-center">
                            <button onClick={() => updateSound('typing', !soundConfig.typing)} className={`w-24 h-24 rounded-2xl border flex flex-col items-center justify-center gap-3 transition-all ${soundConfig.typing ? 'bg-blue-500/10 border-blue-500/50 text-blue-400 shadow-lg' : 'bg-black/40 border-white/5 text-zinc-600 hover:text-white'}`}>
                                <Terminal size={24}/>
                                <span className="text-[9px] font-bold uppercase tracking-wider">Typing</span>
                            </button>
                            <button onClick={() => audioService.playTyping()} className="text-[9px] text-zinc-500 hover:text-white flex items-center gap-1"><Play size={8}/> Test</button>
                        </div>
                    </div>

                </div>
            </section>

        </div>
    );
};

export default ConfigVisuals;
