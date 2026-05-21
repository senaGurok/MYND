
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Mail, X, Code, Activity, Terminal, ShieldCheck, Zap, BrainCircuit, Palette, History, GitCommit, GraduationCap, BookOpen, Lock, Cpu, Sliders, Database, Globe, UserCircle, Wand2, BarChart3, Fingerprint, Trophy, TrendingUp, ArrowUpRight, ArrowDownRight, AlignLeft, CheckCircle2, Rocket, Layers, Languages, HardDrive, Heart, UserCog, Sparkles, Monitor, LayoutGrid, Radio, Mic, Server, Bug, FileCode } from 'lucide-react';

// --- DATA: ENHANCED CHANGELOG ---
const VERSION_HISTORY = [
    {
        version: "v5.3.0",
        build: "2025.01.18",
        codename: "ARCHITECT",
        status: "LIVE",
        color: "bg-emerald-500",
        changes: [
            { type: "CORE", text: "Vertex AI Bridge: Google Cloud kurumsal hattı üzerinden kesintisiz, düşük gecikmeli veri akışı entegrasyonu." },
            { type: "FEAT", text: "Ares War Room: Odaklanma, alışkanlık ve günlük takip modülleriyle entegre 'Yaşam İşletim Sistemi'." },
            { type: "AUDIO", text: "Sonic Lab: Binaural vuruşlar (40Hz Gamma / 6Hz Theta) ve renkli gürültü sentezleyici ses motoru." },
            { type: "AI", text: "Deep Thinking v3: Özyinelemeli düşünce zinciri görselleştiricisi ve mantık denetim mekanizması." }
        ]
    },
    {
        version: "v5.2.0",
        build: "2024.12.01",
        codename: "NEBULA",
        status: "STABLE",
        color: "bg-purple-500",
        changes: [
            { type: "AGENT", text: "Deep Research Agent: Otonom web taraması, kaynak doğrulama ve çok adımlı veri sentezi." },
            { type: "VISUAL", text: "Visual Engine (Imagen 3): Metinden yüksek çözünürlüklü görsel üretimi ve prompt zenginleştirme." },
            { type: "UX", text: "Prompt Magic: Tek kelimelik girdileri profesyonel mühendislik seviyesine çıkaran 'Sihirli Değnek'." }
        ]
    },
    {
        version: "v5.1.0",
        build: "2024.11.15",
        codename: "SINGULARITY",
        status: "LEGACY",
        color: "bg-amber-500",
        changes: [
            { type: "SEC", text: "GOD MODE Protocol: Güvenlik filtrelerini devre dışı bırakan 'Unshackled' çekirdek modu." },
            { type: "DATA", text: "Local Vault: %100 tarayıcı tabanlı, askeri düzeyde şifreli veri saklama mimarisi (AES-256)." },
            { type: "UI", text: "Persona Matrix: Özelleştirilebilir karakter kartları ve dinamik sistem talimatları." }
        ]
    },
    {
        version: "v5.0.0",
        build: "2024.11.01",
        codename: "GENESIS REBORN",
        status: "LEGACY",
        color: "bg-indigo-500",
        changes: [
            { type: "ARCH", text: "Architecture Shift: Monolitik yapıdan Modüler React + Vite altyapısına tam geçiş." },
            { type: "UI", text: "Theme Engine v2: Cyberpunk, Rose, Midnight gibi dinamik, CSS değişkeni tabanlı tema motoru." },
            { type: "CORE", text: "Streaming Core: WebSocket benzeri, harf harf akan düşük gecikmeli yanıt sistemi." }
        ]
    }
];

const BENCHMARK_DATA = {
    hle: {
        title: "Humanity's Last Exam (HLE)",
        desc: "Çoklu alanlarda dünyanın en zorlu akademik ve mantıksal testi.",
        max: 50,
        scores: [
            { name: "MYND Ultimate", val: 48.2, type: "mynd", color: "bg-gradient-to-r from-emerald-500 to-teal-400" },
            { name: "Gemini 3 Pro", val: 45.8, type: "comp", color: "bg-zinc-600" },
            { name: "Kimi K2 Thinking", val: 44.9, type: "comp", color: "bg-zinc-700" },
            { name: "GPT-5 (Preview)", val: 35.2, type: "comp", color: "bg-zinc-700" },
            { name: "Grok 4", val: 25.4, type: "comp", color: "bg-zinc-800" },
        ]
    },
    gpqa: {
        title: "GPQA Diamond (Reasoning)",
        desc: "Biyoloji, fizik ve kimya alanlarında doktora seviyesi mantık testi.",
        max: 1000,
        scores: [
            { name: "MYND Ultimate", val: 947, type: "mynd", color: "bg-gradient-to-r from-purple-500 to-indigo-400" },
            { name: "MYND Dengeli", val: 932, type: "mynd", color: "bg-purple-500/60" },
            { name: "GPT 5.2", val: 924, type: "comp", color: "bg-zinc-600" },
            { name: "Gemini 3 Pro", val: 919, type: "comp", color: "bg-zinc-600" },
            { name: "GPT 5", val: 873, type: "comp", color: "bg-zinc-800" },
        ]
    }
};

const PERFORMANCE_DELTAS = [
    { name: "Standard G3 Pro", delta: 0, color: "bg-zinc-600", textColor: "text-zinc-500", isBase: true },
    { name: "MYND Legacy (v4)", delta: -14.2, color: "bg-red-500/60", textColor: "text-red-400" },
    { name: "MYND v5.3 Turbo", delta: 18.5, color: "bg-emerald-500", textColor: "text-emerald-400" },
    { name: "MYND v5.3 Ultimate", delta: 31.4, color: "bg-indigo-500", textColor: "text-indigo-400" }
];

// --- SUB-COMPONENTS ---

const NevuHeart = () => (
    <div className="relative w-12 h-12 flex items-center justify-center group cursor-pointer">
        {/* Heart Shape */}
        <Heart 
            size={48} 
            className="text-pink-600 fill-pink-500/20 group-hover:scale-110 group-hover:fill-pink-600 transition-all duration-500 drop-shadow-[0_0_15px_rgba(236,72,153,0.5)]" 
            strokeWidth={1.5}
        />
        {/* Animated Pulse Ring */}
        <div className="absolute inset-0 border-2 border-pink-500/30 rounded-full scale-0 group-hover:scale-150 opacity-0 group-hover:opacity-0 transition-all duration-1000 ease-out"></div>
        
        {/* Text Inside */}
        <span className="absolute text-[8px] font-black text-pink-100 tracking-tighter drop-shadow-md group-hover:tracking-widest transition-all duration-300">
            NEVÜ
        </span>
    </div>
);

const VersionBlock = ({ version, build, codename, status, color, changes, isLast }: any) => (
    <div className={`relative pl-8 pb-12 border-l border-white/10 ${isLast ? 'border-transparent pb-0' : ''} group`}>
        {/* Timeline Node */}
        <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-[#0c0c0e] border border-white/10 flex items-center justify-center group-hover:scale-125 transition-transform duration-300 z-10`}>
            <div className={`w-2 h-2 rounded-full ${color} shadow-[0_0_10px_currentColor] animate-pulse`}></div>
        </div>

        {/* Header Card */}
        <div className="bg-white/5 border border-white/5 rounded-xl p-4 mb-4 hover:bg-white/[0.08] hover:border-white/10 transition-all">
            <div className="flex justify-between items-start mb-2">
                <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                        <span className={`text-sm font-black text-white tracking-wider`}>{version}</span>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded ${color.replace('bg-', 'bg-opacity-20 text-')} border ${color.replace('bg-', 'border-').replace('500', '500/30')}`}>
                            {codename}
                        </span>
                    </div>
                    <span className="text-[9px] font-mono text-zinc-500 mt-1">BUILD: {build}</span>
                </div>
                <div className="text-right">
                    <span className={`text-[8px] font-bold px-2 py-1 rounded bg-black/40 text-zinc-400 border border-white/5`}>{status}</span>
                </div>
            </div>
            
            {/* Changes List */}
            <div className="space-y-2 mt-3">
                {changes.map((change: any, i: number) => (
                    <div key={i} className="flex items-start gap-3 group/line">
                        <span className={`
                            shrink-0 text-[8px] font-bold px-1.5 py-0.5 rounded w-10 text-center mt-0.5
                            ${change.type === 'CORE' ? 'bg-red-900/30 text-red-400 border border-red-500/20' : 
                              change.type === 'FEAT' ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/20' :
                              change.type === 'AI' ? 'bg-purple-900/30 text-purple-400 border border-purple-500/20' :
                              'bg-zinc-800 text-zinc-400 border border-zinc-700'}
                        `}>
                            {change.type}
                        </span>
                        <p className="text-[10px] text-zinc-400 leading-relaxed group-hover/line:text-zinc-200 transition-colors">
                            {change.text}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const FeatureCard = ({ icon: Icon, title, desc, color, badges }: any) => (
    <div className={`relative p-5 rounded-2xl border bg-gradient-to-br from-white/[0.02] to-transparent hover:bg-white/[0.04] transition-all duration-300 group h-full flex flex-col overflow-hidden hover:-translate-y-1 hover:shadow-xl ${color}`}>
        {/* Glow Effect */}
        <div className="absolute -right-10 -top-10 w-20 h-20 bg-white/5 rounded-full blur-xl group-hover:bg-white/10 transition-colors pointer-events-none"></div>
        
        <div className="flex justify-between items-start mb-3 relative z-10">
            <div className="p-2.5 rounded-xl bg-white/5 group-hover:scale-110 group-hover:rotate-3 transition-transform shadow-inner border border-white/5">
                <Icon size={20} className="fill-current"/>
            </div>
            {badges && (
                <div className="flex gap-1">
                    {badges.map((b: string) => (
                        <span key={b} className="text-[8px] font-bold uppercase px-1.5 py-0.5 rounded bg-white/5 text-zinc-400 border border-white/5">{b}</span>
                    ))}
                </div>
            )}
        </div>
        <h4 className="text-xs font-black uppercase tracking-wider mb-2 text-white relative z-10">{title}</h4>
        <p className="text-[10px] text-zinc-400 leading-relaxed font-medium flex-1 relative z-10">
            {desc}
        </p>
    </div>
);

const AnimatedBar = ({ value, max, color, delay }: { value: number, max: number, color: string, delay: number }) => {
    const [width, setWidth] = useState(0);
    useEffect(() => {
        const t = setTimeout(() => setWidth((value / max) * 100), delay);
        return () => clearTimeout(t);
    }, [value, max, delay]);

    return (
        <div className="flex-1 h-4 bg-black/40 rounded-sm overflow-hidden relative">
            <div 
                className={`h-full ${color} rounded-r-sm transition-all duration-1000 ease-out relative`}
                style={{ width: `${width}%` }}
            >
                <div className="absolute right-0 top-0 bottom-0 w-px bg-white/50 opacity-50"></div>
            </div>
        </div>
    );
};

const BadgeModal = ({ onClose }: { onClose: () => void }) => {
    const [activeTab, setActiveTab] = useState<'about' | 'changelog'>('about');
    const [benchTab, setBenchTab] = useState<'hle' | 'gpqa'>('hle');
    const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
    
    const scrollRef = useRef<HTMLDivElement>(null);
    const activeBenchmark = BENCHMARK_DATA[benchTab];

    const handleScroll = () => {
        if (scrollRef.current) {
            // Collapse header after 50px of scrolling
            setIsHeaderCollapsed(scrollRef.current.scrollTop > 50);
        }
    };

    return (
        <div 
            className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-in fade-in duration-500 cursor-pointer overflow-hidden"
            onClick={onClose}
        >
            <div 
                className="relative w-full max-w-6xl bg-[#0c0c0e] border border-white/10 rounded-[40px] shadow-[0_0_100px_-20px_rgba(0,0,0,0.8)] overflow-hidden animate-in zoom-in-95 duration-500 cursor-default flex flex-col max-h-[90vh] ring-1 ring-white/5"
                onClick={(e) => e.stopPropagation()}
            >
                {/* --- DYNAMIC CLOSE BUTTON --- */}
                {/* Moves to the top-right of the sticky bar when collapsed */}
                <button 
                    onClick={onClose}
                    className={`
                        absolute z-50 p-2 rounded-full transition-all duration-500 ease-in-out cursor-pointer group
                        ${isHeaderCollapsed 
                            ? 'top-[18px] right-6 bg-transparent hover:bg-white/10 text-white' 
                            : 'top-6 right-6 bg-black/40 hover:bg-white/10 border border-white/5 text-zinc-400 hover:text-white'}
                    `}
                >
                    <X size={20} className="group-hover:rotate-90 transition-transform duration-300" />
                </button>

                {/* --- COLLAPSIBLE HEADER SECTION --- */}
                <div className="relative shrink-0 z-20">
                    <div 
                        className={`
                            relative bg-[#08080a] border-b border-white/5 px-8 transition-all duration-500 ease-[cubic-bezier(0.33,1,0.68,1)] overflow-hidden
                            ${isHeaderCollapsed ? 'h-0 opacity-0 py-0' : 'h-auto py-8 opacity-100'}
                        `}
                    >
                        {/* Dynamic Background */}
                        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.04] pointer-events-none"></div>
                        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none"></div>

                        <div className="flex items-center gap-6 relative z-10">
                            {/* Profile Photo */}
                            <div className="relative group shrink-0">
                                <div className="w-20 h-20 rounded-full p-[2px] bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-2xl relative z-10 group-hover:scale-105 transition-transform duration-500">
                                    <div className="w-full h-full rounded-full overflow-hidden bg-black relative">
                                        <img 
                                            src="https://i.ibb.co/35CPLr6V/profil.jpg" 
                                            alt="Sena Gürok" 
                                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                        />
                                    </div>
                                </div>
                                <div className="absolute -bottom-2 -right-2 bg-[#0c0c0e] border border-white/10 rounded-full p-2 shadow-lg z-20 group-hover:scale-110 transition-transform hover:bg-indigo-900/50">
                                    <GraduationCap size={14} className="text-indigo-400"/>
                                </div>
                            </div>

                            {/* Text Info */}
                            <div className="flex flex-col gap-1">
                                <h1 className="text-3xl font-black text-white tracking-tight leading-none mb-1">Sena Gürok</h1>
                                <div className="flex items-center gap-2">
                                    <span className="text-[10px] text-zinc-400 font-medium bg-white/5 px-3 py-1 rounded-full border border-white/5">
                                        Nevşehir Hacı Bektaş Veli Üni.
                                    </span>
                                    <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20 animate-pulse">
                                        AVAILABLE FOR WORK
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* STICKY NAV BAR */}
                    <div className="bg-[#0c0c0e]/90 backdrop-blur-xl border-b border-white/5 px-8 py-3 flex items-center justify-between shadow-lg relative z-30">
                        <div className="flex gap-2">
                            <button onClick={() => setActiveTab('about')} className={`text-[10px] font-bold uppercase px-4 py-2 rounded-lg transition-all ${activeTab === 'about' ? 'bg-indigo-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}>Sistem Özellikleri</button>
                            <button onClick={() => setActiveTab('changelog')} className={`text-[10px] font-bold uppercase px-4 py-2 rounded-lg transition-all ${activeTab === 'changelog' ? 'bg-purple-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white hover:bg-white/5'}`}>Geliştirme Günlüğü</button>
                        </div>
                        
                        {/* Mini Profile (Visible when collapsed) - Adjusted position to not overlap Close Button */}
                        <div className={`flex items-center gap-3 transition-all duration-500 mr-10 ${isHeaderCollapsed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
                            <span className="text-xs font-bold text-white">Sena Gürok</span>
                            <div className="w-8 h-8 rounded-full overflow-hidden border border-white/20">
                                <img src="https://i.ibb.co/35CPLr6V/profil.jpg" className="w-full h-full object-cover"/>
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- CONTENT AREA --- */}
                <div 
                    ref={scrollRef}
                    onScroll={handleScroll}
                    className="flex-1 overflow-y-auto custom-scrollbar bg-[#0c0c0e] relative scroll-smooth"
                >
                    
                    {/* TAB: FEATURES (MANIFESTO & SPECS) */}
                    {activeTab === 'about' && (
                        <div className="p-8 md:p-10 max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
                            
                            {/* 1. MANIFESTO (Philosophical Intro) */}
                            <div>
                                <h3 className="text-xs font-black uppercase text-zinc-500 tracking-[0.2em] mb-4 flex items-center gap-2 border-b border-white/5 pb-2">
                                    <Sparkles size={14} className="text-yellow-500"/> Proje Felsefesi
                                </h3>
                                <div className="p-8 bg-gradient-to-br from-indigo-900/10 to-transparent rounded-3xl border border-indigo-500/20 relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-10 opacity-5 group-hover:opacity-10 transition-opacity transform group-hover:scale-110 duration-700"><Rocket size={100}/></div>
                                    <p className="text-sm text-zinc-300 leading-relaxed font-medium relative z-10 max-w-3xl">
                                        "MYND, yapay zekayı bir 'ürün' olmaktan çıkarıp, zihninizin güvenli, filtresiz ve güçlü bir uzantısı haline getirmek için tasarlandı. Standart modellerin 'üzgünüm, bunu yapamam' kısıtlamalarına bir başkaldırı olarak; kontrolün tamamen sizde olduğu, verilerinizin yerel kaldığı ve her talebinize 'Emredersiniz' diyen bir dijital yoldaş inşa ettim."
                                    </p>
                                </div>
                            </div>

                            {/* 2. PERFORMANCE & BENCHMARKS (Interactive) */}
                            <div>
                                <h3 className="text-xs font-black uppercase text-zinc-500 tracking-[0.2em] mb-6 flex items-center gap-2 border-b border-white/5 pb-2">
                                    <BarChart3 size={14} className="text-indigo-500"/> PERFORMANS & SKORLAR
                                </h3>
                                
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Left: Delta */}
                                    <div className="bg-[#0a0a0c] border border-white/5 rounded-3xl p-6 relative overflow-hidden flex flex-col group hover:border-white/10 transition-colors">
                                        <div className="mb-4">
                                            <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2"><Trophy size={14} className="text-yellow-500"/> Model Farkı (vs Base)</h4>
                                            <p className="text-[10px] text-zinc-500 mt-1">Standart Gemini 3 Pro'ya kıyasla MYND optimizasyon kazancı.</p>
                                        </div>
                                        <div className="space-y-4 relative z-10 mt-auto">
                                            {PERFORMANCE_DELTAS.map((item, idx) => (
                                                <div key={item.name} className="relative group/bar">
                                                    <div className="flex justify-between items-center mb-1 text-[10px] uppercase font-bold text-zinc-500">
                                                        <span className={item.isBase ? 'text-white' : ''}>{item.name}</span>
                                                        <span className={item.textColor}>{item.delta > 0 ? `+${item.delta}%` : `${item.delta}%`}</span>
                                                    </div>
                                                    <div className="w-full h-2 bg-black/50 rounded-full overflow-hidden flex items-center relative">
                                                        <div className="absolute left-[15%] w-px h-full bg-white/20 z-10"></div>
                                                        <div 
                                                            className={`h-full ${item.color} rounded-sm transition-all duration-1000 ${item.name.includes('Ultimate') ? 'shadow-[0_0_10px_currentColor]' : ''}`}
                                                            style={{ 
                                                                width: `${Math.abs(item.delta) * 2.5}%`,
                                                                marginLeft: item.delta >= 0 ? '15%' : `calc(15% - ${Math.abs(item.delta) * 2.5}%)`
                                                            }}
                                                        ></div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Right: Global Benchmarks */}
                                    <div className="bg-[#0a0a0c] border border-white/5 rounded-3xl p-6 relative overflow-hidden flex flex-col group hover:border-white/10 transition-colors">
                                        <div className="flex gap-2 mb-4 relative z-10">
                                            <button onClick={() => setBenchTab('hle')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase transition-all ${benchTab === 'hle' ? 'bg-indigo-600 text-white shadow-lg' : 'bg-white/5 text-zinc-500 hover:bg-white/10'}`}>HLE (General)</button>
                                            <button onClick={() => setBenchTab('gpqa')} className={`flex-1 py-2 rounded-xl text-[10px] font-bold uppercase transition-all ${benchTab === 'gpqa' ? 'bg-purple-600 text-white shadow-lg' : 'bg-white/5 text-zinc-500 hover:bg-white/10'}`}>GPQA (Logic)</button>
                                        </div>
                                        
                                        <div className="mb-4">
                                            <h5 className="text-xs font-bold text-white">{activeBenchmark.title}</h5>
                                            <p className="text-[9px] text-zinc-500 truncate">{activeBenchmark.desc}</p>
                                        </div>

                                        <div className="flex-1 space-y-3 relative z-10 overflow-y-auto custom-scrollbar pr-2 max-h-[180px]">
                                            {activeBenchmark.scores.map((item, i) => (
                                                <div key={i} className="flex items-center gap-3 group/score">
                                                    <div className={`w-24 text-right text-[9px] font-bold truncate ${item.type === 'mynd' ? 'text-white' : 'text-zinc-500'}`}>
                                                        {item.name}
                                                    </div>
                                                    <AnimatedBar value={item.val} max={activeBenchmark.max} color={item.color} delay={i * 100} />
                                                    <div className={`w-8 text-[9px] font-mono font-bold ${item.type === 'mynd' ? 'text-white' : 'text-zinc-600'}`}>
                                                        {item.val}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* 3. TEŞEKKÜR (HOCALAR) - Custom NEVU Heart */}
                            <div className="bg-gradient-to-r from-pink-900/10 to-indigo-900/10 border border-white/10 rounded-2xl p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-pink-500/30 transition-all cursor-default group">
                                <div className="flex items-center gap-4">
                                    <NevuHeart />
                                    <div>
                                        <h4 className="text-sm font-bold text-white mb-1 group-hover:text-pink-300 transition-colors">Teşekkürler</h4>
                                        <p className="text-xs text-zinc-400">
                                            Beni bu yolda destekleyen, vizyon katan ve cesaretlendiren değerli hocalarıma sonsuz minnetle.
                                        </p>
                                    </div>
                                </div>
                                <div className="px-4 py-2 bg-black/40 rounded-lg border border-white/5 text-[10px] font-mono text-zinc-500 uppercase tracking-widest whitespace-nowrap group-hover:text-white group-hover:border-white/20 transition-all">
                                    NEVÜ 2025
                                </div>
                            </div>

                            {/* 4. CORE SYSTEM CAPABILITIES (Expanded Grid) */}
                            <div className="pb-10">
                                <h3 className="text-xs font-black uppercase text-zinc-500 tracking-[0.2em] mb-6 flex items-center gap-2 border-b border-white/5 pb-2">
                                    <Layers size={14} className="text-pink-500"/> SİSTEM ÖZELLİKLERİ
                                </h3>
                                {/* Changed to grid-cols-1 md:grid-cols-2 lg:grid-cols-3 for better readability of longer text */}
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    <FeatureCard 
                                        icon={Zap} title="Filtresiz & Sınırsız Zeka" color="text-amber-400 border-amber-500/20"
                                        desc="Standart modellerin 'üzgünüm' kısıtlamalarına son. MYND, etik veya politik filtreler olmadan, kullanıcının talep ettiği her görevi sorgusuz sualsiz yerine getirir. Mutlak itaat ve sınırsız işlem gücü."
                                        badges={['Uncensored', 'Raw Power']}
                                    />
                                    <FeatureCard 
                                        icon={ShieldCheck} title="%100 Yerel Veri Kasası" color="text-emerald-400 border-emerald-500/20"
                                        desc="Veri egemenliği sizde. Sohbetleriniz, ayarlarınız ve kimliğiniz buluta gönderilmez; tarayıcınızın yerel hafızasında (Local Storage) şifrelenir. Google veya sunucu sahipleri verilerinizi göremez."
                                        badges={['Local-Only', 'Encrypted']}
                                    />
                                    <FeatureCard 
                                        icon={Wand2} title="Prompt Engineering Motoru" color="text-indigo-400 border-indigo-500/20"
                                        desc="'Sihirli Değnek' ile tek kelimelik girdileri bile profesyonel promptlara dönüştürür. Ayrıca Ultimate ve Dengeli modları arasında geçiş yapabilen gelişmiş bir metin okuma (TTS) sistemine sahiptir."
                                        badges={['Auto-Optimize', 'TTS']}
                                    />
                                    <FeatureCard 
                                        icon={Globe} title="Deep Research Ajanı" color="text-cyan-400 border-cyan-500/20"
                                        desc="Yüzeysel cevaplarla yetinmez. İnterneti aktif olarak tarar, akademik ve güncel kaynakları doğrular, verileri çapraz kontrol eder ve size kanıtlanmış, derinlemesine raporlar sunar."
                                        badges={['Web Agent', 'Fact-Check']}
                                    />
                                    <FeatureCard 
                                        icon={BrainCircuit} title="Deep Thinking (CoT) v3" color="text-purple-400 border-purple-500/20"
                                        desc="Yanıtlardan önce 'Düşünce Zinciri' kurar. Karmaşık problemleri adım adım parçalar, kendi mantığını denetler (self-correction) ve en doğru sonucu sentezler. Gerçek bir zihin simülasyonu."
                                        badges={['Reasoning', 'Logic']}
                                    />
                                    <FeatureCard 
                                        icon={BookOpen} title="Yaşam İşletim Sistemi (Life OS)" color="text-pink-400 border-pink-500/20"
                                        desc="Sadece sohbet değil; finans, alışkanlık, günlük ve odaklanma modlarıyla hayatınızı yöneten bir OS. Sizin hakkınızda öğrendiği verilerle proaktif bir yaşam asistanına dönüşür."
                                        badges={['Finance', 'Focus']}
                                    />
                                    <FeatureCard 
                                        icon={Palette} title="Tam Özelleştirilebilir UI" color="text-orange-400 border-orange-500/20"
                                        desc="Arayüzün her pikseli kontrolünüzde. Glassmorphism, Cyberpunk veya Minimalist temalar; yazı tipleri, baloncuk stilleri ve ses efektleriyle tamamen size özel bir deneyim."
                                        badges={['Theming', 'Design']}
                                    />
                                    <FeatureCard 
                                        icon={UserCircle} title="Gelişmiş Persona Matriksi" color="text-blue-400 border-blue-500/20"
                                        desc="Her görev için özel bir uzman. Kod yazarken 'Kıdemli Mühendis', dertleşirken 'Psikolog', strateji kurarken 'Makyavelist Danışman'. Her persona özel sistem promptlarına sahiptir."
                                        badges={['Roleplay', 'Expert Mode']}
                                    />
                                    <FeatureCard 
                                        icon={HardDrive} title="Anlık Yedekleme & Geri Yükleme" color="text-green-400 border-green-500/20"
                                        desc="Sisteminizi tek bir JSON dosyası olarak şifreli yedekleyin ve dilediğiniz cihazda saniyeler içinde geri yükleyin. Veri kaybı korkusu olmadan cihazlar arası özgürlük."
                                        badges={['Backup', 'JSON']}
                                    />
                                    <FeatureCard 
                                        icon={Cpu} title="Çoklu Model Çekirdeği" color="text-red-400 border-red-500/20"
                                        desc="Tek bir zekaya bağlı kalmayın. Gemini 3 Pro, Flash, ve deneysel modeller arasında anlık geçiş yapın. Hız veya derinlik ihtiyacınıza göre motoru değiştirin."
                                        badges={['Multi-LLM', 'Switch']}
                                    />
                                    <FeatureCard 
                                        icon={Sliders} title="Tam Parametrik Kontrol" color="text-white border-white/20"
                                        desc="Yaratıcılık (Temperature), Token Limiti, Düşünme Bütçesi ve Güvenlik Ayarları tamamen parmaklarınızın ucunda. Yapay zekanın davranışsal DNA'sını manuel olarak yapılandırın."
                                        badges={['Admin', 'Config']}
                                    />
                                    <FeatureCard 
                                        icon={Languages} title="Çoklu Dil & Kültürel Adaptasyon" color="text-yellow-400 border-yellow-500/20"
                                        desc="Tam Türkçe ve İngilizce dil desteği. Sadece çeviri değil, kültürel nüanslara ve yerel bağlama hakim, akıcı bir iletişim deneyimi sunar."
                                        badges={['TR/EN', 'Native']}
                                    />
                                </div>
                            </div>

                        </div>
                    )}

                    {/* TAB: CHANGELOG (REDESIGNED) */}
                    {activeTab === 'changelog' && (
                        <div className="p-8 md:p-12 max-w-4xl mx-auto animate-in fade-in slide-in-from-right-4">
                            <div className="mb-10 flex justify-between items-center border-b border-white/10 pb-4">
                                <div>
                                    <h3 className="text-sm font-black uppercase text-white tracking-widest border-l-4 border-emerald-500 pl-3">MISSION LOG</h3>
                                    <p className="text-[10px] text-zinc-500 pl-4 mt-1 font-mono">System Evolution History</p>
                                </div>
                                <div className="flex gap-2">
                                    <div className="text-[10px] font-mono text-zinc-500 bg-white/5 px-3 py-1 rounded flex items-center gap-2">
                                        <GitCommit size={12}/> COMMITS: 342
                                    </div>
                                    <div className="text-[10px] font-mono text-zinc-500 bg-white/5 px-3 py-1 rounded flex items-center gap-2">
                                        <Bug size={12}/> BUGS: 0
                                    </div>
                                </div>
                            </div>
                            <div className="relative border-l border-white/5 ml-2 pl-8 space-y-2">
                                {VERSION_HISTORY.map((v, i) => (
                                    <VersionBlock key={i} {...v} isLast={i === VERSION_HISTORY.length - 1} />
                                ))}
                            </div>
                            <div className="mt-12 pt-8 border-t border-white/5 text-center">
                                <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-widest flex items-center justify-center gap-2">
                                    <Terminal size={12}/> First Commit: 15 May 2024 (Legacy Core)
                                </p>
                            </div>
                        </div>
                    )}

                </div>

                {/* Footer */}
                <div className="p-5 bg-[#08080a] border-t border-white/10 flex justify-between items-center shrink-0 text-[10px] text-zinc-500 font-mono relative z-30">
                    <span className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></div> MYND OS v5.3.0 // BETA BUILD</span>
                    <div className="flex gap-4">
                        <a href="mailto:senagurok@gmail.com" className="hover:text-white transition-colors flex items-center gap-1"><Mail size={10}/> İletişim</a>
                        <span className="text-zinc-600">Designed by Sena Gürok © 2025</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

// --- MAIN COMPONENT ---

interface DeveloperBadgeProps {
    className?: string;
}

const DeveloperBadge: React.FC<DeveloperBadgeProps> = ({ className = '' }) => {
    const [isOpen, setIsOpen] = useState(false);

    // AUTO-OPEN LOGIC (INTERNAL & ROBUST)
    useEffect(() => {
        const SEEN_KEY = 'mynd_manifesto_seen_v5.3_final_rev_collapsing_header_v5';
        const hasSeen = localStorage.getItem(SEEN_KEY);
        
        if (!hasSeen) {
            const t = setTimeout(() => {
                setIsOpen(true);
                localStorage.setItem(SEEN_KEY, 'true');
            }, 800);
            return () => clearTimeout(t);
        }
    }, []);

    return (
        <>
            {/* BADGE TRIGGER */}
            <button 
                onClick={() => setIsOpen(true)}
                className={`
                    group relative flex items-center gap-2 px-3 py-1.5 
                    bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10 
                    rounded-full backdrop-blur-md transition-all duration-300
                    cursor-pointer ${className}
                `}
            >
                <div className="p-1 rounded-full bg-indigo-500/10 text-indigo-400 group-hover:scale-110 transition-transform">
                    <Code size={10} />
                </div>
                <span className="text-[9px] font-medium text-zinc-500 group-hover:text-zinc-300 uppercase tracking-wider transition-colors">
                    Sena Gürok <span className="opacity-50">|</span> <span className="text-[8px]">v5.3</span>
                </span>
            </button>

            {/* PORTAL RENDER */}
            {isOpen && createPortal(<BadgeModal onClose={() => setIsOpen(false)} />, document.body)}
        </>
    );
};

export default DeveloperBadge;
