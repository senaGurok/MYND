
import React, { useState, useEffect } from 'react';
import { User, AdminSettings, Message } from '../../../types';
import { authService } from '../../../services/authService';
import { 
  Users, Search, Save, UserCircle, Palette, Lock, Database, RefreshCw, Key, Power, XCircle,
  Eye, Sparkles, Crown, Zap, Ghost, Flame, Shield, Star, Heart, Skull, CheckCircle2,
  Activity, Radio, Aperture, Disc, Trash2, Hexagon, Maximize, BoxSelect, Sun, BadgeCheck, Info
} from 'lucide-react';
import TierBadgePreview from '../TierBadgePreview';
import MessageBubble from '../../MessageBubble'; 
import DynamicAvatar from '../../DynamicAvatar';
import AccessTag from '../../AccessTag';

// --- CONSTANTS FOR VISUAL SELECTORS ---
const NAME_EFFECTS = ['none', 'glow', 'fire', 'glitch', 'neon', 'matrix', 'gold', 'ice', 'cosmic', 'crimson_flame', 'void', 'titanium'];
const AVATAR_ANIMATIONS = ['none', 'pulse_ring', 'spin_slow', 'breathing_glow', 'electric_arc', 'fire_aura', 'ripple', 'radar_sweep'];
const BUBBLE_EFFECTS = ['none', 'liquid_metal', 'cosmic_dust', 'cyber_grid', 'glass_prism', 'neon_pulse', 'magma_flow', 'shimmer'];
const DECORATIONS = ['none', 'crown', 'verified', 'ghost', 'lightning', 'heart', 'star', 'shield', 'skull', 'flame', 'ribbon_vip', 'ribbon_new', 'ribbon_hot'];
const CORNER_BADGES = ['none', 'vip', 'pro', 'dev', 'hq', 'king', 'queen', 'ai', 'bot', 'ops'];
const BORDER_STYLES = ['none', 'solid', 'dashed', 'neon_blue', 'neon_pink', 'neon_gold', 'gradient_flow', 'double_gold', 'glitch_border'];
const ACCESS_TAGS = ['none', 'supreme', 'root', 'celestial', 'quantum', 'void_walker', 'architect', 'chronos', 'cyber_daemon', 'seraphim'];

// --- LORE DEFINITIONS FOR ACCESS TAGS ---
const ACCESS_LORE: Record<string, string> = {
    'none': "Standart erişim protokolü. Özel bir yetki veya statü belirtmez.",
    'supreme': "MYND'ın Mutlak Otoritesi. Sistem üzerindeki en yüksek, tartışılmaz erişim seviyesi. Altın ve pembe enerji imzası taşır.",
    'root': "Çekirdek Sistem Yöneticisi. Terminal düzeyinde komut yetkisine sahip operatörler için.",
    'celestial': "Yıldızsal Yetki. Kozmik veri akışlarına erişimi olan, yüksek frekanslı varlıklar.",
    'quantum': "Olasılık Manipülatörü. Gözlemci etkisiyle sonuçları değiştirebilen belirsiz yetki.",
    'void_walker': "Gölge Operatörü. Sistem loglarında iz bırakmadan hareket eden gizli varlık.",
    'architect': "Sistem Mimarı. MYND'ın yapı taşlarını ve kurallarını yeniden yazabilen yaratıcı.",
    'chronos': "Zaman Bekçisi. Sohbet geçmişine ve zaman akışına müdahale yetkisi.",
    'cyber_daemon': "Otonom Süreç. Yarı-yapay, yarı-insan sibernetik entegrasyon seviyesi.",
    'seraphim': "Koruyucu Melek. Sistemin bütünlüğünü ve güvenliğini sağlayan en üst düzey savunma hattı."
};

interface UsersTabProps {
  settings: AdminSettings;
}

const UsersTab: React.FC<UsersTabProps> = ({ settings }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [userForm, setUserForm] = useState<Partial<User>>({});
  
  // Sub-tabs for the editor
  const [activeSubTab, setActiveSubTab] = useState<'identity' | 'cosmetics' | 'security' | 'data'>('identity');

  useEffect(() => {
    setUsers(authService.getUsers());
  }, []);

  const refreshUsers = () => {
    setUsers(authService.getUsers());
  };

  const handleApprove = (id: string) => {
    authService.approveUser(id);
    refreshUsers();
  };

  const handleDelete = (id: string) => {
    if (confirm("Delete this user? This action cannot be undone.")) {
      authService.deleteUser(id);
      refreshUsers();
      if (editingUser?.id === id) setEditingUser(null);
    }
  };

  const startEdit = (user: User) => {
    setEditingUser(user);
    setUserForm(JSON.parse(JSON.stringify(user))); // Deep copy
    setActiveSubTab('identity');
  };

  const handleImpersonate = (user: User) => {
      if(confirm(`WARNING: You are about to login as ${user.username}.\nThis will end your current admin session.`)) {
          localStorage.setItem('stans_gem_current_user', JSON.stringify(user));
          window.location.reload();
      }
  };

  const saveUser = () => {
    if (!editingUser || !userForm.id) return;
    
    try {
        let finalData = { ...userForm };
        const updated: User = { ...editingUser, ...finalData } as User;
        authService.updateUser(updated);
        refreshUsers();
        setEditingUser(null);
    } catch (e) {
        alert("Error saving user data.");
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderToggle = (label: string, checked: boolean, onChange: (val: boolean) => void) => (
      <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg border border-white/5 hover:border-white/10 transition-colors">
          <span className="text-xs font-medium text-zinc-300">{label}</span>
          <button 
            onClick={() => onChange(!checked)}
            className={`w-10 h-5 rounded-full relative transition-colors ${checked ? 'bg-indigo-500' : 'bg-zinc-700'}`}
          >
              <div className={`absolute top-1 left-1 w-3 h-3 bg-white rounded-full transition-transform ${checked ? 'translate-x-5' : 'translate-x-0'}`}></div>
          </button>
      </div>
  );

  // --- PREVIEW MESSAGE CONSTRUCTOR ---
  const getPreviewMessage = (): Message => ({
      id: 'preview-msg',
      role: 'user',
      text: "This is a live preview of the visual engine. Ribbons, borders, and gloss effects render in real-time.",
      timestamp: Date.now()
  });

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4 shrink-0">
          <div>
              <h3 className="text-lg font-black uppercase tracking-[0.2em] text-indigo-400 flex items-center gap-2"><Users size={20}/> User Database</h3>
              <p className="text-[10px] text-zinc-500 font-mono mt-1">Manage access control, visuals, and security.</p>
          </div>
          <div className="flex gap-2">
             <div className="relative">
                <input 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search operators..."
                    className="bg-black/40 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-xs text-white focus:border-indigo-500 outline-none w-48"
                />
                <Search size={14} className="absolute left-3 top-2.5 text-zinc-500"/>
             </div>
             <button onClick={refreshUsers} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"><RefreshCw size={14}/></button>
          </div>
      </div>

      <div className="flex flex-col md:flex-row gap-6 h-full overflow-hidden">
         {/* LIST SIDEBAR */}
         <div className={`w-full md:w-1/3 flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar ${editingUser ? 'hidden md:flex' : ''}`}>
             {filteredUsers.map(u => (
                <div 
                   key={u.id}
                   onClick={() => startEdit(u)}
                   className={`p-4 rounded-xl border cursor-pointer flex justify-between items-center transition-all group ${editingUser?.id === u.id ? 'bg-indigo-950/30 border-indigo-500/50 shadow-[0_0_15px_rgba(99,102,241,0.1)]' : 'bg-[#0c0c0e] border-white/5 hover:border-white/10'}`}
                >
                   <div className="flex flex-col gap-1.5">
                      <div className="flex items-center gap-2">
                         <span className={`font-bold text-sm ${u.isApproved ? 'text-white' : 'text-zinc-500'}`}>{u.username}</span>
                         {u.role === 'admin' && <Shield size={12} className="text-red-400"/>}
                         {u.role === 's3na' && <Shield size={12} className="text-pink-400"/>}
                      </div>
                      <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono text-zinc-600 uppercase bg-white/5 px-1.5 py-0.5 rounded">{u.role}</span>
                          {u.accessTag && u.accessTag !== 'none' && <AccessTag type={u.accessTag} size="sm" />}
                      </div>
                   </div>
                   <div className="flex items-center gap-2">
                      {!u.isApproved && (
                          <button onClick={(e) => { e.stopPropagation(); handleApprove(u.id); }} className="p-2 bg-emerald-900/50 text-emerald-400 rounded hover:bg-emerald-800" title="Approve"><CheckCircle2 size={14}/></button>
                      )}
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(u.id); }} className="p-2 bg-black/50 text-zinc-600 hover:text-red-500 rounded hover:bg-red-950/50 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={14}/></button>
                   </div>
                </div>
             ))}
         </div>

         {/* EDITOR PANEL */}
         <div className="flex-1 flex flex-col bg-[#0c0c0e] border border-white/10 rounded-xl overflow-hidden relative shadow-2xl">
             {editingUser ? (
                 <div className="flex flex-col h-full">
                     {/* Editor Header */}
                     <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-black/40 shrink-0">
                         <div className="flex items-center gap-4">
                             <div className="w-8 h-8 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 font-bold border border-indigo-500/30">
                                 {editingUser.username.charAt(0).toUpperCase()}
                             </div>
                             <div className="flex flex-col">
                                 <span className="text-xs font-bold uppercase text-zinc-200">{editingUser.username}</span>
                                 <span className="text-[9px] text-zinc-500 font-mono tracking-widest">{editingUser.id}</span>
                             </div>
                         </div>
                         <div className="flex gap-2">
                             {userForm.accessTag && userForm.accessTag !== 'none' && (
                                <AccessTag type={userForm.accessTag} size="sm" />
                             )}
                         </div>
                     </div>

                     {/* Sub-Tabs */}
                     <div className="flex border-b border-white/5 bg-white/[0.02]">
                         {[
                             { id: 'identity', icon: UserCircle, label: 'Identity' },
                             { id: 'cosmetics', icon: Palette, label: 'Studio' },
                             { id: 'security', icon: Lock, label: 'Security' },
                             { id: 'data', icon: Database, label: 'Data' }
                         ].map(tab => (
                             <button
                                key={tab.id}
                                onClick={() => setActiveSubTab(tab.id as any)}
                                className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 border-b-2 transition-all ${activeSubTab === tab.id ? 'border-indigo-500 text-white bg-indigo-500/5' : 'border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
                             >
                                 <tab.icon size={14}/> {tab.label}
                             </button>
                         ))}
                     </div>

                     {/* Content Area */}
                     <div className="flex-1 overflow-y-auto p-0 custom-scrollbar flex">
                         
                         {/* TAB: IDENTITY */}
                         {activeSubTab === 'identity' && (
                             <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-2 w-full">
                                 <div className="grid grid-cols-2 gap-6">
                                     <div>
                                         <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Role / Clearance</label>
                                         <select value={userForm.role} onChange={e => setUserForm({...userForm, role: e.target.value as any})} className="w-full bg-black border border-zinc-800 p-3 rounded-lg text-xs text-white uppercase focus:border-indigo-500 outline-none">
                                             <option value="user">User</option>
                                             <option value="vip">VIP</option>
                                             <option value="admin">Admin</option>
                                             <option value="s3na">S3NA (Special)</option>
                                         </select>
                                     </div>
                                     <div>
                                         <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Subscription Tier</label>
                                         <select value={userForm.tier} onChange={e => setUserForm({...userForm, tier: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-lg text-xs text-white uppercase focus:border-indigo-500 outline-none">
                                             <option value="free">Free</option>
                                             {settings.customTiers.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                                         </select>
                                     </div>
                                 </div>

                                 {/* NEW: PREMIUM ACCESS PROTOCOL SELECTOR WITH LORE */}
                                 <div className="space-y-4 pt-2 border-t border-white/5">
                                     <h4 className="text-[10px] font-bold uppercase text-amber-400 flex items-center gap-2"><BadgeCheck size={12}/> Premium Access Protocol</h4>
                                     
                                     {/* Selected Tag Info Card */}
                                     {userForm.accessTag && userForm.accessTag !== 'none' && (
                                         <div className="bg-[#0f0f11] border border-white/10 rounded-xl p-4 flex items-center gap-4 animate-in slide-in-from-left-2">
                                             <div className="p-3 bg-black rounded-lg border border-white/5 shadow-inner">
                                                 <AccessTag type={userForm.accessTag} size="lg"/>
                                             </div>
                                             <div className="flex-1">
                                                 <h5 className="text-xs font-bold text-white uppercase mb-1 flex items-center gap-2">
                                                     {userForm.accessTag.replace('_', ' ')} <span className="text-[8px] px-1.5 py-0.5 rounded bg-white/10 text-zinc-400">ACTIVE</span>
                                                 </h5>
                                                 <p className="text-[10px] text-zinc-500 leading-relaxed font-mono">
                                                     {ACCESS_LORE[userForm.accessTag] || "Erişim protokolü aktif."}
                                                 </p>
                                             </div>
                                         </div>
                                     )}

                                     <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                         {ACCESS_TAGS.map(tag => (
                                             <button
                                                key={tag}
                                                onClick={() => setUserForm({...userForm, accessTag: tag as any})}
                                                className={`p-3 rounded-lg border transition-all text-center flex flex-col items-center justify-center gap-2 ${userForm.accessTag === tag ? 'bg-amber-900/20 border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'bg-black border-zinc-800 hover:border-zinc-600 hover:bg-white/5'}`}
                                             >
                                                 {tag === 'none' ? <span className="text-[10px] text-zinc-500 uppercase font-bold">No Tag</span> : <AccessTag type={tag as any} size="sm"/>}
                                                 {tag !== 'none' && <span className="text-[8px] text-zinc-600 uppercase tracking-wider">{tag.replace('_', ' ')}</span>}
                                             </button>
                                         ))}
                                     </div>
                                 </div>

                                 <div className="space-y-3 pt-4 border-t border-white/5">
                                     <h4 className="text-[10px] font-bold uppercase text-indigo-400 border-b border-indigo-500/20 pb-2">Access Permissions</h4>
                                     <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                         {renderToggle("God Mode", !!userForm.permissions?.canUseGodMode, v => setUserForm({...userForm, permissions: {...userForm.permissions!, canUseGodMode: v}}))}
                                         {renderToggle("Council Mode", !!userForm.permissions?.canUseCouncil, v => setUserForm({...userForm, permissions: {...userForm.permissions!, canUseCouncil: v}}))}
                                         {renderToggle("Vertex AI", !!userForm.permissions?.canUseVertex, v => setUserForm({...userForm, permissions: {...userForm.permissions!, canUseVertex: v}}))}
                                         {renderToggle("Manage Settings", !!userForm.permissions?.canManageSettings, v => setUserForm({...userForm, permissions: {...userForm.permissions!, canManageSettings: v}}))}
                                     </div>
                                 </div>
                             </div>
                         )}

                         {/* TAB: COSMETICS (THE STUDIO) */}
                         {activeSubTab === 'cosmetics' && (
                             <div className="flex w-full h-full animate-in fade-in">
                                 {/* LEFT: CONTROLS */}
                                 <div className="w-1/2 overflow-y-auto p-6 space-y-8 custom-scrollbar border-r border-white/10">
                                     
                                     {/* 1. STRUCTURAL ENGINEERING (NEW) */}
                                     <div className="space-y-3">
                                         <h4 className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-2"><BoxSelect size={12}/> Structure & Borders</h4>
                                         <div className="grid grid-cols-3 gap-2">
                                             {BORDER_STYLES.map(bs => (
                                                 <button
                                                    key={bs}
                                                    onClick={() => setUserForm({...userForm, borderStyle: bs as any})}
                                                    className={`px-2 py-1.5 rounded text-[9px] uppercase font-bold border transition-all ${userForm.borderStyle === bs ? 'bg-emerald-600 text-white border-emerald-400 shadow-lg' : 'bg-black text-zinc-500 border-zinc-800 hover:text-white'}`}
                                                 >
                                                     {bs.replace('_', ' ')}
                                                 </button>
                                             ))}
                                         </div>
                                         <div className="flex items-center justify-between p-2 bg-black/40 rounded-lg border border-white/5">
                                             <label className="text-[9px] text-zinc-500 font-bold uppercase flex items-center gap-2"><Sun size={12}/> Gloss/Shine</label>
                                             <button onClick={() => setUserForm({...userForm, showGloss: !userForm.showGloss})} className={`w-8 h-4 rounded-full relative transition-colors ${userForm.showGloss ? 'bg-emerald-500' : 'bg-zinc-700'}`}>
                                                 <div className={`absolute top-0.5 left-0.5 w-3 h-3 bg-white rounded-full transition-transform ${userForm.showGloss ? 'translate-x-4' : ''}`}></div>
                                             </button>
                                         </div>
                                         <div className="space-y-1">
                                             <div className="flex justify-between"><label className="text-[9px] text-zinc-500 font-bold">Bubble Opacity</label><span className="text-[9px] text-zinc-400">{userForm.bubbleOpacity || 1}</span></div>
                                             <input type="range" min="0.1" max="1" step="0.1" value={userForm.bubbleOpacity || 1} onChange={e => setUserForm({...userForm, bubbleOpacity: parseFloat(e.target.value)})} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"/>
                                         </div>
                                     </div>

                                     {/* 2. BUBBLE DECORATIONS (EXPANDED) */}
                                     <div className="space-y-3">
                                         <h4 className="text-[10px] font-bold uppercase text-yellow-400 flex items-center gap-2"><Crown size={12}/> Floating Decorations</h4>
                                         <div className="grid grid-cols-4 gap-2">
                                             {DECORATIONS.map(deco => (
                                                 <button
                                                    key={deco}
                                                    onClick={() => setUserForm({...userForm, bubbleDecoration: deco})}
                                                    className={`aspect-square rounded-lg border flex items-center justify-center transition-all ${userForm.bubbleDecoration === deco ? 'bg-yellow-900/30 border-yellow-500 text-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.2)]' : 'bg-black border-zinc-800 text-zinc-600 hover:text-white'}`}
                                                    title={deco}
                                                 >
                                                     {deco.startsWith('ribbon') ? <span className="text-[7px] font-black">{deco.split('_')[1]}</span> : 
                                                      deco === 'crown' ? <Crown size={14}/> :
                                                      deco === 'ghost' ? <Ghost size={14}/> :
                                                      deco === 'lightning' ? <Zap size={14}/> :
                                                      deco === 'fire' ? <Flame size={14}/> :
                                                      deco === 'heart' ? <Heart size={14}/> :
                                                      deco === 'star' ? <Star size={14}/> :
                                                      deco === 'skull' ? <Skull size={14}/> :
                                                      deco === 'verified' ? <CheckCircle2 size={14}/> :
                                                      deco === 'shield' ? <Shield size={14}/> :
                                                      <XCircle size={14}/>
                                                     }
                                                 </button>
                                             ))}
                                         </div>
                                     </div>

                                     {/* 3. NAME AURA */}
                                     <div className="space-y-3">
                                         <h4 className="text-[10px] font-bold uppercase text-indigo-400 flex items-center gap-2"><Disc size={12}/> Name Aura</h4>
                                         <div className="grid grid-cols-3 gap-2">
                                             {NAME_EFFECTS.map(fx => (
                                                 <button
                                                    key={fx}
                                                    onClick={() => setUserForm({...userForm, nameEffect: fx})}
                                                    className={`px-2 py-1.5 rounded text-[9px] uppercase font-bold border transition-all ${userForm.nameEffect === fx ? 'bg-indigo-600 text-white border-indigo-400 shadow-lg' : 'bg-black text-zinc-500 border-zinc-800 hover:text-white'}`}
                                                 >
                                                     {fx.replace('_', ' ')}
                                                 </button>
                                             ))}
                                         </div>
                                         <div className="flex gap-2 items-center mt-2">
                                             <label className="text-[9px] text-zinc-500 font-bold uppercase">Base Color:</label>
                                             <input type="color" value={userForm.nameColor || '#ffffff'} onChange={e => setUserForm({...userForm, nameColor: e.target.value})} className="bg-transparent h-6 w-6 cursor-pointer border-none"/>
                                         </div>
                                     </div>

                                     {/* 4. AVATAR DYNAMICS */}
                                     <div className="space-y-3">
                                         <h4 className="text-[10px] font-bold uppercase text-pink-400 flex items-center gap-2"><Aperture size={12}/> Avatar Dynamics</h4>
                                         <div className="grid grid-cols-3 gap-2">
                                             {AVATAR_ANIMATIONS.map(anim => (
                                                 <button
                                                    key={anim}
                                                    onClick={() => setUserForm({...userForm, avatarAnimation: anim})}
                                                    className={`px-2 py-1.5 rounded text-[9px] uppercase font-bold border transition-all ${userForm.avatarAnimation === anim ? 'bg-pink-600 text-white border-pink-400 shadow-lg' : 'bg-black text-zinc-500 border-zinc-800 hover:text-white'}`}
                                                 >
                                                     {anim.replace('_', ' ')}
                                                 </button>
                                             ))}
                                         </div>
                                         <div className="flex gap-2 items-center mt-2">
                                             <label className="text-[9px] text-zinc-500 font-bold uppercase">Ring Color:</label>
                                             <input type="color" value={userForm.avatarBorderColor || '#ffffff'} onChange={e => setUserForm({...userForm, avatarBorderColor: e.target.value})} className="bg-transparent h-6 w-6 cursor-pointer border-none"/>
                                         </div>
                                     </div>

                                     {/* 5. BUBBLE TEXTURE */}
                                     <div className="space-y-3">
                                         <h4 className="text-[10px] font-bold uppercase text-cyan-400 flex items-center gap-2"><Hexagon size={12}/> Bubble Texture</h4>
                                         <div className="grid grid-cols-3 gap-2">
                                             {BUBBLE_EFFECTS.map(bf => (
                                                 <button
                                                    key={bf}
                                                    onClick={() => setUserForm({...userForm, bubbleEffect: bf})}
                                                    className={`px-2 py-1.5 rounded text-[9px] uppercase font-bold border transition-all ${userForm.bubbleEffect === bf ? 'bg-cyan-600 text-white border-cyan-400 shadow-lg' : 'bg-black text-zinc-500 border-zinc-800 hover:text-white'}`}
                                                 >
                                                     {bf.replace('_', ' ')}
                                                 </button>
                                             ))}
                                         </div>
                                     </div>

                                     {/* 6. CORNER BADGES */}
                                     <div className="space-y-3">
                                         <h4 className="text-[10px] font-bold uppercase text-white flex items-center gap-2"><Activity size={12}/> Status Tag</h4>
                                         <div className="grid grid-cols-3 gap-2">
                                             {CORNER_BADGES.map(badge => (
                                                 <button
                                                    key={badge}
                                                    onClick={() => setUserForm({...userForm, cornerBadge: badge})}
                                                    className={`px-2 py-1.5 rounded text-[9px] uppercase font-bold border transition-all ${userForm.cornerBadge === badge ? 'bg-zinc-600 text-white border-white shadow-lg' : 'bg-black text-zinc-500 border-zinc-800 hover:text-white'}`}
                                                 >
                                                     {badge}
                                                 </button>
                                             ))}
                                         </div>
                                     </div>
                                 </div>

                                 {/* RIGHT: LIVE PREVIEW */}
                                 <div className="w-1/2 bg-[#050505] relative flex flex-col items-center justify-center p-8 overflow-hidden">
                                     <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
                                     <div className="absolute top-4 right-4 text-[9px] font-bold uppercase bg-red-500/10 text-red-500 px-2 py-1 rounded border border-red-500/20 animate-pulse flex items-center gap-2">
                                         <Radio size={10}/> Live Render
                                     </div>
                                     
                                     {/* ACTUAL COMPONENT RENDER */}
                                     <div className="w-full max-w-sm relative z-10 scale-110">
                                         <MessageBubble 
                                            message={getPreviewMessage()}
                                            userProfile={{
                                                displayName: userForm.username,
                                                avatarBase64: editingUser?.profile?.avatarBase64
                                            }}
                                            visualOverrides={userForm} 
                                         />
                                         <div className="mt-8 text-center opacity-50">
                                             <p className="text-[10px] text-zinc-500 font-mono">RENDER ENGINE: v5.3</p>
                                         </div>
                                     </div>
                                 </div>
                             </div>
                         )}

                         {/* TAB: SECURITY */}
                         {activeSubTab === 'security' && (
                             <div className="p-6 space-y-6 animate-in fade-in slide-in-from-bottom-2 w-full">
                                 <div className="bg-red-950/10 border border-red-900/30 p-4 rounded-xl space-y-4">
                                     <h4 className="text-[10px] font-bold uppercase text-red-400 flex items-center gap-2"><Key size={12}/> Credential Management</h4>
                                     <div>
                                         <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Force Password Reset</label>
                                         <div className="flex gap-2">
                                             <input 
                                                type="text" 
                                                placeholder="Enter new password..."
                                                onChange={e => setUserForm({...userForm, passwordHash: e.target.value})}
                                                className="flex-1 bg-black border border-red-900/30 p-2.5 rounded text-xs text-white focus:border-red-500"
                                             />
                                         </div>
                                         <p className="text-[9px] text-zinc-600 mt-1">Warning: User will be logged out immediately.</p>
                                     </div>
                                 </div>

                                 <div className="space-y-3">
                                     {editingUser && (
                                         <button onClick={() => handleImpersonate(editingUser)} className="w-full py-3 bg-purple-900/30 hover:bg-purple-900/50 border border-purple-500/50 text-purple-300 rounded-lg text-xs font-bold uppercase flex items-center justify-center gap-2 transition-colors">
                                             <Eye size={14}/> Login As This User (Impersonate)
                                         </button>
                                     )}
                                     <button className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 rounded-lg text-xs font-bold uppercase flex items-center justify-center gap-2">
                                         <Power size={14}/> Force Logout Session
                                     </button>
                                     <button className="w-full py-3 bg-red-900/20 hover:bg-red-900/40 border border-red-900/50 text-red-400 rounded-lg text-xs font-bold uppercase flex items-center justify-center gap-2">
                                         <XCircle size={14}/> Ban User Account
                                     </button>
                                 </div>
                             </div>
                         )}

                         {/* TAB: DATA */}
                         {activeSubTab === 'data' && (
                             <div className="p-6 h-full flex flex-col animate-in fade-in slide-in-from-bottom-2 w-full">
                                 <div className="p-2 bg-yellow-500/10 border border-yellow-500/20 rounded-lg mb-2 text-[10px] text-yellow-500 flex items-center gap-2">
                                     <Database size={12}/> Direct JSON Manipulation. Handle with care.
                                 </div>
                                 <textarea 
                                    value={JSON.stringify(userForm, null, 4)}
                                    onChange={(e) => {
                                        try {
                                            const parsed = JSON.parse(e.target.value);
                                            setUserForm(parsed);
                                        } catch (err) { }
                                    }}
                                    className="flex-1 bg-black border border-zinc-800 p-4 rounded-xl text-[10px] font-mono text-emerald-400 leading-relaxed resize-none focus:border-emerald-500 outline-none"
                                 />
                             </div>
                         )}
                     </div>

                     {/* Footer Actions */}
                     <div className="p-4 border-t border-white/10 bg-black/40 flex justify-end gap-2 shrink-0">
                          <button onClick={() => setEditingUser(null)} className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-xs font-bold uppercase transition-colors">Cancel</button>
                          <button onClick={saveUser} className="px-6 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold uppercase shadow-[0_0_20px_rgba(79,70,229,0.4)] flex items-center gap-2 transition-all hover:scale-105 active:scale-95">
                              <Save size={14}/> Save Changes
                          </button>
                      </div>
                 </div>
             ) : (
                <div className="flex flex-col items-center justify-center h-full text-zinc-700 gap-4 opacity-50">
                    <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                        <Users size={40}/>
                    </div>
                    <span className="text-xs font-bold uppercase tracking-widest">Select an Operator</span>
                </div>
             )}
         </div>
      </div>
    </div>
  );
};

export default UsersTab;