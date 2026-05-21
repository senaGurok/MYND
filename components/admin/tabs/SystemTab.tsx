
import React, { useRef, useState, useEffect } from 'react';
import { AdminSettings, ApiConnection } from '../../../types';
import { Terminal, Download, Upload, Search, RefreshCw, Trash2, Database, Server, Cloud, CheckCircle, AlertOctagon, ShieldOff, ShieldCheck, History, FileJson, Plus, ArrowUp, ArrowDown, Key, Globe, LayoutGrid, X, Cpu, Zap } from 'lucide-react';
import { logService } from '../../../services/logService';
import { SystemLog } from '../../../types/admin';
import { AdminLayout, AdminSection, AdminCard, AdminInput, AdminToggle, AdminSelect, AdminButton } from '../ui/AdminPrimitives';
import { vertexService } from '../../../services/vertexService';
import { backupService } from '../../../services/backupService';

interface SystemTabProps {
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
}

const SystemTab: React.FC<SystemTabProps> = ({ settings, setSettings }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  
  // Connection Manager State
  const [editingConn, setEditingConn] = useState<Partial<ApiConnection> | null>(null);
  const [isConnModalOpen, setIsConnModalOpen] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'testing' | 'success' | 'failed'>('idle');
  const [statusMessage, setStatusMessage] = useState('');
  
  // Backup Options
  const [sanitizeExport, setSanitizeExport] = useState(false);
  const [hasUndo, setHasUndo] = useState(false);

  useEffect(() => {
      refreshLogs();
      const checkUndo = setInterval(() => {
          setHasUndo(backupService.hasUndoSnapshot());
      }, 1000);
      return () => clearInterval(checkUndo);
  }, []);

  const refreshLogs = () => {
      setLogs(logService.getAllLogs());
  };

  const handleBackup = () => {
      backupService.downloadBackup({ 
          excludeSecrets: sanitizeExport,
          compress: false 
      });
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (confirm(`CRITICAL WARNING:\nRestoring will overwrite current system data.\nProceed?`)) {
          const success = await backupService.processRestoreFile(file);
          if (success) {
              alert("Restore Complete. System updated.");
              setHasUndo(true);
              window.location.reload(); 
          } else {
              alert("Restore Failed. Check console.");
          }
      }
      if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleUndoRestore = () => {
      if (confirm("Revert to the state before the last restore?")) {
          const success = backupService.undoLastRestore();
          if (success) {
              alert("Time Machine: System Reverted.");
              window.location.reload();
          } else {
              alert("Undo failed or snapshot expired.");
          }
      }
  };

  // --- CONNECTION MANAGER LOGIC ---
  
  const saveConnection = () => {
      if (!editingConn || !editingConn.name) return;
      
      const newConn = {
          ...editingConn,
          id: editingConn.id || `conn_${Date.now()}`,
          priority: editingConn.priority ?? settings.apiConnections.length
      } as ApiConnection;

      let updatedList = [...(settings.apiConnections || [])];
      
      if (editingConn.id) {
          updatedList = updatedList.map(c => c.id === editingConn.id ? newConn : c);
      } else {
          updatedList.push(newConn);
      }
      
      // Re-sort by priority
      updatedList.sort((a, b) => a.priority - b.priority);
      
      setSettings({ ...settings, apiConnections: updatedList });
      setIsConnModalOpen(false);
      setEditingConn(null);
      setConnectionStatus('idle');
  };

  const deleteConnection = (id: string) => {
      if (confirm("Delete this connection?")) {
          const updated = settings.apiConnections.filter(c => c.id !== id);
          setSettings({ ...settings, apiConnections: updated });
      }
  };

  const moveConnection = (index: number, direction: 'up' | 'down') => {
      const list = [...settings.apiConnections];
      if (direction === 'up' && index > 0) {
          [list[index], list[index - 1]] = [list[index - 1], list[index]];
      } else if (direction === 'down' && index < list.length - 1) {
          [list[index], list[index + 1]] = [list[index + 1], list[index]];
      }
      // Re-assign priorities based on new index
      list.forEach((c, i) => c.priority = i);
      setSettings({ ...settings, apiConnections: list });
  };

  const handleJsonPaste = (jsonStr: string) => {
      try {
          const data = JSON.parse(jsonStr);
          // Auto-extract fields from Service Account JSON
          setEditingConn(prev => ({
              ...prev,
              vertexServiceAccountJson: jsonStr,
              vertexProjectId: data.project_id || prev?.vertexProjectId,
              name: prev?.name === 'New Connection' ? `Vertex (${data.project_id})` : prev?.name
          }));
          setConnectionStatus('idle');
          setStatusMessage("JSON Parsed Successfully. Project ID extracted.");
      } catch (e) {
          setStatusMessage("Invalid JSON format");
          setConnectionStatus('failed');
      }
  };

  const testVertexConnection = async () => {
      if (!editingConn?.vertexServiceAccountJson && !editingConn?.vertexAccessToken) {
          setStatusMessage("Missing Credentials (JSON or Token)");
          setConnectionStatus('failed');
          return;
      }

      setConnectionStatus('testing');
      setStatusMessage("Authenticating...");

      try {
          // 1. Try to get token if JSON exists
          let token = editingConn.vertexAccessToken;
          if (editingConn.vertexServiceAccountJson) {
              try {
                  token = await vertexService.getAutoToken(editingConn.vertexServiceAccountJson);
                  setEditingConn(prev => ({ ...prev, vertexAccessToken: token }));
                  setStatusMessage("Token Acquired. Pinging Gemini...");
              } catch (e: any) {
                  throw new Error(`Auth Server Error: ${e.message}`);
              }
          }

          if (!token) throw new Error("No Access Token available.");

          // 2. Simple generation test
          await vertexService.generateContent(
              'gemini-2.5-flash', 
              'Hello', 
              undefined, 
              { maxOutputTokens: 10 }
          );

          setConnectionStatus('success');
          setStatusMessage("Connection Verified. Gemini is responsive.");

      } catch (e: any) {
          console.error(e);
          setConnectionStatus('failed');
          setStatusMessage(`Connection Failed: ${e.message}`);
      }
  };

  const openNewConnection = () => {
      setEditingConn({
          name: 'New Connection',
          provider: 'google',
          isEnabled: true,
          priority: settings.apiConnections.length
      });
      setConnectionStatus('idle');
      setStatusMessage('');
      setIsConnModalOpen(true);
  };

  return (
    <AdminLayout 
        title="System Core" 
        subtitle="Global configuration and deep logs." 
        icon={Terminal}
        actions={
            <div className="flex gap-2">
                {hasUndo && (
                    <button onClick={handleUndoRestore} className="px-3 py-1.5 bg-red-600/20 text-red-400 border border-red-500/50 hover:bg-red-600 hover:text-white rounded-lg text-[10px] font-bold uppercase flex items-center gap-2 transition-all animate-pulse">
                        <History size={14}/> Undo Restore
                    </button>
                )}
                <div className="flex bg-white/5 p-1 rounded-lg border border-white/5">
                    <button onClick={handleBackup} className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-md text-[10px] font-bold uppercase flex items-center gap-2 transition-colors">
                        <Download size={14}/> Backup
                    </button>
                    <div className="w-px bg-white/10 mx-1"></div>
                    <div className="relative">
                        <input type="file" ref={fileInputRef} onChange={handleRestore} className="hidden" accept=".json"/>
                        <button onClick={() => fileInputRef.current?.click()} className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white rounded-md text-[10px] font-bold uppercase flex items-center gap-2 transition-colors">
                            <Upload size={14}/> Restore
                        </button>
                    </div>
                </div>
            </div>
        }
    >
       
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
           
           {/* CONNECTION MANAGER */}
           <div className="space-y-6">
               <AdminSection title="Neural Uplink Matrix (API)">
                   <div className="bg-[#0c0c0e] border border-white/10 rounded-2xl overflow-hidden shadow-2xl">
                       <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                           <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                               <LayoutGrid size={14}/> Active Connections
                           </h4>
                           <button onClick={openNewConnection} className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-[10px] font-bold uppercase flex items-center gap-2 transition-colors">
                               <Plus size={12}/> Add Node
                           </button>
                       </div>
                       
                       <div className="p-2 space-y-2">
                           {settings.apiConnections.map((conn, idx) => (
                               <div key={conn.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5 group hover:border-white/10 transition-all">
                                   <div className="flex flex-col gap-1">
                                       <button onClick={() => moveConnection(idx, 'up')} disabled={idx === 0} className="text-zinc-600 hover:text-white disabled:opacity-30"><ArrowUp size={12}/></button>
                                       <button onClick={() => moveConnection(idx, 'down')} disabled={idx === settings.apiConnections.length - 1} className="text-zinc-600 hover:text-white disabled:opacity-30"><ArrowDown size={12}/></button>
                                   </div>
                                   
                                   <div className={`p-2 rounded-lg ${conn.provider === 'vertex' ? 'bg-blue-900/20 text-blue-400' : 'bg-orange-900/20 text-orange-400'}`}>
                                       {conn.provider === 'vertex' ? <Cloud size={16}/> : <Key size={16}/>}
                                   </div>
                                   
                                   <div className="flex-1 min-w-0 cursor-pointer" onClick={() => { setEditingConn(conn); setIsConnModalOpen(true); setConnectionStatus('idle'); setStatusMessage(''); }}>
                                       <div className="flex items-center gap-2">
                                           <span className="text-xs font-bold text-zinc-200">{conn.name}</span>
                                           {!conn.isEnabled && <span className="text-[8px] bg-red-500/20 text-red-400 px-1.5 rounded uppercase">DISABLED</span>}
                                       </div>
                                       <div className="text-[9px] text-zinc-500 font-mono truncate">
                                           {conn.provider === 'vertex' ? `PROJECT: ${conn.vertexProjectId || 'N/A'}` : `KEY: ${conn.apiKey ? '••••' + conn.apiKey.slice(-4) : 'MISSING'}`}
                                       </div>
                                   </div>

                                   <button onClick={() => deleteConnection(conn.id)} className="p-2 text-zinc-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                                       <Trash2 size={14}/>
                                   </button>
                               </div>
                           ))}
                       </div>
                   </div>
               </AdminSection>
           </div>

           {/* DATA GOVERNANCE */}
           <div className="space-y-6">
               <AdminSection title="Data Governance">
                   <AdminCard>
                       <div className="space-y-4">
                           <AdminToggle 
                               label="Sanitized Export" 
                               description="Strip API keys and sensitive tokens from backup files."
                               checked={sanitizeExport} 
                               onChange={setSanitizeExport}
                               icon={sanitizeExport ? ShieldCheck : ShieldOff}
                           />
                           
                           <div className="p-3 bg-blue-900/10 border border-blue-500/20 rounded-xl flex items-start gap-3">
                               <FileJson size={16} className="text-blue-400 mt-0.5"/>
                               <div className="space-y-1">
                                   <h5 className="text-[10px] font-bold text-blue-300 uppercase">Snapshot Protocol</h5>
                                   <p className="text-[9px] text-zinc-400 leading-relaxed">
                                       Restoring a backup creates an automatic "Time Machine" snapshot. You can undo immediately if the restore is corrupted.
                                   </p>
                               </div>
                           </div>
                       </div>
                   </AdminCard>
               </AdminSection>
           </div>
       </div>

       {/* CONNECTION MODAL */}
       {isConnModalOpen && editingConn && (
           <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
               <div className="w-full max-w-lg bg-[#0c0c0e] border border-white/10 rounded-2xl shadow-2xl flex flex-col max-h-[90vh]">
                   <div className="p-4 border-b border-white/10 flex justify-between items-center bg-white/[0.02]">
                       <h3 className="text-sm font-bold text-white uppercase tracking-widest flex items-center gap-2">
                           <Server size={14}/> Edit Connection
                       </h3>
                       <button onClick={() => setIsConnModalOpen(false)}><X size={18} className="text-zinc-500 hover:text-white"/></button>
                   </div>
                   
                   <div className="p-6 overflow-y-auto space-y-6 custom-scrollbar">
                       
                       <AdminSelect 
                           label="Provider Type"
                           options={[{label: 'Google AI Studio (Simple Key)', value: 'google'}, {label: 'Vertex AI (Enterprise)', value: 'vertex'}]}
                           value={editingConn.provider}
                           onChange={e => setEditingConn({...editingConn, provider: e.target.value as any})}
                       />

                       <AdminInput 
                           label="Connection Label" 
                           subLabel="A nickname to identify this connection (e.g., 'Primary Vertex', 'Backup Key')."
                           value={editingConn.name} 
                           onChange={e => setEditingConn({...editingConn, name: e.target.value})} 
                           placeholder="e.g. My Personal Vertex"
                       />

                       <AdminToggle 
                           label="Enable Connection" 
                           checked={!!editingConn.isEnabled} 
                           onChange={v => setEditingConn({...editingConn, isEnabled: v})}
                       />

                       {editingConn.provider === 'vertex' ? (
                           <div className="space-y-4 pt-4 border-t border-white/5 animate-in slide-in-from-bottom-2">
                               <div className="space-y-2">
                                   <label className="text-[10px] font-bold text-emerald-400 uppercase flex items-center gap-2">
                                       <FileJson size={12}/> Service Account JSON
                                   </label>
                                   <textarea 
                                       placeholder="Paste full Service Account JSON here. Project ID will be auto-extracted."
                                       className="w-full h-32 bg-black/40 border border-white/10 rounded-xl p-3 text-[10px] font-mono text-zinc-300 focus:border-indigo-500 outline-none leading-relaxed resize-none"
                                       value={editingConn.vertexServiceAccountJson || ''}
                                       onChange={(e) => handleJsonPaste(e.target.value)}
                                   />
                               </div>
                               <div className="grid grid-cols-2 gap-4">
                                   <AdminInput 
                                       label="Project ID" 
                                       value={editingConn.vertexProjectId || ''} 
                                       onChange={e => setEditingConn({...editingConn, vertexProjectId: e.target.value})}
                                       className="bg-zinc-900/50"
                                   />
                                   <AdminInput 
                                       label="Region" 
                                       value={editingConn.vertexLocation || 'us-central1'} 
                                       onChange={e => setEditingConn({...editingConn, vertexLocation: e.target.value})}
                                   />
                               </div>
                               <div className="p-4 bg-blue-900/10 border border-blue-500/20 rounded-xl">
                                   <div className="flex justify-between items-center mb-2">
                                       <label className="text-[10px] font-bold text-blue-300 uppercase">Verification</label>
                                       {connectionStatus === 'testing' && <RefreshCw size={12} className="animate-spin text-blue-400"/>}
                                       {connectionStatus === 'success' && <CheckCircle size={12} className="text-emerald-400"/>}
                                       {connectionStatus === 'failed' && <AlertOctagon size={12} className="text-red-400"/>}
                                   </div>
                                   {statusMessage && (
                                       <p className={`text-[10px] font-mono mb-3 ${connectionStatus === 'success' ? 'text-emerald-400' : connectionStatus === 'failed' ? 'text-red-400' : 'text-zinc-400'}`}>
                                           {statusMessage}
                                       </p>
                                   )}
                                   <button 
                                       onClick={testVertexConnection}
                                       disabled={connectionStatus === 'testing'}
                                       className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[10px] font-bold uppercase transition-colors disabled:opacity-50"
                                   >
                                       Test Connection
                                   </button>
                               </div>
                           </div>
                       ) : (
                           <div className="space-y-4 pt-4 border-t border-white/5 animate-in slide-in-from-bottom-2">
                               <AdminInput 
                                   label="API Key" 
                                   type="password"
                                   value={editingConn.apiKey || ''} 
                                   onChange={e => setEditingConn({...editingConn, apiKey: e.target.value})}
                                   placeholder="AIza..."
                               />
                           </div>
                       )}
                   </div>

                   <div className="p-4 border-t border-white/10 bg-black/20 flex justify-end gap-2">
                       <AdminButton variant="ghost" onClick={() => setIsConnModalOpen(false)}>Cancel</AdminButton>
                       <AdminButton onClick={saveConnection}>Save Connection</AdminButton>
                   </div>
               </div>
           </div>
       )}
    </AdminLayout>
  );
};

export default SystemTab;
