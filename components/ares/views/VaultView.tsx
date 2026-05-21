
import React, { useState } from 'react';
import { AresState, AresNote, BrainDumpItem } from '../../../types/ares';
import { Search, Plus, Trash2, StickyNote, Hash, Clock, Brain, Database } from 'lucide-react';
import { aresService } from '../../../services/aresService';
import { audioService } from '../../../services/audioService';

interface VaultViewProps {
    state: AresState;
}

const VaultView: React.FC<VaultViewProps> = ({ state }) => {
    const [activeTab, setActiveTab] = useState<'notes' | 'braindump'>('notes');
    const [searchTerm, setSearchTerm] = useState('');
    const [newNoteTitle, setNewNoteTitle] = useState('');
    const [newNoteContent, setNewNoteContent] = useState('');
    const [brainDumpInput, setBrainDumpInput] = useState('');
    const [isCreatingNote, setIsCreatingNote] = useState(false);

    // Filter Logic
    const filteredNotes = state.notes.filter(n => 
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        n.content.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredDump = state.brainDump.filter(i => 
        i.text.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSaveNote = () => {
        if (!newNoteTitle.trim() || !newNoteContent.trim()) return;
        aresService.addNote(newNoteTitle, newNoteContent);
        setNewNoteTitle('');
        setNewNoteContent('');
        setIsCreatingNote(false);
        audioService.playSuccess();
    };

    const handleBrainDumpSubmit = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (brainDumpInput.trim()) {
                aresService.addBrainDump(brainDumpInput);
                setBrainDumpInput('');
                audioService.playClick();
            }
        }
    };

    return (
        <div className="flex flex-col h-full overflow-hidden p-6 md:p-8 animate-in fade-in slide-in-from-right-4">
            
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 shrink-0">
                <div>
                    <h2 className="text-2xl font-black uppercase tracking-tight text-white flex items-center gap-3">
                        <Database size={24} className="text-amber-500"/> Veri Kasası
                    </h2>
                    <p className="text-xs text-zinc-500 font-mono mt-1">İkinci Beyin & Bilgi Deposu</p>
                </div>
                
                <div className="flex bg-[#0c0c0e] border border-white/10 rounded-xl p-1">
                    <button 
                        onClick={() => setActiveTab('notes')}
                        className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'notes' ? 'bg-amber-600 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                    >
                        Yapısal Notlar
                    </button>
                    <button 
                        onClick={() => setActiveTab('braindump')}
                        className={`px-4 py-2 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${activeTab === 'braindump' ? 'bg-zinc-700 text-white shadow-lg' : 'text-zinc-500 hover:text-white'}`}
                    >
                        Zihin Dökümü
                    </button>
                </div>
            </div>

            {/* Content Area */}
            <div className="flex-1 flex flex-col min-h-0 bg-[#0c0c0e]/60 backdrop-blur-xl border border-white/5 rounded-3xl overflow-hidden shadow-2xl">
                
                {/* Toolbar */}
                <div className="p-4 border-b border-white/5 flex gap-4 bg-white/[0.02]">
                    <div className="relative flex-1">
                        <input 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder="Bilgi bankasında ara..."
                            className="w-full bg-black/40 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white focus:border-amber-500 outline-none"
                        />
                        <Search size={14} className="absolute left-3 top-3 text-zinc-600"/>
                    </div>
                    {activeTab === 'notes' && !isCreatingNote && (
                        <button 
                            onClick={() => setIsCreatingNote(true)}
                            className="px-4 bg-white text-black rounded-xl font-bold uppercase text-[10px] tracking-wider hover:bg-zinc-200 transition-colors flex items-center gap-2"
                        >
                            <Plus size={14}/> Yeni Not
                        </button>
                    )}
                </div>

                {/* NOTE CREATOR */}
                {isCreatingNote && (
                    <div className="p-6 border-b border-white/5 bg-black/20 animate-in slide-in-from-top-4">
                        <input 
                            value={newNoteTitle}
                            onChange={e => setNewNoteTitle(e.target.value)}
                            placeholder="NOT BAŞLIĞI"
                            className="w-full bg-transparent border-none text-lg font-bold text-white placeholder:text-zinc-700 outline-none mb-4"
                            autoFocus
                        />
                        <textarea 
                            value={newNoteContent}
                            onChange={e => setNewNoteContent(e.target.value)}
                            placeholder="Düşüncelerini buraya aktar..."
                            className="w-full h-32 bg-transparent border-none text-sm text-zinc-300 placeholder:text-zinc-700 outline-none resize-none font-mono leading-relaxed"
                        />
                        <div className="flex justify-end gap-3 mt-4">
                            <button onClick={() => setIsCreatingNote(false)} className="text-xs text-zinc-500 hover:text-white uppercase font-bold px-4 py-2">İptal</button>
                            <button onClick={handleSaveNote} className="px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors">Kasaya Kaydet</button>
                        </div>
                    </div>
                )}

                {/* NOTES GRID */}
                {activeTab === 'notes' && (
                    <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 custom-scrollbar">
                        {filteredNotes.map(note => (
                            <div key={note.id} className="group relative bg-black/40 border border-white/5 rounded-2xl p-5 hover:border-amber-500/30 hover:bg-white/[0.02] transition-all duration-300 flex flex-col h-[200px]">
                                <div className="flex justify-between items-start mb-3">
                                    <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500"><StickyNote size={16}/></div>
                                    <span className="text-[9px] font-mono text-zinc-600">{new Date(note.timestamp).toLocaleDateString()}</span>
                                </div>
                                <h3 className="text-sm font-bold text-white mb-2 line-clamp-1">{note.title}</h3>
                                <p className="text-xs text-zinc-400 font-mono leading-relaxed line-clamp-4 flex-1">{note.content}</p>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); aresService.deleteNote(note.id); }}
                                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 p-2 text-zinc-500 hover:text-red-500 transition-all bg-black/80 rounded-lg"
                                >
                                    <Trash2 size={14}/>
                                </button>
                            </div>
                        ))}
                        {filteredNotes.length === 0 && !isCreatingNote && (
                            <div className="col-span-full flex flex-col items-center justify-center h-64 text-zinc-700 gap-3 opacity-50">
                                <Database size={48} strokeWidth={1}/>
                                <span className="text-xs font-bold uppercase tracking-widest">Kasa Boş</span>
                            </div>
                        )}
                    </div>
                )}

                {/* BRAIN DUMP LIST */}
                {activeTab === 'braindump' && (
                    <div className="flex-1 flex flex-col">
                        <div className="flex-1 overflow-y-auto p-6 space-y-3 custom-scrollbar">
                            {filteredDump.map(item => (
                                <div key={item.id} className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 group hover:bg-white/[0.05] transition-colors">
                                    <div className="mt-1 text-zinc-600"><Brain size={16}/></div>
                                    <p className="flex-1 text-sm text-zinc-300 leading-relaxed whitespace-pre-wrap">{item.text}</p>
                                    <span className="text-[9px] font-mono text-zinc-600 mt-1">{new Date(item.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                                    <button onClick={() => aresService.deleteBrainDump(item.id)} className="opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-500 transition-opacity"><Trash2 size={14}/></button>
                                </div>
                            ))}
                        </div>
                        <div className="p-6 border-t border-white/10 bg-black/40">
                            <textarea 
                                value={brainDumpInput}
                                onChange={e => setBrainDumpInput(e.target.value)}
                                onKeyDown={handleBrainDumpSubmit}
                                placeholder="Düşüncelerini buraya dök... (Kaydetmek için Enter)"
                                className="w-full bg-[#0c0c0e] border border-white/10 rounded-xl p-4 text-sm text-white placeholder:text-zinc-600 outline-none focus:border-zinc-500 transition-colors resize-none h-24"
                            />
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default VaultView;
