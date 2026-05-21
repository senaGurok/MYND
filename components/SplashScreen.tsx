
import React, { useEffect, useState, useRef } from 'react';
import { authService } from '../services/authService';
import { ChatSession } from '../types';
import Logo from './Logo';
import { Heart, Sparkles, Zap, BrainCircuit, AlertTriangle, XCircle, Coffee, Fingerprint, BookOpen, GraduationCap, ShieldCheck } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
  lastSession?: ChatSession;
}

const HOCA_SUBTEXTS = [
    "Sistem Emrinizdedir",
    "Akademik Erişim Protokolü",
    "Veri Akışı Hazır",
    "Hoş Geldiniz Değerli Hocam",
    "Analiz Motoru Çevrimiçi"
];

const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isExiting, setIsExiting] = useState(false);
  const [showContent, setShowContent] = useState(false);
  
  // Tuna Specific State
  const [tunaPhase, setTunaPhase] = useState(0);
  
  // Refs to handle lifecycle without re-triggering effects
  const onCompleteRef = useRef(onComplete);
  const hasCompletedRef = useRef(false);
  const currentUserRef = useRef(authService.getCurrentUser());

  // Update ref if prop changes (safety pattern)
  useEffect(() => {
      onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    // Immediate content show
    const frameId = requestAnimationFrame(() => setShowContent(true));

    const currentUser = currentUserRef.current;
    const isSena = currentUser?.username === 'Sena';
    const isTuna = currentUser?.username === 'Tuna';
    const isHoca = currentUser?.role === 'academic'; // CHECK ROLE

    const safeComplete = () => {
        if (!hasCompletedRef.current) {
            hasCompletedRef.current = true;
            onCompleteRef.current();
        }
    };

    let timers: ReturnType<typeof setTimeout>[] = [];

    // --- TIMELINE ORCHESTRATION ---
    
    if (isTuna) {
        // TUNA'S CHAOS TIMELINE
        timers.push(setTimeout(() => setTunaPhase(1), 800));  // "Analiz..."
        timers.push(setTimeout(() => setTunaPhase(2), 2500)); // "Hiperodak..."
        timers.push(setTimeout(() => setTunaPhase(3), 4200)); // "HATA..."
        timers.push(setTimeout(() => setTunaPhase(4), 6000)); // "Neyse..."
        
        timers.push(setTimeout(() => setIsExiting(true), 7200));
        timers.push(setTimeout(() => safeComplete(), 7900));

    } else if (isSena) {
        // SENA'S ELEGANT TIMELINE
        timers.push(setTimeout(() => setIsExiting(true), 2500));
        timers.push(setTimeout(() => safeComplete(), 3100));
    } else if (isHoca) {
        // HOCA'S ACADEMIC TIMELINE (Standard style, custom text)
        timers.push(setTimeout(() => setIsExiting(true), 3500));
        timers.push(setTimeout(() => safeComplete(), 4200));
    } else {
        // STANDARD FAST TIMELINE
        timers.push(setTimeout(() => setIsExiting(true), 1200));
        timers.push(setTimeout(() => safeComplete(), 1800));
    }

    // Cleanup function
    return () => {
      cancelAnimationFrame(frameId);
      timers.forEach(t => clearTimeout(t));
    };
  }, []); 

  const currentUser = currentUserRef.current;
  const isSena = currentUser?.username === 'Sena';
  const isTuna = currentUser?.username === 'Tuna';
  const isHoca = currentUser?.role === 'academic';

  // --- SPECIAL MODE: HOCA (STANDARD VISUALS, CUSTOM TEXT) ---
  if (isHoca) {
      const randomSub = HOCA_SUBTEXTS[Math.floor(Math.random() * HOCA_SUBTEXTS.length)];
      
      return (
        <div 
            className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExiting ? 'opacity-0 scale-105 blur-lg' : 'opacity-100 scale-100 blur-0'}`}
        >
          <div className="absolute inset-0 bg-gradient-to-tr from-[#050505] via-black to-[#0a0a0a]"></div>
          <div className={`relative z-10 flex flex-col items-center justify-center transition-all duration-700 transform ${showContent ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
            <div className="relative mb-8">
               <div className="absolute inset-0 bg-cyan-500/20 blur-[60px] rounded-full"></div>
               <Logo size="xl" showText={false} />
            </div>
            <div className="flex flex-col items-center gap-3 text-center">
               <h1 className="text-xl font-medium text-white tracking-tight font-sans">
                  Hoş Geldiniz, <span className="text-zinc-400 font-bold">{currentUser?.username || 'Hocam'}</span> Hocam
               </h1>
               <div className="mt-4 w-5 h-5 border-2 border-white/10 border-t-white rounded-full animate-spin"></div>
               <p className="text-[10px] text-zinc-500 font-medium tracking-widest mt-2 uppercase animate-pulse">
                  {randomSub}
               </p>
            </div>
          </div>
        </div>
      );
  }

  // --- SPECIAL MODE: SENA (ELEGANT & WARM) ---
  if (isSena) {
      return (
        <div 
            className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#1a0b12] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExiting ? 'opacity-0 scale-110 blur-xl' : 'opacity-100 scale-100 blur-0'}`}
        >
           <div className="absolute inset-0 overflow-hidden pointer-events-none">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[60vw] bg-rose-500/10 rounded-full blur-[120px] animate-pulse"></div>
           </div>
           
           <div className={`relative z-10 flex flex-col items-center gap-6 transition-all duration-1000 transform ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              <div className="relative group">
                  <div className="absolute inset-0 bg-rose-500/30 blur-2xl rounded-full animate-breathing-glow"></div>
                  <div className="relative w-24 h-24 flex items-center justify-center">
                        <Heart 
                            size={48} 
                            className="text-rose-200 fill-rose-500/20 drop-shadow-[0_0_15px_rgba(251,113,133,0.6)] animate-pulse" 
                            strokeWidth={1.5} 
                        />
                        <div className="absolute inset-0 animate-spin-slow">
                            <Sparkles size={16} className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-2 text-rose-300"/>
                        </div>
                  </div>
              </div>
              <div className="text-center space-y-2">
                 <h1 className="text-2xl font-['Playfair_Display'] font-medium text-rose-100 tracking-[0.2em] uppercase">Welcome Back</h1>
                 <p className="text-[10px] font-sans text-rose-400/60 font-bold tracking-[0.4em] uppercase">My Queen</p>
              </div>
           </div>
        </div>
      );
  }

  // --- SPECIAL MODE: TUNA (CHAOTIC ADHD VIBE) ---
  if (isTuna) {
      return (
        <div 
            className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#02040a] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExiting ? 'opacity-0 scale-110 blur-xl' : 'opacity-100 scale-100 blur-0'}`}
        >
           {/* Electric Background */}
           <div className="absolute inset-0 overflow-hidden pointer-events-none">
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-blue-600/10 rounded-full blur-[100px] animate-pulse"></div>
               <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.07]"></div>
           </div>
           
           <div className={`relative z-10 flex flex-col items-center gap-8 transition-all duration-500 transform ${showContent ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
              
              {/* Central Icon Logic */}
              <div className="relative group">
                  <div className={`absolute inset-0 blur-3xl rounded-full transition-colors duration-300 ${tunaPhase === 3 ? 'bg-red-500/40' : 'bg-blue-500/30'}`}></div>
                  <div className={`relative w-32 h-32 flex items-center justify-center border-2 rounded-full bg-blue-950/40 backdrop-blur-md transition-all duration-300 ${tunaPhase === 3 ? 'border-red-500/50 animate-shake' : 'border-blue-500/30 shadow-[0_0_30px_rgba(59,130,246,0.3)]'}`}>
                        
                        {tunaPhase === 0 && <Fingerprint size={64} className="text-zinc-500 opacity-50"/>}
                        {tunaPhase === 1 && <BrainCircuit size={64} className="text-blue-400 animate-pulse"/>}
                        {tunaPhase === 2 && <Zap size={64} className="text-yellow-400 animate-[spin_0.2s_linear_infinite]"/>} 
                        {tunaPhase === 3 && <XCircle size={64} className="text-red-500 animate-bounce"/>}
                        {tunaPhase === 4 && <Coffee size={64} className="text-emerald-400 animate-pulse"/>}

                        {/* Orbiting Ring */}
                        {tunaPhase < 3 && <div className="absolute inset-[-4px] border border-dashed border-blue-400/30 rounded-full animate-[spin_4s_linear_infinite]"></div>}
                  </div>
              </div>
              
              {/* Dynamic Text Content (The Joke) */}
              <div className="text-center min-h-[120px] flex flex-col items-center justify-center gap-3">
                 
                 {tunaPhase === 0 && (
                     <h1 className="text-2xl font-black text-zinc-500 tracking-widest uppercase animate-pulse">KİMLİK DOĞRULANIYOR...</h1>
                 )}

                 {tunaPhase === 1 && (
                     <div className="space-y-2 animate-in slide-in-from-bottom-2">
                        <h1 className="text-xl font-bold text-blue-400 uppercase tracking-wide">TUNA ORHAN</h1>
                        <p className="text-xs font-mono text-zinc-400 bg-blue-900/20 px-3 py-1 rounded border border-blue-500/20">
                           ANALİZ: DEHB SEVİYESİ %1000
                        </p>
                     </div>
                 )}

                 {tunaPhase === 2 && (
                     <div className="space-y-2">
                        <h1 className="text-xl font-black text-yellow-400 uppercase tracking-widest animate-pulse">HİPERODAK YÜKLENİYOR...</h1>
                        <div className="w-64 h-3 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800 relative">
                            <div className="h-full bg-yellow-400 w-[98%] animate-pulse"></div>
                            <span className="absolute inset-0 flex items-center justify-center text-[8px] text-black font-black">LÜTFEN BEKLEMEYİN</span>
                        </div>
                     </div>
                 )}

                 {tunaPhase === 3 && (
                     <div className="space-y-2 animate-in zoom-in duration-200">
                        <div className="flex items-center justify-center gap-2 text-red-500 bg-red-950/30 px-4 py-2 rounded-xl border border-red-500/30">
                            <AlertTriangle size={18} className="animate-bounce"/>
                            <h1 className="text-lg font-black uppercase tracking-tight">HATA: SİSTEMİN KAFASI KARIŞTI</h1>
                        </div>
                        <p className="text-xs font-bold text-red-400/80 italic">"Lan dur o ne? Sineği kovala."</p>
                     </div>
                 )}

                 {tunaPhase === 4 && (
                     <div className="space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <h1 className="text-xl font-bold text-emerald-400 uppercase tracking-wide">NEYSE, HALLEDERİZ.</h1>
                        <p className="text-xs text-zinc-400 font-medium">"Kaos senin benzinindir paşam. Yardır."</p>
                     </div>
                 )}

              </div>
           </div>
        </div>
      );
  }

  // --- STANDARD MODE ---
  return (
    <div 
        className={`fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${isExiting ? 'opacity-0 scale-105 blur-lg' : 'opacity-100 scale-100 blur-0'}`}
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-[#050505] via-black to-[#0a0a0a]"></div>
      <div className={`relative z-10 flex flex-col items-center justify-center transition-all duration-700 transform ${showContent ? 'scale-100 opacity-100' : 'scale-90 opacity-0'}`}>
        <div className="relative mb-8">
           <div className="absolute inset-0 bg-cyan-500/20 blur-[60px] rounded-full"></div>
           <Logo size="xl" showText={false} />
        </div>
        <div className="flex flex-col items-center gap-3">
           <h1 className="text-xl font-medium text-white tracking-tight font-sans">
              MYND <span className="text-zinc-600">OS</span>
           </h1>
           <div className="mt-4 w-5 h-5 border-2 border-white/10 border-t-white rounded-full animate-spin"></div>
        </div>
      </div>
      <div className={`absolute bottom-10 text-[9px] font-medium text-zinc-800 tracking-widest transition-opacity duration-500 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
          v5.3.0
      </div>
    </div>
  );
};

export default SplashScreen;
