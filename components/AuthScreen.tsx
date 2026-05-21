
import React, { useState, useEffect, useRef } from 'react';
import { authService } from '../services/authService';
import { settingsService } from '../services/settingsService';
import { getTranslation } from '../services/translationService';
import { Language } from '../types';
import { ShieldCheck, ArrowRight, Loader2, Check, Eye, EyeOff, Globe } from 'lucide-react';
import Logo from './Logo';

interface AuthScreenProps {
  onLoginSuccess: () => void;
  initialMessage?: string;
}

// Background Effect (Subtle Deep Space)
const SpaceBackground = () => {
   const canvasRef = useRef<HTMLCanvasElement>(null);
   useEffect(() => {
     const canvas = canvasRef.current;
     if(!canvas) return;
     const ctx = canvas.getContext('2d');
     if(!ctx) return;
     
     const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
     window.addEventListener('resize', resize);
     resize();
     
     const stars = Array.from({length: 60}, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: Math.random() * 1.5,
        opacity: Math.random() * 0.6 + 0.1,
        speed: Math.random() * 0.05 + 0.02
     }));
 
     const render = () => {
        ctx.clearRect(0,0, canvas.width, canvas.height);
        
        // Premium Dark Gradient
        const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
        gradient.addColorStop(0, '#000000'); 
        gradient.addColorStop(1, '#050508');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        stars.forEach(star => {
           ctx.fillStyle = `rgba(255, 255, 255, ${star.opacity})`;
           ctx.beginPath();
           ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
           ctx.fill();
           star.y -= star.speed;
           if (star.y < 0) {
               star.y = canvas.height;
               star.x = Math.random() * canvas.width;
           }
        });
        requestAnimationFrame(render);
     };
     render();
     return () => window.removeEventListener('resize', resize);
   }, []);
   return <canvas ref={canvasRef} className="absolute inset-0 z-0 pointer-events-none"/>;
};

const AuthScreen: React.FC<AuthScreenProps> = ({ onLoginSuccess, initialMessage }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false); // New Success State
  
  const [currentLang, setCurrentLang] = useState<Language>(settingsService.getSettings().uiOverrides.language || 'tr');

  // Load Saved Credentials
  useEffect(() => {
      const savedAuth = localStorage.getItem('mynd_auth_remember');
      if (savedAuth) {
          try {
              const { u, p } = JSON.parse(atob(savedAuth));
              setUsername(u);
              setPassword(p);
              setRememberMe(true);
          } catch (e) {
              localStorage.removeItem('mynd_auth_remember');
          }
      }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Save Lang Preference
    const currentSettings = settingsService.getSettings();
    settingsService.saveSettings({
       ...currentSettings,
       uiOverrides: { ...currentSettings.uiOverrides, language: currentLang }
    });

    // Simulate Network Delay for smoothness
    await new Promise(r => setTimeout(r, 600));

    if (isRegistering) {
      const res = authService.register(username, password);
      if (res.success) {
        setIsRegistering(false); // Switch to login view
        // Show temp success message? 
      } else {
        setError(res.error || 'Error.');
        setIsLoading(false);
      }
    } else {
      const res = authService.login(username, password);
      if (res.success) {
        if (rememberMe) {
            const authData = btoa(JSON.stringify({ u: username, p: password }));
            localStorage.setItem('mynd_auth_remember', authData);
        } else {
            localStorage.removeItem('mynd_auth_remember');
        }
        
        // Trigger Success Animation
        setIsLoading(false);
        setIsSuccess(true);
        setTimeout(() => {
            onLoginSuccess();
        }, 1200); // Wait for animation
      } else {
        setError(res.error || (currentLang === 'tr' ? 'Erişim reddedildi.' : 'Access Denied.'));
        setIsLoading(false);
      }
    }
  };

  const toggleLanguage = () => setCurrentLang(prev => prev === 'en' ? 'tr' : 'en');

  return (
    <div className="fixed inset-0 bg-black flex items-center justify-center font-sans overflow-hidden text-white selection:bg-white/30">
      <SpaceBackground/>
      
      {/* Dynamic Island / Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="relative z-10 w-full max-w-[360px] p-4 perspective-1000 flex flex-col items-center">
         
         <div className={`relative w-full bg-[#121212]/80 backdrop-blur-2xl border border-white/10 rounded-[32px] p-1 shadow-2xl transition-all duration-500 transform ${isSuccess ? 'scale-95 opacity-0 translate-y-4' : 'scale-100 opacity-100'}`}>
            
            {/* Success Overlay (Absorbs the card) */}
            {isSuccess && (
                <div className="absolute inset-0 flex flex-col items-center justify-center z-50 animate-in fade-in zoom-in duration-500">
                    <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(255,255,255,0.4)] mb-4">
                        <Check size={32} className="text-black stroke-[3]"/>
                    </div>
                    <span className="text-lg font-bold text-white tracking-tight">
                        {currentLang === 'tr' ? 'Hoşgeldiniz' : 'Welcome Back'}
                    </span>
                </div>
            )}

            <div className={`p-6 flex flex-col transition-opacity duration-300 ${isSuccess ? 'opacity-0' : 'opacity-100'}`}>
                
                {/* Header: Minimal */}
                <div className="flex flex-col items-center mb-6">
                    <div className="mb-4 transform scale-90">
                        <Logo size="md" showText={false} />
                    </div>
                    <h1 className="text-xl font-bold tracking-tight text-white">
                        {isRegistering ? (currentLang === 'tr' ? 'Hesap Oluştur' : 'Create Account') : (currentLang === 'tr' ? 'Giriş Yap' : 'Sign In')}
                    </h1>
                    <p className="text-[11px] text-zinc-500 font-medium mt-1">
                        {currentLang === 'tr' ? 'Devam etmek için kimlik doğrulayın.' : 'Authenticate to continue.'}
                    </p>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-3">
                    
                    {/* Error Bubble */}
                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 flex items-center gap-2 text-[10px] font-bold text-red-400 animate-in slide-in-from-top-2">
                            <ShieldCheck size={12}/> {error}
                        </div>
                    )}

                    {/* Inputs */}
                    <div className="space-y-3">
                        <div className="group relative">
                            <input 
                                type="text"
                                id="username" 
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                className="peer w-full bg-[#1c1c1e] border border-transparent focus:border-zinc-700 rounded-2xl px-4 pt-5 pb-2 text-sm text-white placeholder-transparent focus:outline-none transition-all shadow-inner"
                                placeholder="Username"
                                autoComplete="off"
                            />
                            <label 
                                htmlFor="username"
                                className="absolute left-4 top-2 text-[9px] font-bold uppercase text-zinc-500 transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:text-zinc-500 peer-placeholder-shown:top-3.5 peer-placeholder-shown:font-medium peer-placeholder-shown:normal-case peer-focus:top-2 peer-focus:text-[9px] peer-focus:font-bold peer-focus:uppercase peer-focus:text-zinc-400"
                            >
                                {getTranslation('auth.username', currentLang)}
                            </label>
                        </div>

                        <div className="group relative">
                            <input 
                                type={showPassword ? "text" : "password"}
                                id="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="peer w-full bg-[#1c1c1e] border border-transparent focus:border-zinc-700 rounded-2xl px-4 pt-5 pb-2 text-sm text-white placeholder-transparent focus:outline-none transition-all shadow-inner pr-10"
                                placeholder="Password"
                            />
                            <label 
                                htmlFor="password"
                                className="absolute left-4 top-2 text-[9px] font-bold uppercase text-zinc-500 transition-all peer-placeholder-shown:text-xs peer-placeholder-shown:text-zinc-500 peer-placeholder-shown:top-3.5 peer-placeholder-shown:font-medium peer-placeholder-shown:normal-case peer-focus:top-2 peer-focus:text-[9px] peer-focus:font-bold peer-focus:uppercase peer-focus:text-zinc-400"
                            >
                                {getTranslation('auth.password', currentLang)}
                            </label>
                            <button 
                                type="button" 
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
                            >
                                {showPassword ? <EyeOff size={14}/> : <Eye size={14}/>}
                            </button>
                        </div>
                    </div>

                    {/* Actions Row */}
                    {!isRegistering && (
                        <div className="flex items-center justify-between px-2 py-1">
                            <label className="flex items-center gap-2 cursor-pointer group">
                                <div className={`w-8 h-4 rounded-full relative transition-colors duration-300 ${rememberMe ? 'bg-indigo-600' : 'bg-zinc-700'}`}>
                                    <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full shadow-md transition-transform duration-300 ${rememberMe ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                </div>
                                <input type="checkbox" className="hidden" checked={rememberMe} onChange={() => setRememberMe(!rememberMe)} />
                                <span className="text-[10px] font-medium text-zinc-400 group-hover:text-zinc-300 transition-colors">
                                    {currentLang === 'tr' ? 'Hatırla' : 'Remember'}
                                </span>
                            </label>
                            
                            <button type="button" onClick={toggleLanguage} className="text-[10px] font-bold text-zinc-500 hover:text-white flex items-center gap-1 transition-colors bg-white/5 px-2 py-1 rounded-lg">
                                <Globe size={10}/> {currentLang.toUpperCase()}
                            </button>
                        </div>
                    )}

                    {/* Main Button */}
                    <button 
                        type="submit" 
                        disabled={isLoading}
                        className="w-full h-12 bg-white hover:bg-zinc-200 active:scale-95 text-black rounded-2xl font-bold text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 mt-4 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                    >
                        {isLoading ? <Loader2 size={18} className="animate-spin"/> : (
                            <>
                                {isRegistering ? (currentLang === 'tr' ? 'Kayıt Ol' : 'Sign Up') : (currentLang === 'tr' ? 'Giriş' : 'Sign In')}
                                <ArrowRight size={16}/>
                            </>
                        )}
                    </button>

                </form>

                {/* Footer Switch */}
                <div className="mt-5 text-center">
                    <button 
                        onClick={() => { setIsRegistering(!isRegistering); setError(''); }}
                        className="text-[10px] text-zinc-500 hover:text-zinc-300 font-medium transition-colors"
                    >
                        {isRegistering 
                            ? (currentLang === 'tr' ? 'Hesabın var mı? Giriş yap.' : 'Already have an account? Sign in.') 
                            : (currentLang === 'tr' ? 'Hesabın yok mu? Kayıt ol.' : 'No account? Create one.')
                        }
                    </button>
                </div>

            </div>
         </div>
      </div>
    </div>
  );
};

export default AuthScreen;
