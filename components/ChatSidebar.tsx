
import React, { useState } from 'react';
import { ChatSession } from '../types';
import { Plus, Trash2, X, Search, Clock, LayoutGrid, LogOut, DownloadCloud, ShieldCheck, MessageCircle } from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';
import { getTranslation } from '../services/translationService';
import { authService } from '../services/authService';

interface ChatSidebarProps {
  sessions: ChatSession[];
  currentSessionId: string;
  onSelectSession: (id: string) => void;
  onCreateSession: (isSelfDestruct: boolean) => void;
  onDeleteSession: (id: string, e: React.MouseEvent) => void;
  onUpdateSession: (id: string, title: string) => void;
  onMoveSessionToFolder: (sessionId: string, folderId: string | undefined) => void;
  isOpen: boolean;
  onClose: () => void;
  onOpenAdmin: () => void;
  onExport: (format: 'markdown' | 'json' | 'pdf') => void;
  onWipeAll: () => void;
  onLogout: () => void;
  onOpenWhatsApp: () => void; // New prop
}

const ChatSidebar: React.FC<ChatSidebarProps> = ({ 
  sessions, 
  currentSessionId, onSelectSession, onCreateSession, onDeleteSession, isOpen, onClose, onOpenAdmin, onLogout, onOpenWhatsApp
}) => {
  const { language } = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin';

  // SAFE FILTERING (Prevents crash if sessions is null)
  const safeSessions = Array.isArray(sessions) ? sessions : [];
  const filteredSessions = safeSessions.filter(s => s && s.title && s.title.toLowerCase().includes(searchTerm.toLowerCase()));

  // Floating Glass Panel Style (VisionOS)
  const containerClasses = `
    fixed z-[60] flex flex-col 
    top-4 bottom-4 left-4 w-[300px] 
    rounded-[32px] border border-white/[0.08] shadow-2xl backdrop-blur-[40px] bg-[#050505]/80
    transform transition-all duration-500 cubic-bezier(0.32, 0.72, 0, 1)
    ${isOpen ? 'translate-x-0 opacity-100' : '-translate-x-[340px] opacity-0 pointer-events-none'}
  `;

  return (
    <div className={containerClasses}>
      
      {/* HEADER */}
      <div className="h-20 flex items-center justify-between px-6 shrink-0 border-b border-white/5 bg-white/[0.01]">
        <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600/80 to-cyan-600/80 flex items-center justify-center shadow-lg border border-white/10">
                <LayoutGrid size={16} className="text-white"/>
            </div>
            <div className="flex flex-col">
                <span className="text-[11px] font-bold text-white tracking-wider uppercase font-display">Workspace</span>
                <span className="text-[9px] text-zinc-500 font-mono">{filteredSessions.length} LOGS</span>
            </div>
        </div>
        <button onClick={onClose} className="md:hidden p-2 rounded-full hover:bg-white/10 text-zinc-500 hover:text-white transition-colors"><X size={18}/></button>
      </div>
      
      {/* CONTROLS */}
      <div className="p-6 pb-2 space-y-4">
          <button 
            onClick={() => { onCreateSession(false); if(window.innerWidth < 768) onClose(); }} 
            className="w-full py-3.5 bg-white text-black rounded-2xl font-bold text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-zinc-200 transition-all shadow-[0_0_20px_rgba(255,255,255,0.1)] active:scale-[0.98]"
          >
              <Plus size={14}/> {getTranslation('nav.new', language)}
          </button>

          <div className="relative group">
              <input 
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
                 placeholder="Search neural logs..." 
                 className="w-full bg-black/20 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-[10px] text-white focus:border-white/20 focus:bg-black/40 outline-none transition-all placeholder:text-zinc-600"
              />
              <Search size={14} className="absolute left-3.5 top-3 text-zinc-600 group-focus-within:text-zinc-400 transition-colors"/>
          </div>
      </div>

      {/* SESSION LIST */}
      <div className="flex-1 overflow-y-auto px-4 space-y-1.5 custom-scrollbar pb-4">
         {filteredSessions.map(s => (
             <div 
                key={s.id} 
                onClick={() => { onSelectSession(s.id); if(window.innerWidth < 768) onClose(); }} 
                className={`group relative px-4 py-3.5 rounded-2xl cursor-pointer transition-all border ${
                    currentSessionId === s.id 
                    ? 'bg-white/[0.08] border-white/10 text-white shadow-lg' 
                    : 'bg-transparent border-transparent text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.02]'
                }`}
             >
                 <div className="flex justify-between items-start mb-1">
                     <span className="text-[11px] font-bold truncate w-[180px] leading-tight">{s.title || 'Untitled Session'}</span>
                     {currentSessionId === s.id && <div className="w-1.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_cyan] mt-1"></div>}
                 </div>
                 <div className="flex justify-between items-center">
                    <span className="text-[9px] font-mono opacity-50 flex items-center gap-1.5">
                        <Clock size={10}/> {s.lastModified ? new Date(s.lastModified).toLocaleDateString(undefined, {month:'short', day:'numeric'}) : 'Now'}
                    </span>
                    <button 
                        onClick={(e) => onDeleteSession(s.id, e)} 
                        className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/20 text-zinc-500 hover:text-red-400 rounded-lg transition-all"
                        title="Delete Log"
                    >
                        <Trash2 size={12}/>
                    </button>
                 </div>
             </div>
         ))}
         {filteredSessions.length === 0 && (
             <div className="flex flex-col items-center justify-center h-40 opacity-40 gap-2">
                 <Search size={24}/>
                 <span className="text-[10px] font-bold uppercase tracking-widest">No logs found</span>
             </div>
         )}
      </div>

      {/* FOOTER */}
      <div className="p-6 border-t border-white/5 bg-black/20 backdrop-blur-md rounded-b-[32px]">
          <div className="grid grid-cols-2 gap-3 mb-3">
            <button onClick={onOpenWhatsApp} className="py-2.5 bg-green-500/10 hover:bg-green-500/20 rounded-xl text-green-500 hover:text-green-400 transition-colors flex items-center justify-center border border-green-500/20" title="Import WhatsApp"><MessageCircle size={16}/></button>
            <button onClick={isAdmin ? onOpenAdmin : undefined} className={`py-2.5 rounded-xl transition-colors flex items-center justify-center border ${isAdmin ? 'bg-white/5 hover:bg-emerald-900/20 border-white/5 hover:border-emerald-500/30 text-zinc-500 hover:text-emerald-400' : 'bg-transparent border-transparent text-zinc-800'}`}><ShieldCheck size={16}/></button>
          </div>
          <button onClick={onLogout} className="w-full py-3 rounded-xl border border-red-500/10 bg-red-500/5 text-red-500/60 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/30 transition-all flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-widest">
             <LogOut size={14}/> Disconnect
          </button>
      </div>
    </div>
  );
};
export default ChatSidebar;
