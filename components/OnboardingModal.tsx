
import React, { useState } from 'react';
import { UserPreferences, UserProfile, ThemePreset, FontFamily, Language } from '../types';
import { translations, getTranslation } from '../services/translationService';
import { ArrowRight, Check, Palette, Type, UserCircle, Globe, Zap, Languages, MessageSquare } from 'lucide-react';
import Logo from './Logo';
import { useTheme } from '../contexts/ThemeContext';
import { audioService } from '../services/audioService';

interface OnboardingModalProps {
  onComplete: (prefs: UserPreferences, profile: UserProfile) => void;
  initialProfile?: UserProfile;
}

const STEPS = ['lang', 'theme', 'font', 'style', 'profile'];

const OnboardingModal: React.FC<OnboardingModalProps> = ({ onComplete, initialProfile }) => {
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState<Language>('en');
  const [theme, setTheme] = useState<ThemePreset>('main');
  const [font, setFont] = useState<FontFamily>('Inter');
  const [bubbleStyle, setBubbleStyle] = useState<'modern' | 'retro' | 'minimal'>('modern');
  const [displayName, setDisplayName] = useState(initialProfile?.displayName || '');
  const [avatar, setAvatar] = useState(initialProfile?.avatarBase64 || '');
  const { setThemePreset, setFontFamily } = useTheme();

  const handleNext = () => {
    audioService.playClick();
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete({
        hasCompletedOnboarding: true,
        theme,
        language: lang,
        fontFamily: font,
        bubbleStyle: bubbleStyle
      }, {
        displayName,
        avatarBase64: avatar
      });
    }
  };

  const handleLangSelect = (l: Language) => {
    setLang(l);
    audioService.playSuccess();
  };

  const handleThemeSelect = (t: ThemePreset) => {
    setTheme(t);
    setThemePreset(t); // Live preview
    audioService.playHover();
  };

  const handleFontSelect = (f: FontFamily) => {
    setFont(f);
    setFontFamily(f); // Live preview
    audioService.playHover();
  };

  const handleStyleSelect = (s: 'modern' | 'retro' | 'minimal') => {
    setBubbleStyle(s);
    audioService.playHover();
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-xl flex items-center justify-center p-4">
       <div className="w-full max-w-lg bg-[#050505] border border-white/10 rounded-3xl overflow-hidden shadow-2xl flex flex-col relative">
          
          {/* Progress Bar */}
          <div className="h-1 bg-zinc-900 w-full">
             <div className="h-full bg-cyan-500 transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}></div>
          </div>

          <div className="p-8 flex flex-col items-center text-center">
             <div className="mb-6 scale-75">
                <Logo size="lg" showText={false} />
             </div>
             
             <h2 className="text-2xl font-black uppercase tracking-widest text-white mb-2">
               {getTranslation('setup.title', lang)}
             </h2>
             <p className="text-zinc-500 text-xs font-mono uppercase tracking-widest mb-8">
               {getTranslation('setup.subtitle', lang)}
             </p>

             <div className="w-full flex-1 min-h-[250px] flex flex-col items-center justify-center">
                
                {/* STEP 1: LANGUAGE */}
                {step === 0 && (
                   <div className="grid grid-cols-2 gap-4 w-full animate-in fade-in slide-in-from-right">
                      <button 
                        onClick={() => handleLangSelect('en')}
                        className={`p-6 rounded-2xl border transition-all flex flex-col items-center gap-3 ${lang === 'en' ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.2)]' : 'bg-white/5 border-transparent text-zinc-500 hover:bg-white/10'}`}
                      >
                         <Languages size={32}/>
                         <span className="font-bold text-sm">ENGLISH</span>
                      </button>
                      <button 
                        onClick={() => handleLangSelect('tr')}
                        className={`p-6 rounded-2xl border transition-all flex flex-col items-center gap-3 ${lang === 'tr' ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-[0_0_20px_rgba(6,182,212,0.2)]' : 'bg-white/5 border-transparent text-zinc-500 hover:bg-white/10'}`}
                      >
                         <Globe size={32}/>
                         <span className="font-bold text-sm">TÜRKÇE</span>
                      </button>
                   </div>
                )}

                {/* STEP 2: THEME */}
                {step === 1 && (
                   <div className="w-full animate-in fade-in slide-in-from-right">
                      <h3 className="text-[10px] uppercase font-bold text-cyan-400 mb-4">{getTranslation('setup.theme', lang)}</h3>
                      <div className="grid grid-cols-3 gap-3">
                         {['main', 'aurora', 'midnight', 'cyberpunk', 'glass', 'designer'].map((t) => (
                            <button
                               key={t}
                               onClick={() => handleThemeSelect(t as ThemePreset)}
                               className={`p-3 rounded-xl border text-[10px] uppercase font-bold transition-all ${theme === t ? 'bg-cyan-500 text-black border-cyan-400 scale-105 shadow-lg' : 'bg-white/5 border-transparent text-zinc-500 hover:bg-white/10'}`}
                            >
                               {t}
                            </button>
                         ))}
                      </div>
                   </div>
                )}

                {/* STEP 3: FONT */}
                {step === 2 && (
                   <div className="w-full animate-in fade-in slide-in-from-right space-y-3">
                       <h3 className="text-[10px] uppercase font-bold text-cyan-400 mb-4">{getTranslation('setup.font', lang)}</h3>
                       {['Inter', 'JetBrains Mono', 'Orbitron', 'Playfair Display'].map((f) => (
                           <button
                              key={f}
                              onClick={() => handleFontSelect(f as FontFamily)}
                              className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all ${font === f ? 'bg-cyan-500/20 border-cyan-500 text-white' : 'bg-white/5 border-transparent text-zinc-500 hover:bg-white/10'}`}
                              style={{ fontFamily: f }}
                           >
                              <span className="text-lg">{f}</span>
                              {font === f && <Check size={16} className="text-cyan-500"/>}
                           </button>
                       ))}
                   </div>
                )}

                {/* STEP 4: BUBBLE STYLE (NEW) */}
                {step === 3 && (
                  <div className="w-full animate-in fade-in slide-in-from-right space-y-3">
                      <h3 className="text-[10px] uppercase font-bold text-cyan-400 mb-4">{getTranslation('setup.style', lang)}</h3>
                      
                      <button 
                        onClick={() => handleStyleSelect('modern')}
                        className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all ${bubbleStyle === 'modern' ? 'bg-cyan-900/40 border-cyan-500 text-white' : 'bg-white/5 border-transparent text-zinc-500'}`}
                      >
                         <div className="flex flex-col">
                            <span className="font-bold text-sm">{getTranslation('style.modern', lang)}</span>
                            <span className="text-[10px] opacity-60">Rounded, Gradient, Sleek</span>
                         </div>
                         <div className="px-3 py-1 bg-cyan-600 rounded-lg text-[10px]">Hello</div>
                      </button>

                      <button 
                        onClick={() => handleStyleSelect('retro')}
                        className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all ${bubbleStyle === 'retro' ? 'bg-green-900/40 border-green-500 text-green-400 font-mono' : 'bg-white/5 border-transparent text-zinc-500'}`}
                      >
                         <div className="flex flex-col">
                            <span className="font-bold text-sm">{getTranslation('style.retro', lang)}</span>
                            <span className="text-[10px] opacity-60">Terminal, Monospace, Raw</span>
                         </div>
                         <div className="px-3 py-1 bg-black border border-green-500 text-green-500 rounded-none text-[10px] font-mono">HELLO_WORLD</div>
                      </button>

                      <button 
                        onClick={() => handleStyleSelect('minimal')}
                        className={`w-full p-4 rounded-xl border text-left flex justify-between items-center transition-all ${bubbleStyle === 'minimal' ? 'bg-white/10 border-white text-white' : 'bg-white/5 border-transparent text-zinc-500'}`}
                      >
                         <div className="flex flex-col">
                            <span className="font-bold text-sm">{getTranslation('style.minimal', lang)}</span>
                            <span className="text-[10px] opacity-60">Clean, Sharp, Simple</span>
                         </div>
                         <div className="px-3 py-1 border-l-2 border-white pl-2 text-[10px]">Hello.</div>
                      </button>
                  </div>
                )}

                {/* STEP 5: PROFILE */}
                {step === 4 && (
                   <div className="w-full animate-in fade-in slide-in-from-right flex flex-col items-center">
                       <div className="w-24 h-24 rounded-full bg-white/5 border-2 border-dashed border-white/20 flex items-center justify-center mb-6 relative overflow-hidden group">
                          {avatar ? (
                             <img src={avatar} className="w-full h-full object-cover"/>
                          ) : (
                             <UserCircle size={40} className="text-zinc-600"/>
                          )}
                          <input 
                             type="file" 
                             className="absolute inset-0 opacity-0 cursor-pointer"
                             onChange={(e) => {
                                const file = e.target.files?.[0];
                                if(file) {
                                   const reader = new FileReader();
                                   reader.onloadend = () => setAvatar(reader.result as string);
                                   reader.readAsDataURL(file);
                                }
                             }}
                          />
                          <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-[10px] uppercase font-bold text-white pointer-events-none">
                            {getTranslation('setup.upload', lang)}
                          </div>
                       </div>
                       
                       <input 
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          placeholder={getTranslation('setup.codename', lang)}
                          className="w-full bg-black/50 border border-white/10 rounded-xl p-4 text-center font-mono text-cyan-400 focus:border-cyan-500 outline-none placeholder:text-zinc-700 tracking-widest uppercase"
                       />
                   </div>
                )}
             </div>

             <button 
                onClick={handleNext}
                className="w-full mt-8 py-4 bg-white text-black font-bold uppercase tracking-[0.2em] rounded-xl hover:bg-cyan-400 transition-colors flex items-center justify-center gap-2"
             >
                {step === STEPS.length - 1 ? getTranslation('setup.complete', lang) : getTranslation('setup.next', lang)} <ArrowRight size={16}/>
             </button>
          </div>
       </div>
    </div>
  );
};

export default OnboardingModal;
