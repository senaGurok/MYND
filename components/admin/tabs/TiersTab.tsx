
import React, { useState } from 'react';
import { AdminSettings, CustomTier, AccessProtocol } from '../../../types';
import { Layers, Plus, Save, Trash2, Eye, ShieldCheck, Crown } from 'lucide-react';
import TierBadgePreview, { TIER_EFFECTS, TIER_ICON_MAP } from '../TierBadgePreview';
import AccessTag from '../../AccessTag';

interface TiersTabProps {
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
}

type Mode = 'tiers' | 'protocols';

const TiersTab: React.FC<TiersTabProps> = ({ settings, setSettings }) => {
  const [mode, setMode] = useState<Mode>('tiers'); // 'tiers' or 'protocols'
  
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [isNewMode, setIsNewMode] = useState(false);
  const [form, setForm] = useState<any>({});
  const [iconSearch, setIconSearch] = useState('');

  // Generic Save Handler
  const handleSave = () => {
    if (!form.id || !form.name) return alert("Missing ID or Name");
    
    if (mode === 'tiers') {
        let updated = [...settings.customTiers];
        if (isNewMode) {
            if (updated.find(t => t.id === form.id)) return alert("ID Exists");
            updated.push(form as CustomTier);
        } else {
            updated = updated.map(t => t.id === editingItem.id ? form : t);
        }
        setSettings({...settings, customTiers: updated});
    } else {
        let updated = [...(settings.accessProtocols || [])];
        if (isNewMode) {
            if (updated.find(p => p.id === form.id)) return alert("ID Exists");
            updated.push(form as AccessProtocol);
        } else {
            updated = updated.map(p => p.id === editingItem.id ? form : p);
        }
        setSettings({...settings, accessProtocols: updated});
    }
    
    setEditingItem(null);
    setIsNewMode(false);
  };

  const handleDelete = (id: string) => {
    if(confirm("Delete this item?")) {
        if (mode === 'tiers') {
            setSettings({...settings, customTiers: settings.customTiers.filter(t => t.id !== id)});
        } else {
            setSettings({...settings, accessProtocols: settings.accessProtocols.filter(p => p.id !== id)});
        }
        if (editingItem?.id === id) setEditingItem(null);
    }
  };

  const startEdit = (item: any) => {
      setEditingItem(item);
      setForm(JSON.parse(JSON.stringify(item)));
      setIsNewMode(false);
  };

  const startNew = () => {
      setEditingItem(null);
      setIsNewMode(true);
      setForm({ id: '', name: 'NEW ITEM', color: '#ffffff', effect: 'none', icon: 'Star', description: '' });
  };

  const getList = () => mode === 'tiers' ? settings.customTiers : (settings.accessProtocols || []);

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
      {/* HEADER */}
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4 shrink-0">
          <div>
              <h3 className="text-lg font-black uppercase tracking-[0.2em] text-cyan-400 flex items-center gap-2"><Layers size={20}/> Badge Engine</h3>
              <p className="text-[10px] text-zinc-500 font-mono mt-1">Manage subscription tiers and access protocols.</p>
          </div>
          
          <div className="flex bg-black/40 rounded-lg p-1 border border-white/10">
              <button onClick={() => { setMode('tiers'); setEditingItem(null); setIsNewMode(false); }} className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${mode === 'tiers' ? 'bg-cyan-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
                  <ShieldCheck size={12}/> Tiers
              </button>
              <button onClick={() => { setMode('protocols'); setEditingItem(null); setIsNewMode(false); }} className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${mode === 'protocols' ? 'bg-amber-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}>
                  <Crown size={12}/> Protocols
              </button>
          </div>

          {!editingItem && !isNewMode && (
              <button onClick={startNew} className={`px-4 py-2 rounded font-bold uppercase text-xs flex items-center gap-2 transition-all shadow-lg ${mode === 'tiers' ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-amber-600 hover:bg-amber-500'} text-white`}>
                  <Plus size={14}/> Add {mode === 'tiers' ? 'Tier' : 'Protocol'}
              </button>
          )}
      </div>

      <div className="flex flex-col md:flex-row gap-6 h-full overflow-hidden">
          {/* LEFT: LIST */}
          <div className={`w-full md:w-1/3 flex flex-col gap-2 overflow-y-auto pr-2 custom-scrollbar ${editingItem || isNewMode ? 'hidden md:flex' : ''}`}>
             {getList().map(item => (
                <div 
                    key={item.id} 
                    onClick={() => startEdit(item)} 
                    className={`p-4 rounded-xl border cursor-pointer flex justify-between items-center transition-all group ${editingItem?.id === item.id ? 'bg-white/10 border-white/20' : 'bg-[#0c0c0e] border-white/5 hover:border-white/10'}`}
                >
                   <div className="flex items-center gap-3">
                       {mode === 'tiers' ? <TierBadgePreview tier={item} size="sm"/> : <AccessTag type={item.id} size="sm"/>}
                   </div>
                   <button onClick={(e) => { e.stopPropagation(); handleDelete(item.id); }} className="text-zinc-600 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all bg-black/50 p-2 rounded hover:bg-red-950/50"><Trash2 size={14}/></button>
                </div>
             ))}
          </div>

          {/* RIGHT: EDITOR */}
          <div className="flex-1 flex flex-col bg-[#0c0c0e] border border-white/10 rounded-xl overflow-hidden relative shadow-2xl">
              {(editingItem || isNewMode) ? (
                  <div className="flex flex-col h-full">
                      
                      {/* LIVE PREVIEW BANNER */}
                      <div className="h-32 bg-gradient-to-b from-black/60 to-[#0c0c0e] border-b border-white/10 flex items-center justify-center relative overflow-hidden shrink-0">
                          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
                          
                          <div className="flex items-start gap-3 relative z-10 animate-in fade-in zoom-in duration-500">
                              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-zinc-800 to-black border border-white/10 flex items-center justify-center text-xs font-bold text-zinc-500">U</div>
                              <div className="flex flex-col gap-1">
                                  <div className="flex items-center gap-2">
                                      <span className="text-xs font-bold text-white">PreviewUser</span>
                                      {/* LIVE PREVIEW COMPONENT */}
                                      {mode === 'tiers' ? (
                                          <TierBadgePreview tier={form} size="sm"/>
                                      ) : (
                                          // For protocols, we can't use AccessTag directly easily because it reads from settingsService which hasn't updated yet.
                                          // So we mock the visual manually using the same logic or update settings temporarily. 
                                          // Better strategy: TierBadgePreview logic is actually generic enough to be reused if we pass props!
                                          // Let's reuse TierBadgePreview for visual feedback since structure is identical.
                                          <TierBadgePreview tier={form} size="sm"/>
                                      )}
                                  </div>
                                  <div className="px-4 py-2 bg-white/5 rounded-r-xl rounded-bl-xl border border-white/5 text-xs text-zinc-300 shadow-sm max-w-[200px]">
                                      System initialized. Badge rendered.
                                  </div>
                              </div>
                          </div>
                      </div>

                      {/* Editor Controls */}
                      <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
                          <div className="grid grid-cols-2 gap-4">
                              <div>
                                  <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">ID (Unique)</label>
                                  <input value={form.id} onChange={e => setForm({...form, id: e.target.value})} disabled={!isNewMode} className="w-full bg-black border border-zinc-800 p-2.5 rounded text-xs text-white font-mono focus:border-cyan-500 transition-colors"/>
                              </div>
                              <div>
                                  <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Display Name</label>
                                  <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-black border border-zinc-800 p-2.5 rounded text-xs text-white font-bold tracking-wider focus:border-cyan-500 transition-colors"/>
                              </div>
                          </div>

                          {mode === 'protocols' && (
                              <div>
                                  <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Description</label>
                                  <input value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} className="w-full bg-black border border-zinc-800 p-2.5 rounded text-xs text-white focus:border-cyan-500 transition-colors"/>
                              </div>
                          )}

                          <div className="grid grid-cols-2 gap-6">
                              <div>
                                  <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Base Color</label>
                                  <div className="flex gap-2">
                                     <input type="color" value={form.color || '#ffffff'} onChange={e => setForm({...form, color: e.target.value})} className="h-10 w-16 bg-transparent border-0 cursor-pointer rounded overflow-hidden"/>
                                     <input value={form.color} onChange={e => setForm({...form, color: e.target.value})} className="flex-1 bg-black border border-zinc-800 p-2.5 rounded text-xs text-white font-mono uppercase"/>
                                  </div>
                              </div>
                              <div>
                                  <label className="text-[10px] text-zinc-500 uppercase font-bold mb-1 block">Effect Engine</label>
                                  <select value={form.effect} onChange={e => setForm({...form, effect: e.target.value})} className="w-full bg-black border border-zinc-800 p-2.5 rounded text-xs text-white uppercase focus:border-cyan-500 cursor-pointer">
                                      {TIER_EFFECTS.map(e => <option key={e} value={e}>{e.replace('_', ' ')}</option>)}
                                  </select>
                              </div>
                          </div>

                          <div className="space-y-2 pt-4 border-t border-white/5">
                              <div className="flex justify-between items-center mb-2">
                                  <label className="text-[10px] text-zinc-500 uppercase font-bold">Icon Glyph</label>
                                  <input value={iconSearch} onChange={e => setIconSearch(e.target.value)} placeholder="Filter..." className="bg-black border border-zinc-800 px-2 py-1 rounded text-[10px] text-white w-32 outline-none"/>
                              </div>
                              <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-48 overflow-y-auto p-3 bg-black/40 border border-zinc-800 rounded-xl custom-scrollbar relative">
                                  {Object.keys(TIER_ICON_MAP).filter(k => k.toLowerCase().includes(iconSearch.toLowerCase())).map(iconKey => {
                                      const Ico = TIER_ICON_MAP[iconKey];
                                      return (
                                          <button 
                                            key={iconKey}
                                            onClick={() => setForm({...form, icon: iconKey})}
                                            className={`p-2 rounded-lg flex flex-col items-center justify-center gap-1 transition-all aspect-square ${form.icon === iconKey ? 'bg-white/20 text-white border border-white/20' : 'text-zinc-500 hover:text-white hover:bg-white/10'}`}
                                            title={iconKey}
                                          >
                                              <Ico size={18}/>
                                          </button>
                                      )
                                  })}
                              </div>
                          </div>
                      </div>

                      <div className="p-4 border-t border-white/10 bg-black/40 flex justify-end gap-2 shrink-0">
                          <button onClick={() => { setEditingItem(null); setIsNewMode(false); }} className="px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-400 text-xs font-bold uppercase transition-colors">Cancel</button>
                          <button onClick={handleSave} className={`px-6 py-2 rounded-lg text-white text-xs font-bold uppercase shadow-lg flex items-center gap-2 transition-all hover:scale-105 active:scale-95 ${mode === 'tiers' ? 'bg-cyan-600 hover:bg-cyan-500' : 'bg-amber-600 hover:bg-amber-500'}`}>
                              <Save size={14}/> Save Changes
                          </button>
                      </div>
                  </div>
              ) : (
                  <div className="flex flex-col items-center justify-center h-full text-zinc-700 gap-4 opacity-50">
                      <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center border border-white/5">
                          <Layers size={40}/>
                      </div>
                      <span className="text-xs font-bold uppercase tracking-widest">Select an item to customize</span>
                  </div>
              )}
          </div>
      </div>
    </div>
  );
};

export default TiersTab;
