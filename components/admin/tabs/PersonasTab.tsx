
import React, { useState, useRef, useEffect } from 'react';
import { AdminSettings, Persona, Message } from '../../../types';
import { BrainCircuit, Plus, Edit3, Save, Trash2, Code2, Heart, Shield, Cpu, Zap, Ghost, Eye, Bot, Terminal, Sliders, Play, Send, RefreshCcw, Search, Feather, Activity, TrendingUp, BookOpen, Video, BarChart, Languages, Filter, ArrowLeft, Check, ArrowRight } from 'lucide-react';
import { PRESET_PERSONAS, DEFAULT_CONFIG } from '../../../constants';
import { streamGeminiResponse } from '../../../services/geminiService';
import { AdminToggle } from '../ui/AdminPrimitives';

interface PersonasTabProps {
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
}

// COMPLETE ICON MAP FOR SOTA PERSONAS
const ICON_MAP: Record<string, React.FC<any>> = {
    BrainCircuit, Code2, Heart, Shield, Cpu, Zap, Ghost, Eye, Edit3, Bot, Terminal,
    Feather, Activity, TrendingUp, BookOpen, Video, BarChart, Languages
};

const CATEGORIES = [
    { id: 'all', label: 'Tümü' },
    { id: 'general', label: 'Genel & Asistan' },
    { id: 'coding', label: 'Yazılım & Müh.' },
    { id: 'creative', label: 'Yaratıcı & Sanat' },
    { id: 'specialist', label: 'Uzman & Danışman' },
    { id: 'secret', label: 'Gizli & Özel' },
];

const PersonasTab: React.FC<PersonasTabProps> = ({ settings, setSettings }) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [editingPersona, setEditingPersona] = useState<Persona | null>(null);
  const [newMode, setNewMode] = useState(false);
  const [form, setForm] = useState<Partial<Persona>>({});
  
  // --- NEURAL LAB STATE (Live Chat) ---
  const [testInput, setTestInput] = useState('');
  const [testMessages, setTestMessages] = useState<Message[]>([]);
  const [isTesting, setIsTesting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [testMessages]);

  const savePersona = () => {
      const p = form as Persona;
      if(!p.id || !p.name) return alert("Missing ID or Name");
      
      let updated = [...settings.personas];
      if (newMode) {
          if (updated.find(x => x.id === p.id)) return alert("ID exists");
          updated.push(p);
      } else {
          updated = updated.map(x => x.id === editingPersona?.id ? p : x);
      }
      setSettings({...settings, personas: updated});
      setEditingPersona(null);
      setNewMode(false);
  };

  const deletePersona = (id: string) => {
      if(confirm("Bu karakteri silmek istediğinize emin misiniz?")) {
          setSettings({...settings, personas: settings.personas.filter(p => p.id !== id)});
      }
  };

  const startEdit = (p: Persona) => {
      setEditingPersona(p);
      setForm(JSON.parse(JSON.stringify(p))); // Deep copy
      setNewMode(false);
      setTestMessages([]); // Clear chat
  };

  const startNew = () => {
      setEditingPersona(null);
      setNewMode(true);
      setForm({ ...PRESET_PERSONAS[0], id: '', name: 'YENİ PERSONA', configOverrides: { temperature: 0.7, thinkingBudget: 0 } });
      setTestMessages([]);
  };

  // --- NEURAL LAB LOGIC ---
  const handleTestSend = async () => {
      if (!testInput.trim() || isTesting) return;
      
      const userMsg: Message = { id: Date.now().toString(), role: 'user', text: testInput, timestamp: Date.now() };
      setTestMessages(prev => [...prev, userMsg]);
      setTestInput('');
      setIsTesting(true);

      const botMsgId = (Date.now() + 1).toString();
      setTestMessages(prev => [...prev, { id: botMsgId, role: 'model', text: '', timestamp: Date.now(), isThinking: true }]);

      // Construct a temporary config that uses the form's current settings
      const tempConfig = {
          ...DEFAULT_CONFIG,
          ...form.configOverrides,
          customSystemInstruction: form.systemPrompt || '', // FORCE CURRENT EDITOR PROMPT
          model: form.configOverrides?.model || DEFAULT_CONFIG.model
      };

      try {
          let fullText = '';
          await streamGeminiResponse(
              testMessages, // History
              userMsg.text, // Prompt
              undefined, 
              tempConfig,
              (chunk) => {
                  fullText += chunk;
                  setTestMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: fullText, isThinking: false } : m));
              }
          );
      } catch (e: any) {
          setTestMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: `Error: ${e.message}`, isThinking: false } : m));
      } finally {
          setIsTesting(false);
      }
  };

  const filteredPersonas = settings.personas.filter(p => activeCategory === 'all' || p.category === activeCategory);

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
        
        {/* VIEW 1: GALLERY (When NOT Editing) */}
        {!editingPersona && !newMode && (
            <>
                {/* HEADER */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-white/10 gap-4 shrink-0">
                    <div>
                        <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white flex items-center gap-3">
                            <div className="p-2 bg-pink-500/20 rounded-xl text-pink-400 border border-pink-500/30"><BrainCircuit size={22}/></div>
                            Persona Matriksi
                        </h3>
                        <p className="text-xs text-zinc-500 font-mono mt-1 pl-1">Bilişsel kimlikler ve davranış protokolleri.</p>
                    </div>
                    <button onClick={startNew} className="px-5 py-2.5 bg-pink-600 hover:bg-pink-500 text-white rounded-xl font-bold uppercase text-xs flex items-center gap-2 transition-all shadow-[0_0_20px_rgba(236,72,153,0.3)] hover:scale-105 active:scale-95">
                        <Plus size={16}/> Yeni Kimlik Yarat
                    </button>
                </div>

                {/* CATEGORY TABS */}
                <div className="flex overflow-x-auto pb-4 gap-2 mb-2 scrollbar-none">
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all border ${
                                activeCategory === cat.id 
                                ? 'bg-pink-600 border-pink-500 text-white shadow-lg' 
                                : 'bg-[#0c0c0e] border-white/10 text-zinc-500 hover:text-white hover:border-white/20'
                            }`}
                        >
                            {cat.label}
                        </button>
                    ))}
                </div>

                {/* GRID GALLERY */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20">
                        {filteredPersonas.map(p => {
                            const Icon = ICON_MAP[p.icon] || BrainCircuit;
                            return (
                                <div 
                                    key={p.id}
                                    onClick={() => startEdit(p)}
                                    className="group relative bg-[#0c0c0e] border border-white/5 rounded-2xl p-5 hover:border-pink-500/30 hover:-translate-y-1 transition-all duration-300 cursor-pointer overflow-hidden flex flex-col h-[220px]"
                                >
                                    {/* Top Shine */}
                                    <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none"></div>
                                    
                                    {/* Header */}
                                    <div className="flex justify-between items-start mb-4 relative z-10">
                                        <div 
                                            className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg transition-transform group-hover:scale-110 duration-500"
                                            style={{ backgroundColor: `${p.color}20`, border: `1px solid ${p.color}40`, color: p.color }}
                                        >
                                            <Icon size={24} strokeWidth={1.5}/>
                                        </div>
                                        <div className="flex gap-2">
                                            {p.restrictedTo && <span className="bg-red-900/30 text-red-400 border border-red-500/30 px-2 py-0.5 rounded text-[8px] font-bold uppercase">Kilitli</span>}
                                            <div className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center text-zinc-600 hover:text-red-500 transition-colors" onClick={(e) => { e.stopPropagation(); deletePersona(p.id); }}>
                                                <Trash2 size={14}/>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Content */}
                                    <div className="relative z-10 flex-1 flex flex-col">
                                        <h4 className="text-sm font-bold text-white mb-1 group-hover:text-pink-400 transition-colors">{p.name}</h4>
                                        <span className="text-[10px] text-zinc-500 font-mono uppercase tracking-wider mb-3 block">{p.role}</span>
                                        <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-3">{p.description}</p>
                                    </div>

                                    {/* Footer */}
                                    <div className="mt-4 pt-3 border-t border-white/5 flex justify-between items-center relative z-10">
                                        <span className="text-[9px] font-bold text-zinc-600 uppercase bg-white/5 px-2 py-1 rounded">{p.category}</span>
                                        <ArrowRight size={14} className="text-zinc-600 group-hover:text-white group-hover:translate-x-1 transition-all"/>
                                    </div>
                                </div>
                            )
                        })}
                        
                        {/* New Card (Placeholder style) */}
                        <button onClick={startNew} className="border-2 border-dashed border-white/5 rounded-2xl flex flex-col items-center justify-center gap-4 hover:border-pink-500/30 hover:bg-pink-500/5 transition-all group h-[220px]">
                            <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center group-hover:bg-pink-500 group-hover:text-white transition-colors text-zinc-600">
                                <Plus size={24}/>
                            </div>
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-500 group-hover:text-pink-400">Yeni Ekle</span>
                        </button>
                    </div>
                </div>
            </>
        )}

        {/* VIEW 2: EDITOR (Split View) */}
        {(editingPersona || newMode) && (
            <div className="flex flex-col h-full bg-[#0c0c0e] border border-white/10 rounded-2xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-300">
                {/* Editor Header */}
                <div className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-black/40 shrink-0">
                     <div className="flex items-center gap-4">
                        <button onClick={() => { setEditingPersona(null); setNewMode(false); }} className="p-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors">
                            <ArrowLeft size={20}/>
                        </button>
                        <div className="h-8 w-px bg-white/10"></div>
                        <div>
                            <h3 className="text-sm font-bold uppercase text-white tracking-widest flex items-center gap-2">
                                {newMode ? 'YENİ İNŞA' : `DÜZENLEME MODU: ${editingPersona?.name}`}
                            </h3>
                            <span className="text-[9px] text-zinc-500 font-mono">ID: {form.id || 'PENDING'}</span>
                        </div>
                     </div>
                     <div className="flex items-center gap-3">
                         <span className="text-[9px] text-pink-400 font-bold px-3 py-1.5 rounded bg-pink-900/20 border border-pink-500/20 animate-pulse flex items-center gap-2">
                             <Activity size={10}/> NEURAL LAB ACTIVE
                         </span>
                         <button onClick={savePersona} className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase shadow-lg flex items-center gap-2 transition-all">
                            <Save size={14}/> Kaydet
                        </button>
                     </div>
                </div>
                
                <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
                    {/* LEFT: CONFIGURATION PANEL */}
                    <div className="w-full lg:w-[400px] border-r border-white/10 overflow-y-auto p-6 space-y-8 bg-black/20 custom-scrollbar shrink-0">
                        
                        {/* 1. IDENTITY */}
                        <div className="space-y-4">
                            <h4 className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-2 tracking-widest"><UserIcon/> Kimlik Parametreleri</h4>
                            <div className="space-y-3">
                                <div>
                                    <label className="text-[9px] text-zinc-400 uppercase font-bold mb-1 block">Kimlik ID (Benzersiz)</label>
                                    <input value={form.id} onChange={e => setForm({...form, id: e.target.value})} disabled={!newMode} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white font-mono focus:border-pink-500 outline-none transition-colors"/>
                                </div>
                                <div>
                                    <label className="text-[9px] text-zinc-400 uppercase font-bold mb-1 block">Görünen İsim</label>
                                    <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white font-bold focus:border-pink-500 outline-none transition-colors"/>
                                </div>
                                <div>
                                    <label className="text-[9px] text-zinc-400 uppercase font-bold mb-1 block">Rol Tanımı</label>
                                    <input value={form.role} onChange={e => setForm({...form, role: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-white focus:border-pink-500 outline-none transition-colors"/>
                                </div>
                                <div>
                                    <label className="text-[9px] text-zinc-400 uppercase font-bold mb-1 block">Açıklama</label>
                                    <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full bg-black border border-zinc-800 p-3 rounded-xl text-xs text-zinc-300 focus:border-pink-500 outline-none transition-colors resize-none h-20"/>
                                </div>
                            </div>
                        </div>

                        {/* 2. VISUALS */}
                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <h4 className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-2 tracking-widest"><Eye size={12}/> Görsel Kimlik</h4>
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-[9px] text-zinc-400 uppercase font-bold mb-1 block">İkon</label>
                                    <select value={form.icon} onChange={e => setForm({...form, icon: e.target.value})} className="w-full bg-black border border-zinc-800 p-2.5 rounded-xl text-xs text-white outline-none cursor-pointer">
                                        {Object.keys(ICON_MAP).map(k => <option key={k} value={k}>{k}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="text-[9px] text-zinc-400 uppercase font-bold mb-1 block">Tema Rengi</label>
                                    <div className="flex gap-2">
                                        <input type="color" value={form.color || '#ffffff'} onChange={e => setForm({...form, color: e.target.value})} className="h-9 w-12 bg-transparent border-0 cursor-pointer rounded-lg overflow-hidden"/>
                                        <input value={form.color} onChange={e => setForm({...form, color: e.target.value})} className="flex-1 bg-black border border-zinc-800 p-2.5 rounded-xl text-[10px] text-white font-mono uppercase"/>
                                    </div>
                                </div>
                                <div className="col-span-2">
                                    <label className="text-[9px] text-zinc-400 uppercase font-bold mb-1 block">Kategori</label>
                                    <select value={form.category} onChange={e => setForm({...form, category: e.target.value as any})} className="w-full bg-black border border-zinc-800 p-2.5 rounded-xl text-xs text-white outline-none cursor-pointer uppercase">
                                        {CATEGORIES.filter(c => c.id !== 'all').map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* 3. NEURAL SETTINGS */}
                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <h4 className="text-[10px] font-bold uppercase text-purple-400 flex items-center gap-2 tracking-widest"><Sliders size={12}/> Hiperparametreler</h4>
                            
                            <div className="bg-[#0f0f11] p-4 rounded-xl border border-white/5 space-y-4">
                                <div>
                                    <div className="flex justify-between mb-1"><label className="text-[9px] text-zinc-400 uppercase font-bold">Yaratıcılık (Temp)</label><span className="text-[9px] text-white font-mono">{form.configOverrides?.temperature || 0.7}</span></div>
                                    <input type="range" min="0" max="2" step="0.1" value={form.configOverrides?.temperature || 0.7} onChange={e => setForm({...form, configOverrides: {...form.configOverrides, temperature: parseFloat(e.target.value)}})} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-purple-500"/>
                                </div>

                                <div>
                                    <div className="flex justify-between mb-1"><label className="text-[9px] text-zinc-400 uppercase font-bold">Düşünme Bütçesi</label><span className="text-[9px] text-white font-mono">{form.configOverrides?.thinkingBudget || 0}</span></div>
                                    <input type="range" min="0" max="32768" step="1024" value={form.configOverrides?.thinkingBudget || 0} onChange={e => setForm({...form, configOverrides: {...form.configOverrides, thinkingBudget: parseInt(e.target.value)}})} className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-blue-500"/>
                                </div>
                            </div>
                        </div>

                        {/* 4. CAPABILITIES */}
                        <div className="space-y-4 pt-4 border-t border-white/5">
                            <h4 className="text-[10px] font-bold uppercase text-blue-400 flex items-center gap-2 tracking-widest"><Cpu size={12}/> Yetenek Matriksi</h4>
                            <div className="space-y-2">
                                <AdminToggle 
                                    label="Kod Yürütme (Sandbox)" 
                                    description="Python kodlarını çalıştırabilir."
                                    icon={Terminal}
                                    checked={!!form.configOverrides?.allowCodeExecution}
                                    onChange={(v) => setForm({...form, configOverrides: {...form.configOverrides, allowCodeExecution: v}})}
                                />
                                <AdminToggle 
                                    label="Google Grounding" 
                                    description="Canlı internet erişimi."
                                    icon={Search}
                                    checked={form.configOverrides?.allowGoogleSearch ?? true}
                                    onChange={(v) => setForm({...form, configOverrides: {...form.configOverrides, allowGoogleSearch: v}})}
                                />
                            </div>
                        </div>
                    </div>

                    {/* RIGHT: PROMPT & CHAT */}
                    <div className="flex-1 flex flex-col h-full bg-[#080808]">
                        
                        {/* SYSTEM PROMPT EDITOR */}
                        <div className="flex-1 relative border-b border-white/10 min-h-[300px] flex flex-col">
                            <div className="px-6 py-3 border-b border-white/5 bg-[#0a0a0c] flex justify-between items-center">
                                <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-2"><FileTextIcon/> Sistem Talimatı (Prompt)</span>
                                <span className="text-[9px] text-zinc-600 font-mono">MARKDOWN SUPPORTED</span>
                            </div>
                            <textarea 
                                value={form.systemPrompt} 
                                onChange={e => setForm({...form, systemPrompt: e.target.value})} 
                                className="flex-1 w-full bg-transparent border-none p-6 text-xs text-emerald-300 font-['JetBrains_Mono'] leading-relaxed resize-none focus:ring-0 outline-none custom-scrollbar"
                                placeholder="// Yapay zekanın temel davranış kurallarını buraya girin..."
                                spellCheck={false}
                            />
                        </div>

                        {/* LIVE CHAT CONSOLE */}
                        <div className="h-[400px] flex flex-col bg-[#050505] relative border-t-4 border-pink-500/20">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-[#0c0c0e]">
                                <span className="text-[10px] font-bold uppercase text-pink-400 flex items-center gap-2 tracking-widest"><Zap size={12}/> Neural Lab (Test)</span>
                                <button onClick={() => setTestMessages([])} className="text-zinc-600 hover:text-white transition-colors" title="Temizle"><RefreshCcw size={12}/></button>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                                {testMessages.length === 0 && (
                                    <div className="h-full flex flex-col items-center justify-center opacity-30 text-zinc-500 gap-2">
                                        <Bot size={32}/>
                                        <span className="text-xs uppercase font-bold tracking-widest">Sistem Hazır</span>
                                    </div>
                                )}
                                {testMessages.map(msg => (
                                    <div key={msg.id} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                        <div className={`px-4 py-3 rounded-2xl max-w-[90%] text-[11px] leading-relaxed shadow-sm ${msg.role === 'user' ? 'bg-zinc-800 text-white' : 'bg-pink-900/10 text-pink-100 border border-pink-500/20'}`}>
                                            {msg.text || (msg.isThinking ? <span className="flex gap-1"><span className="w-1 h-1 bg-current rounded-full animate-bounce"></span><span className="w-1 h-1 bg-current rounded-full animate-bounce delay-100"></span><span className="w-1 h-1 bg-current rounded-full animate-bounce delay-200"></span></span> : '')}
                                        </div>
                                    </div>
                                ))}
                                <div ref={messagesEndRef}/>
                            </div>

                            <div className="p-4 border-t border-white/10 flex gap-3 bg-[#0c0c0e]">
                                <input 
                                    value={testInput} 
                                    onChange={e => setTestInput(e.target.value)} 
                                    onKeyDown={e => e.key === 'Enter' && handleTestSend()}
                                    placeholder="Test mesajı gönder..." 
                                    className="flex-1 bg-black border border-white/10 rounded-xl px-4 py-3 text-xs text-white focus:border-pink-500 outline-none"
                                />
                                <button onClick={handleTestSend} disabled={isTesting} className="p-3 bg-pink-600 text-white rounded-xl hover:bg-pink-500 disabled:opacity-50 transition-all hover:scale-105 active:scale-95 shadow-lg">
                                    <Send size={16}/>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        )}
    </div>
  );
};

const FileTextIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/></svg>
);

const UserIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
);

export default PersonasTab;
