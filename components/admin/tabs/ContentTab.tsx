
import React, { useState, useEffect } from 'react';
import { ChatSession, AdminSettings } from '../../../types';
import { exportService } from '../../../services/exportService';
import { settingsService } from '../../../services/settingsService';
import { translations } from '../../../services/translationService';
import { 
  FileText, Trash2, Search, Archive, AlertTriangle, RefreshCw, 
  FileJson, FileCode, Type, Save, RotateCcw, Languages 
} from 'lucide-react';

const SESSIONS_KEY = 'stans_gem_sessions';

const ContentTab: React.FC = () => {
  const [activeMode, setActiveMode] = useState<'logs' | 'cms'>('logs');
  
  // LOGS STATE
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [lastRefreshed, setLastRefreshed] = useState(Date.now());

  // CMS STATE
  const [settings, setSettings] = useState<AdminSettings>(settingsService.getSettings());
  const [cmsSearch, setCmsSearch] = useState('');
  const [editedTranslations, setEditedTranslations] = useState<Record<string, Record<string, string>>>({});

  // --- INIT ---
  useEffect(() => {
    const loadData = () => {
        try {
            const raw = localStorage.getItem(SESSIONS_KEY);
            if (raw) setSessions(JSON.parse(raw));
            setSettings(settingsService.getSettings());
            setEditedTranslations(settingsService.getSettings().translationOverrides || {});
        } catch (e) {
            console.error("Failed to load data", e);
        }
    };
    loadData();
  }, [lastRefreshed]);

  const refresh = () => setLastRefreshed(Date.now());

  // --- LOG LOGIC ---
  const handleDelete = (ids: string[]) => {
      if (confirm(`Are you sure you want to permanently delete ${ids.length} logs?`)) {
          const newSessions = sessions.filter(s => !ids.includes(s.id));
          localStorage.setItem(SESSIONS_KEY, JSON.stringify(newSessions));
          setSelectedIds(new Set());
          refresh();
          window.dispatchEvent(new Event('storage'));
      }
  };

  const handleExportBatch = (format: 'json' | 'markdown') => {
      const targets = sessions.filter(s => selectedIds.has(s.id));
      if (targets.length === 0) return;
      targets.forEach((s, idx) => {
          setTimeout(() => {
              if (format === 'json') exportService.exportToJSON(s);
              else exportService.exportToMarkdown(s);
          }, idx * 500);
      });
  };

  const toggleSelection = (id: string) => {
      const newSet = new Set(selectedIds);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      setSelectedIds(newSet);
  };

  const toggleAll = () => {
      if (selectedIds.size === filteredSessions.length) setSelectedIds(new Set());
      else setSelectedIds(new Set(filteredSessions.map(s => s.id)));
  };

  const filteredSessions = sessions.filter(s => 
      s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.id.includes(searchTerm)
  ).sort((a, b) => b.lastModified - a.lastModified);

  const totalSize = (JSON.stringify(sessions).length / 1024).toFixed(2);

  // --- CMS LOGIC ---
  const handleTranslationChange = (key: string, lang: 'en' | 'tr', value: string) => {
      setEditedTranslations(prev => ({
          ...prev,
          [key]: {
              ...(prev[key] || {}),
              [lang]: value
          }
      }));
  };

  const saveCMS = () => {
      const newSettings = { ...settings, translationOverrides: editedTranslations };
      settingsService.saveSettings(newSettings);
      setSettings(newSettings);
      alert("Interface texts updated. Changes will reflect immediately.");
  };

  const resetCMS = () => {
      if(confirm("Reset all text overrides to factory defaults?")) {
          const newSettings = { ...settings, translationOverrides: {} };
          settingsService.saveSettings(newSettings);
          setSettings(newSettings);
          setEditedTranslations({});
      }
  };

  const filteredTranslations = Object.keys(translations).filter(k => 
      k.toLowerCase().includes(cmsSearch.toLowerCase()) || 
      translations[k].en.toLowerCase().includes(cmsSearch.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
       {/* HEADER */}
       <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4 shrink-0">
          <div>
              <h3 className="text-lg font-black uppercase tracking-[0.2em] text-blue-400 flex items-center gap-2"><Archive size={20}/> Content Logistics</h3>
              <p className="text-[10px] text-zinc-500 font-mono mt-1">Manage logs and interface text.</p>
          </div>
          
          <div className="flex bg-black/40 rounded-lg p-1 border border-white/10">
              <button 
                onClick={() => setActiveMode('logs')} 
                className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${activeMode === 'logs' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                  <FileText size={12}/> Session Logs
              </button>
              <button 
                onClick={() => setActiveMode('cms')} 
                className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase transition-all flex items-center gap-2 ${activeMode === 'cms' ? 'bg-purple-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}
              >
                  <Type size={12}/> Interface CMS
              </button>
          </div>
       </div>

       {/* --- MODE: SESSION LOGS --- */}
       {activeMode === 'logs' && (
           <>
               <div className="flex flex-col md:flex-row gap-4 mb-4">
                   <div className="relative flex-1">
                       <input 
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Search logs by title or ID..."
                          className="w-full bg-[#0c0c0e] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:border-blue-500 outline-none"
                       />
                       <Search size={14} className="absolute left-3 top-3 text-zinc-500"/>
                   </div>
                   <div className="flex items-center gap-2">
                        <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-2 py-1.5 rounded border border-white/5">{filteredSessions.length} LOGS</span>
                        <span className="text-[10px] font-mono text-zinc-500 bg-white/5 px-2 py-1.5 rounded border border-white/5">{totalSize} KB</span>
                        <button onClick={refresh} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-colors"><RefreshCw size={14}/></button>
                   </div>
                   {selectedIds.size > 0 && (
                       <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2">
                           <span className="text-[10px] font-bold text-zinc-500 uppercase">{selectedIds.size} Selected</span>
                           <button onClick={() => handleExportBatch('json')} className="px-3 py-2 bg-emerald-900/30 text-emerald-400 border border-emerald-500/30 rounded-lg text-[10px] font-bold uppercase hover:bg-emerald-900/50 flex items-center gap-2"><FileJson size={14}/> JSON</button>
                           <button onClick={() => handleExportBatch('markdown')} className="px-3 py-2 bg-blue-900/30 text-blue-400 border border-blue-500/30 rounded-lg text-[10px] font-bold uppercase hover:bg-blue-900/50 flex items-center gap-2"><FileCode size={14}/> MD</button>
                           <button onClick={() => handleDelete(Array.from(selectedIds))} className="px-3 py-2 bg-red-900/30 text-red-400 border border-red-500/30 rounded-lg text-[10px] font-bold uppercase hover:bg-red-900/50 flex items-center gap-2"><Trash2 size={14}/> Delete</button>
                       </div>
                   )}
               </div>

               <div className="flex-1 bg-[#0c0c0e] border border-white/10 rounded-xl overflow-hidden flex flex-col">
                   <div className="grid grid-cols-12 gap-2 p-3 border-b border-white/10 bg-white/[0.02] text-[9px] font-bold uppercase text-zinc-500 tracking-wider">
                       <div className="col-span-1 flex items-center justify-center">
                           <input type="checkbox" checked={selectedIds.size === filteredSessions.length && filteredSessions.length > 0} onChange={toggleAll} className="accent-blue-500 cursor-pointer"/>
                       </div>
                       <div className="col-span-5 md:col-span-6">Session Title</div>
                       <div className="col-span-3 md:col-span-2">Last Active</div>
                       <div className="col-span-2 text-center">Msgs</div>
                       <div className="col-span-1 text-center">Act</div>
                   </div>

                   <div className="flex-1 overflow-y-auto custom-scrollbar">
                       {filteredSessions.length === 0 ? (
                           <div className="flex flex-col items-center justify-center h-full text-zinc-600 gap-4 opacity-50">
                               <FileText size={48} strokeWidth={1}/>
                               <span className="text-xs font-bold uppercase tracking-widest">No Logs Found</span>
                           </div>
                       ) : (
                           filteredSessions.map(s => (
                               <div key={s.id} className={`grid grid-cols-12 gap-2 p-3 border-b border-white/5 items-center text-xs hover:bg-white/[0.02] transition-colors group ${selectedIds.has(s.id) ? 'bg-blue-900/10' : ''}`}>
                                   <div className="col-span-1 flex items-center justify-center">
                                       <input type="checkbox" checked={selectedIds.has(s.id)} onChange={() => toggleSelection(s.id)} className="accent-blue-500 cursor-pointer"/>
                                   </div>
                                   <div className="col-span-5 md:col-span-6 font-medium text-zinc-300 truncate pr-2 flex items-center gap-2">
                                       <FileText size={12} className="text-zinc-600 shrink-0"/>
                                       <span className="truncate" title={s.title}>{s.title}</span>
                                       {s.isSelfDestruct && <span className="text-[9px] bg-red-500/10 text-red-400 px-1 rounded border border-red-500/20">WIPE</span>}
                                   </div>
                                   <div className="col-span-3 md:col-span-2 text-[10px] font-mono text-zinc-500">
                                       {new Date(s.lastModified).toLocaleDateString()}
                                   </div>
                                   <div className="col-span-2 text-center text-[10px] font-mono text-zinc-600 group-hover:text-zinc-400">
                                       {s.messages.length}
                                   </div>
                                   <div className="col-span-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                       <button onClick={() => handleDelete([s.id])} className="text-zinc-500 hover:text-red-400 transition-colors"><Trash2 size={12}/></button>
                                   </div>
                               </div>
                           ))
                       )}
                   </div>
               </div>
               
               <div className="mt-4 p-4 border border-red-900/30 bg-red-950/10 rounded-xl flex justify-between items-center">
                   <div className="flex items-center gap-3">
                       <div className="p-2 bg-red-500/10 text-red-500 rounded-lg"><AlertTriangle size={16}/></div>
                       <div className="flex flex-col">
                           <span className="text-[10px] font-bold uppercase text-red-400">Danger Zone</span>
                           <span className="text-[9px] text-red-400/60">Irreversible database actions</span>
                       </div>
                   </div>
                   <button onClick={() => handleDelete(sessions.map(s => s.id))} className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white rounded font-bold uppercase text-[10px] tracking-widest shadow-[0_0_15px_rgba(239,68,68,0.4)] transition-all">
                       NUKE DATABASE
                   </button>
               </div>
           </>
       )}

       {/* --- MODE: CMS --- */}
       {activeMode === 'cms' && (
           <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-2">
               <div className="flex gap-4 mb-4">
                   <div className="relative flex-1">
                       <input 
                          value={cmsSearch}
                          onChange={(e) => setCmsSearch(e.target.value)}
                          placeholder="Search translation keys..."
                          className="w-full bg-[#0c0c0e] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:border-purple-500 outline-none"
                       />
                       <Search size={14} className="absolute left-3 top-3 text-zinc-500"/>
                   </div>
                   <button onClick={resetCMS} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-300 text-[10px] font-bold uppercase flex items-center gap-2"><RotateCcw size={12}/> Defaults</button>
                   <button onClick={saveCMS} className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-[10px] font-bold uppercase shadow-lg flex items-center gap-2"><Save size={12}/> Publish</button>
               </div>

               <div className="flex-1 bg-[#0c0c0e] border border-white/10 rounded-xl overflow-hidden flex flex-col">
                   <div className="flex-1 overflow-y-auto custom-scrollbar p-4 space-y-4">
                       {filteredTranslations.map(key => {
                           const original = translations[key];
                           const override = editedTranslations[key] || {};
                           
                           return (
                               <div key={key} className="p-4 bg-white/[0.02] border border-white/5 rounded-xl hover:border-white/10 transition-colors">
                                   <div className="flex items-center gap-2 mb-3">
                                       <span className="text-[10px] font-mono text-zinc-500 bg-black px-2 py-1 rounded border border-white/5">{key}</span>
                                       {(override.en || override.tr) && <span className="text-[8px] bg-purple-500/20 text-purple-300 px-1.5 rounded border border-purple-500/30">MODIFIED</span>}
                                   </div>
                                   <div className="grid grid-cols-2 gap-4">
                                       <div className="space-y-1">
                                           <label className="text-[9px] uppercase font-bold text-zinc-600 flex items-center gap-2"><Languages size={10}/> English (EN)</label>
                                           <input 
                                              value={override.en !== undefined ? override.en : original.en}
                                              onChange={(e) => handleTranslationChange(key, 'en', e.target.value)}
                                              className={`w-full bg-black border rounded p-2 text-xs text-zinc-300 focus:border-purple-500 focus:text-white outline-none ${override.en !== undefined ? 'border-purple-500/30' : 'border-white/10'}`}
                                           />
                                       </div>
                                       <div className="space-y-1">
                                           <label className="text-[9px] uppercase font-bold text-zinc-600 flex items-center gap-2"><Languages size={10}/> Türkçe (TR)</label>
                                           <input 
                                              value={override.tr !== undefined ? override.tr : original.tr}
                                              onChange={(e) => handleTranslationChange(key, 'tr', e.target.value)}
                                              className={`w-full bg-black border rounded p-2 text-xs text-zinc-300 focus:border-purple-500 focus:text-white outline-none ${override.tr !== undefined ? 'border-purple-500/30' : 'border-white/10'}`}
                                           />
                                       </div>
                                   </div>
                               </div>
                           );
                       })}
                   </div>
               </div>
           </div>
       )}
    </div>
  );
};

export default ContentTab;
