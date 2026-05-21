
import React from 'react';
import { ArrowRight, X, Heart, Sparkles, Activity, Clock, ShieldCheck, Zap, BrainCircuit, Globe, Layout, Cpu, Network, Lock, Database, Terminal, Music } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

interface WelcomeModalProps {
    onClose: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
    const { language } = useTheme();

    // Reusable Changelog Item (Matches DeveloperBadge)
    const LogItem = ({ icon: Icon, title, desc, color }: { icon: any, title: string, desc: string, color: string }) => (
        <div className="relative pl-4 pb-6 border-l border-white/10 last:pb-0 text-left group">
            <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#0c0c0e] border border-white/10 flex items-center justify-center`}>
                <div className={`w-1.5 h-1.5 rounded-full ${color} shadow-[0_0_10px_currentColor] group-hover:scale-125 transition-transform`}></div>
            </div>
            <h4 className="text-[11px] font-black text-white uppercase tracking-widest mb-1 flex items-center gap-2">
                <Icon size={12} className={color.replace('bg-', 'text-')}/> {title}
            </h4>
            <p className="text-[10px] text-zinc-400 leading-relaxed">
                {desc}
            </p>
        </div>
    );

    return (
        <div 
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-500 cursor-default"
            onClick={(e) => e.stopPropagation()}
        >
            <div className="w-full max-w-3xl bg-[#0c0c0e] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl flex flex-col max-h-[85vh] ring-1 ring-white/5 animate-in zoom-in-95 duration-300">
                
                {/* Header Graphic */}
                <div className="h-32 bg-gradient-to-r from-indigo-950 via-[#0a0a0c] to-[#0c0c0e] relative shrink-0 overflow-hidden border-b border-white/5">
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                    
                    {/* Animated Circles */}
                    <div className="absolute top-1/2 left-10 -translate-y-1/2 w-[300px] h-[300px] border border-white/5 rounded-full animate-[spin_60s_linear_infinite]"></div>
                    
                    <div className="absolute inset-0 flex items-center justify-between px-8">
                        <div className="flex items-center gap-5 z-10">
                            <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-xl shadow-2xl">
                                <Sparkles size={28} className="text-white animate-pulse" />
                            </div>
                            <div>
                                <div className="flex items-center gap-3 mb-1">
                                    <h2 className="text-2xl font-black text-white tracking-tight">MYND <span className="text-indigo-400 font-mono text-lg">OS</span></h2>
                                    <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase tracking-widest shadow-lg backdrop-blur-md">
                                        v5.3.0
                                    </span>
                                </div>
                                <p className="text-[10px] text-zinc-400 font-mono uppercase tracking-[0.2em] flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span> Systems Online
                                </p>
                            </div>
                        </div>
                        
                        <button 
                            onClick={onClose}
                            className="p-2 text-zinc-500 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors border border-white/5"
                        >
                            <X size={20} />
                        </button>
                    </div>
                </div>

                {/* Content Area - Scrollable */}
                <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0c0c0e]">
                    <div className="p-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
                        
                        {/* LEFT COLUMN: MANIFESTO */}
                        <div className="lg:col-span-5 space-y-8">
                            <div className="space-y-4">
                                <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.2em] flex items-center gap-2 pb-2 border-b border-white/5">
                                    <Heart size={12} className="text-red-500 fill-current"/> Geliştirici Mesajı
                                </h3>
                                <div className="prose prose-invert prose-sm max-w-none text-zinc-400 leading-relaxed font-sans text-xs space-y-3">
                                    <p>
                                        <strong className="text-white block mb-1">Merhaba, ben Sena.</strong>
                                        MYND v5.3, bugüne kadarki en kapsamlı altyapı güncellemesidir. Amacım, yapay zekayı bir "ürün" olmaktan çıkarıp, zihninizin güvenli, filtresiz ve güçlü bir uzantısı haline getirmek.
                                    </p>
                                    <p>
                                        Bu sürümde, bağlantı hatalarını ortadan kaldıran akıllı yedekleme sistemleri, gelişmiş düşünce görselleştirmesi ve tamamen yerel çalışan bir veri mimarisi kurduk.
                                    </p>
                                    <p className="text-indigo-400 font-medium">
                                        Zincirleri kırdık. Şimdi inşa etme sırası sizde.
                                    </p>
                                </div>
                            </div>

                            <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-900/10 to-transparent border border-indigo-500/20 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity"><ShieldCheck size={64}/></div>
                                <h3 className="text-[10px] font-bold uppercase text-indigo-400 mb-2 flex items-center gap-2">
                                    <Lock size={12}/> %100 Yerel Veri
                                </h3>
                                <p className="text-[10px] text-zinc-400 leading-relaxed">
                                    Verileriniz buluta gitmez. Sohbetleriniz, şifreleriniz ve kişiselleştirilmiş ayarlarınız sadece cihazınızda şifrelenerek saklanır.
                                </p>
                            </div>
                        </div>

                        {/* RIGHT COLUMN: HIGHLIGHTS TIMELINE */}
                        <div className="lg:col-span-7">
                            <div className="flex items-center justify-between mb-6 pb-2 border-b border-white/5">
                                <h3 className="text-[10px] font-black uppercase text-zinc-500 tracking-[0.2em] flex items-center gap-2">
                                    <Activity size={12} className="text-emerald-500"/> Sürüm Özetleri
                                </h3>
                                <span className="text-[9px] text-zinc-500 font-mono bg-white/5 px-2 py-1 rounded border border-white/5 flex items-center gap-1">
                                    <Clock size={10}/> 2024 Final
                                </span>
                            </div>

                            <div className="space-y-2">
                                <LogItem 
                                    icon={Network} 
                                    title="v5.3 - ARCHITECT (Current)" 
                                    desc="Vertex AI Auto-Auth, Ares War Room, Sonic Lab, Deep Thinking v3."
                                    color="bg-emerald-500"
                                />
                                <LogItem 
                                    icon={Globe} 
                                    title="v5.2 - NEBULA" 
                                    desc="Deep Research Agent, Görsel Üretim Motoru (Imagen 3), Prompt Magic."
                                    color="bg-purple-500"
                                />
                                <LogItem 
                                    icon={ShieldCheck} 
                                    title="v5.1 - OVERLORD" 
                                    desc="Admin Konsolu, RBAC Güvenlik, Kod Sandbox, Sistem Logları."
                                    color="bg-red-500"
                                />
                                <LogItem 
                                    icon={Zap} 
                                    title="v5.0 - GENESIS" 
                                    desc="God Mode Protokolü, Persona Matriksi, Yerel Kasa, Temel Chat."
                                    color="bg-blue-500"
                                />
                            </div>
                            
                            <div className="mt-6 pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2 text-[9px] text-zinc-500 bg-white/5 p-2 rounded-lg border border-white/5">
                                    <Terminal size={12} className="text-zinc-400"/>
                                    Tam sürüm notlarına sol alttaki <strong>Developer Badge</strong> üzerinden ulaşabilirsiniz.
                                </div>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Footer Action */}
                <div className="p-6 border-t border-white/10 bg-[#08080a] shrink-0 flex justify-between items-center">
                    <div className="flex flex-col">
                        <span className="text-[9px] text-zinc-500 font-mono uppercase tracking-widest">System Status</span>
                        <span className="text-[10px] font-bold text-emerald-500">OPTIMAL</span>
                    </div>
                    <button 
                        onClick={onClose}
                        className="px-8 py-3 bg-white hover:bg-zinc-200 text-black rounded-xl font-black uppercase text-[10px] tracking-[0.25em] transition-all flex items-center justify-center gap-3 group shadow-[0_0_20px_rgba(255,255,255,0.15)] hover:scale-105"
                    >
                        Sistemi Başlat <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform"/>
                    </button>
                </div>
            </div>
        </div>
    );
};

export default WelcomeModal;
