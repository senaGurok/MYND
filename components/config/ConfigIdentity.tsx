
import React, { useRef, useState, useEffect } from 'react';
import { UserProfile, Language, User } from '../../types';
import { authService } from '../../services/authService';
import { storageService } from '../../services/storageService';
import { 
    Camera, Edit2, Check, Shield, Lock, Activity, 
    Calendar, Key, Fingerprint, Zap, RefreshCw, Crown, 
    Terminal, Search, Database, LogOut, GraduationCap, Award, Heart, ShieldCheck,
    Clock, Cpu, BarChart3, UserCircle, Save
} from 'lucide-react';
import DynamicAvatar from '../DynamicAvatar';
import { audioService } from '../../services/audioService';
import AccessTag from '../AccessTag';

interface ConfigIdentityProps {
    userProfile?: UserProfile;
    onUpdateProfile: (p: UserProfile) => void;
    localDisplayName: string;
    setLocalDisplayName: (s: string) => void;
    language: Language;
    setLanguage: (l: Language) => void;
}

const ConfigIdentity: React.FC<ConfigIdentityProps> = ({ 
    userProfile, onUpdateProfile, localDisplayName, setLocalDisplayName 
}) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [currentUser, setCurrentUser] = useState<User | null>(authService.getCurrentUser());
    const [isEditingName, setIsEditingName] = useState(false);
    
    // Password Change State
    const [passState, setPassState] = useState({ old: '', new: '', confirm: '' });
    const [passMsg, setPassMsg] = useState<{type: 'error' | 'success', text: string} | null>(null);

    // Stats State
    const [stats, setStats] = useState({ 
        loginCount: 0, 
        daysActive: 0, 
        lastActive: 'Now',
        storageUsed: '0 KB',
        totalMessages: 0
    });

    useEffect(() => {
        // Calculate Stats
        const logs = storageService.getLogs();
        const sessions = storageService.getSessions();
        const myLogs = logs.filter(l => l.userId === currentUser?.username);
        const logins = myLogs.filter(l => l.action === 'User Login').length;
        
        const createdAt = currentUser?.createdAt || Date.now();
        const days = Math.floor((Date.now() - createdAt) / (1000 * 60 * 60 * 24));
        
        const usage = (JSON.stringify(localStorage).length / 1024).toFixed(1);
        const msgs = sessions.reduce((acc, s) => acc + s.messages.length, 0);

        setStats({
            loginCount: logins || 1,
            daysActive: days,
            lastActive: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
            storageUsed: `${usage} KB`,
            totalMessages: msgs
        });
    }, [currentUser]);

    const handleProfileImage = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if(file) {
          const reader = new FileReader();
          reader.onloadend = () => {
              onUpdateProfile({ ...userProfile, avatarBase64: reader.result as string });
              audioService.playSuccess();
          };
          reader.readAsDataURL(file);
        }
    };

    const saveName = () => {
        onUpdateProfile({...userProfile, displayName: localDisplayName});
        setIsEditingName(false);
        audioService.playSuccess();
    };

    const handleChangePassword = () => {
        if (!passState.new || !passState.confirm) {
            setPassMsg({ type: 'error', text: 'Alanlar boş bırakılamaz.' });
            return;
        }
        if (passState.new !== passState.confirm) {
            setPassMsg({ type: 'error', text: 'Şifreler eşleşmiyor.' });
            return;
        }
        if (passState.new.length < 6) {
            setPassMsg({ type: 'error', text: 'Şifre en az 6 karakter olmalı.' });
            return;
        }

        // In a real app we check old password, but local storage auth is simple
        authService.changePassword(passState.new);
        setPassMsg({ type: 'success', text: 'Şifre başarıyla güncellendi.' });
        setPassState({ old: '', new: '', confirm: '' });
        audioService.playSuccess();
        
        setTimeout(() => setPassMsg(null), 3000);
    };

    const isAcademic = currentUser?.role === 'academic';

    // Helper for Stat Card
    const StatCard = ({ label, value, icon: Icon, color }: any) => (
        <div className="bg-[#0f0f11] border border-white/5 rounded-2xl p-5 flex items-center justify-between group hover:border-white/10 transition-all">
            <div>
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">{label}</p>
                <p className="text-2xl font-mono font-bold text-white">{value}</p>
            </div>
            <div className={`p-3 rounded-xl bg-${color}-500/10 text-${color}-400 border border-${color}-500/20 group-hover:scale-110 transition-transform`}>
                <Icon size={20} />
            </div>
        </div>
    );

    return (
        <div className="grid grid-cols-12 gap-6 animate-in fade-in slide-in-from-right-4 duration-500 pb-10">
            
            {/* 1. HERO PROFILE BANNER (FULL WIDTH) */}
            <div className="col-span-12 relative rounded-[32px] overflow-hidden border border-white/10 bg-[#08080a] group h-64 shadow-2xl">
                {/* Background Pattern */}
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05]"></div>
                <div className={`absolute inset-0 bg-gradient-to-r ${isAcademic ? 'from-amber-900/40 via-black to-black' : 'from-indigo-900/40 via-black to-black'}`}></div>
                
                <div className="absolute inset-0 flex items-center px-10 gap-8">
                    {/* Avatar with Ring */}
                    <div className="relative group/avatar cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                        <div className={`absolute inset-[-4px] rounded-full border-2 border-dashed ${isAcademic ? 'border-amber-500/30' : 'border-indigo-500/30'} animate-[spin_30s_linear_infinite]`}></div>
                        
                        {/* FIXED CONTAINER: Added justify-center items-center for perfect centering */}
                        <div className={`w-32 h-32 rounded-full overflow-hidden border-4 flex items-center justify-center ${isAcademic ? 'border-amber-500/20' : 'border-white/10'} shadow-2xl relative z-10 bg-black`}>
                            {userProfile?.avatarBase64 ? (
                                <img src={userProfile.avatarBase64} alt="Profile" className="w-full h-full object-cover object-center" />
                            ) : (
                                <DynamicAvatar username={currentUser?.username || 'User'} size="2xl" className="w-full h-full" isGlowing={false}/>
                            )}
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover/avatar:opacity-100 transition-opacity backdrop-blur-sm">
                                <Camera size={24} className="text-white"/>
                            </div>
                        </div>
                        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleProfileImage}/>
                    </div>

                    {/* Name & Role Info */}
                    <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                            {isEditingName ? (
                                <div className="flex items-center gap-2">
                                    <input 
                                        value={localDisplayName} 
                                        onChange={e => setLocalDisplayName(e.target.value)} 
                                        className="bg-white/10 border border-white/20 rounded-lg py-1 px-3 text-2xl font-black text-white uppercase focus:border-indigo-500 outline-none"
                                        autoFocus
                                        onKeyDown={(e) => { if(e.key === 'Enter') saveName(); }}
                                    />
                                    <button onClick={saveName} className="p-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-500"><Check size={16}/></button>
                                </div>
                            ) : (
                                <h1 className="text-4xl font-black text-white uppercase tracking-tight flex items-center gap-3">
                                    {localDisplayName || currentUser?.username || 'UNKNOWN'}
                                    <button onClick={() => setIsEditingName(true)} className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-white transition-opacity"><Edit2 size={18}/></button>
                                </h1>
                            )}
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${
                                isAcademic ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' :
                                'bg-indigo-500/10 border-indigo-500/30 text-indigo-400'
                            }`}>
                                {isAcademic ? 'Akademik Yetki' : (currentUser?.role || 'Operator')}
                            </span>
                            {currentUser?.accessTag && currentUser.accessTag !== 'none' && (
                                <AccessTag type={currentUser.accessTag} size="sm" />
                            )}
                            <span className="text-[10px] text-zinc-500 font-mono">ID: {currentUser?.id.slice(0,8)}</span>
                        </div>
                    </div>

                    {/* Large Badge (Right Side) */}
                    <div className="hidden lg:block opacity-20 transform rotate-12 scale-150 pointer-events-none">
                        {isAcademic ? <GraduationCap size={180} className="text-amber-500"/> : <Fingerprint size={180} className="text-zinc-500"/>}
                    </div>
                </div>
            </div>

            {/* 2. STATS GRID (4 Columns) */}
            <div className="col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard label="Toplam Oturum" value={stats.loginCount} icon={Activity} color="blue" />
                <StatCard label="Aktif Gün" value={stats.daysActive} icon={Calendar} color="emerald" />
                <StatCard label="Veri Kullanımı" value={stats.storageUsed} icon={Database} color="purple" />
                <StatCard label="Mesaj Sayısı" value={stats.totalMessages} icon={BarChart3} color="orange" />
            </div>

            {/* 3. SECURITY & SETTINGS (8 Columns) */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
                
                {/* Security Vault */}
                <div className="bg-[#0f0f11] border border-white/5 rounded-3xl p-8 relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-8">
                        <div className="p-3 bg-red-500/10 rounded-2xl text-red-400 border border-red-500/20"><ShieldCheck size={24}/></div>
                        <div>
                            <h3 className="text-lg font-bold text-white">Güvenlik Merkezi</h3>
                            <p className="text-xs text-zinc-500">Şifreleme ve erişim anahtarları.</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase font-bold text-zinc-500">Yeni Şifre</label>
                                <div className="relative">
                                    <Lock size={14} className="absolute left-3 top-3 text-zinc-600"/>
                                    <input 
                                        type="password" 
                                        value={passState.new}
                                        onChange={e => setPassState({...passState, new: e.target.value})}
                                        className="w-full bg-black border border-white/10 rounded-xl py-2.5 pl-9 pr-4 text-xs text-white focus:border-red-500 outline-none transition-colors"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-[10px] uppercase font-bold text-zinc-500">Tekrar</label>
                                <div className="relative">
                                    <Lock size={14} className="absolute left-3 top-3 text-zinc-600"/>
                                    <input 
                                        type="password" 
                                        value={passState.confirm}
                                        onChange={e => setPassState({...passState, confirm: e.target.value})}
                                        className="w-full bg-black border border-white/10 rounded-xl py-2.5 pl-9 pr-4 text-xs text-white focus:border-red-500 outline-none transition-colors"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                            <div className="flex justify-between items-center pt-2">
                                {passMsg ? (
                                    <span className={`text-[10px] font-bold ${passMsg.type === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                                        {passMsg.text}
                                    </span>
                                ) : <span></span>}
                                <button onClick={handleChangePassword} className="px-5 py-2.5 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/30 font-bold uppercase text-[10px] rounded-xl transition-all flex items-center gap-2">
                                    <Key size={12}/> Şifreyi Güncelle
                                </button>
                            </div>
                        </div>

                        {/* Recent Activity Log Placeholder */}
                        <div className="bg-black/20 rounded-2xl border border-white/5 p-5">
                            <h4 className="text-[10px] font-bold text-zinc-500 uppercase mb-3 flex items-center gap-2"><Clock size={12}/> Son Erişimler</h4>
                            <div className="space-y-2">
                                {[1,2,3].map(i => (
                                    <div key={i} className="flex justify-between items-center text-[10px] text-zinc-400 py-1 border-b border-white/5 last:border-0">
                                        <span>Giriş Yapıldı</span>
                                        <span className="font-mono text-zinc-600">Bugün, 14:0{i}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 4. ROLE / PRIVILEGE CARD (4 Columns) */}
            <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
                {isAcademic ? (
                    <div className="bg-gradient-to-br from-amber-950/40 to-[#0f0f11] border border-amber-500/20 rounded-3xl p-8 relative overflow-hidden h-full">
                        <div className="absolute top-0 right-0 p-6 opacity-10"><Crown size={80} className="text-amber-500"/></div>
                        
                        <div className="flex items-center gap-4 mb-6 relative z-10">
                            <div className="p-3 bg-amber-500/10 rounded-2xl text-amber-400 border border-amber-500/20">
                                <GraduationCap size={24}/>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">Akademik Ayrıcalıklar</h3>
                                <p className="text-xs text-zinc-500">Özel yetki matriksi.</p>
                            </div>
                        </div>

                        <div className="space-y-3 relative z-10">
                            <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex items-center gap-3">
                                <Crown size={16} className="text-amber-400"/>
                                <span className="text-[10px] text-amber-200 font-bold uppercase">Sınırsız Token Erişimi</span>
                            </div>
                            <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex items-center gap-3">
                                <ShieldCheck size={16} className="text-amber-400"/>
                                <span className="text-[10px] text-amber-200 font-bold uppercase">Tam Veri Gizliliği</span>
                            </div>
                            <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex items-center gap-3">
                                <Zap size={16} className="text-amber-400"/>
                                <span className="text-[10px] text-amber-200 font-bold uppercase">Öncelikli İşlem Gücü</span>
                            </div>
                        </div>

                        <div className="mt-6 pt-4 border-t border-amber-500/10 flex items-center gap-3">
                            <Heart size={16} className="text-amber-500 fill-amber-500/20 animate-pulse"/>
                            <p className="text-[10px] text-amber-200/60 font-serif italic leading-tight">
                                "Beni yetiştiren, bana vizyon katan değerli hocama sonsuz saygılarımla."
                            </p>
                        </div>
                    </div>
                ) : (
                    <div className="bg-[#0f0f11] border border-white/5 rounded-3xl p-8 relative overflow-hidden h-full">
                        <div className="flex items-center gap-4 mb-6 relative z-10">
                            <div className="p-3 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20">
                                <Shield size={24}/>
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white">Yetki Matriksi</h3>
                                <p className="text-xs text-zinc-500">Aktif sistem protokolleri.</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 relative z-10">
                            {['God Mode', 'Vertex AI', 'Konsey', 'Yönetim', 'Kodlama', 'Grounding'].map(perm => (
                                <div key={perm} className="p-3 bg-black/40 rounded-xl border border-white/5 flex flex-col items-center justify-center gap-1">
                                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_5px_lime]"></div>
                                    <span className="text-[9px] font-bold text-zinc-400 uppercase">{perm}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

        </div>
    );
};

export default ConfigIdentity;
