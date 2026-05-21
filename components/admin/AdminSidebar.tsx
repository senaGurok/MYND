
import React from 'react';
import { 
  Activity, Key, Terminal, Cpu, Users, Layers, BrainCircuit, Palette, 
  ShieldAlert, Database, Command, Network
} from 'lucide-react';
import { Language } from '../../types';
import { getTranslation } from '../../services/translationService';

interface AdminSidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  isNavOpen: boolean;
  setIsNavOpen: (open: boolean) => void;
  onSave: () => void;
  language: Language;
}

const AdminSidebar: React.FC<AdminSidebarProps> = ({ 
  activeTab, setActiveTab, isNavOpen, setIsNavOpen, onSave, language 
}) => {
  
  const groups = [
    {
      label: 'COMMAND',
      items: [
        { id: 'status', label: 'Dashboard', icon: Activity },
        { id: 'system', label: 'System Log', icon: Terminal },
      ]
    },
    {
      label: 'NEURAL',
      items: [
        { id: 'models', label: getTranslation('admin.tab.models', language), icon: Cpu },
        { id: 'personas', label: getTranslation('admin.tab.personas', language), icon: BrainCircuit },
        { id: 'reasoning', label: 'Reasoning', icon: Network }, // NEW TAB
      ]
    },
    {
      label: 'SECURITY',
      items: [
        { id: 'users', label: getTranslation('admin.tab.users', language), icon: Users },
        { id: 'tiers', label: getTranslation('admin.tab.tiers', language), icon: Layers },
        { id: 'keys', label: getTranslation('admin.tab.keys', language), icon: Key },
      ]
    },
    {
      label: 'SYSTEM',
      items: [
        { id: 'content', label: getTranslation('admin.tab.content', language), icon: Database },
        { id: 'ui', label: getTranslation('admin.tab.ui', language), icon: Palette },
      ]
    }
  ];

  return (
    <>
      {/* SIDEBAR CONTAINER */}
      <div className={`
        fixed md:relative inset-y-0 left-0 w-[280px] bg-[#050505] border-r border-white/[0.06] z-50 
        transform transition-transform duration-300 ease-[cubic-bezier(0.19,1,0.22,1)] 
        ${isNavOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'}
      `}>
          <div className="flex flex-col h-full">
            
            {/* BRAND HEADER */}
            <div className="h-20 flex items-center px-6 border-b border-white/5 bg-white/[0.01]">
                <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center mr-3 shadow-[0_0_15px_rgba(220,38,38,0.4)]">
                    <ShieldAlert size={18} className="text-white"/>
                </div>
                <div>
                    <h2 className="text-sm font-black tracking-widest text-white uppercase font-['Orbitron']">ADMIN OS</h2>
                    <p className="text-[9px] text-zinc-500 font-mono tracking-wider">ROOT ACCESS</p>
                </div>
            </div>

            {/* NAVIGATION LIST */}
            <div className="flex-1 overflow-y-auto custom-scrollbar py-6 px-4 space-y-8">
                {groups.map((group, idx) => (
                    <div key={idx}>
                        <h3 className="text-[10px] font-bold text-zinc-600 uppercase tracking-[0.2em] mb-3 px-3">{group.label}</h3>
                        <div className="space-y-1">
                            {group.items.map(item => {
                                const isActive = activeTab === item.id;
                                return (
                                    <button
                                        key={item.id}
                                        onClick={() => { setActiveTab(item.id); setIsNavOpen(false); }}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all duration-300 group ${
                                            isActive 
                                            ? 'bg-white/10 text-white shadow-lg ring-1 ring-white/10' 
                                            : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                                        }`}
                                    >
                                        <item.icon 
                                            size={16} 
                                            className={`transition-colors ${isActive ? 'text-indigo-400' : 'text-zinc-600 group-hover:text-zinc-400'}`}
                                        />
                                        {item.label}
                                        {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_indigo]"></div>}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>
            
            {/* FOOTER ACTIONS */}
            <div className="p-4 border-t border-white/5 bg-white/[0.01]">
                <button 
                    onClick={onSave} 
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-widest rounded-xl text-[10px] flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-emerald-900/20"
                >
                    <Command size={14}/> {getTranslation('admin.save', language)}
                </button>
            </div>
          </div>
      </div>

      {/* MOBILE OVERLAY */}
      {isNavOpen && (
          <div 
            className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40 md:hidden animate-in fade-in duration-300"
            onClick={() => setIsNavOpen(false)}
          ></div>
      )}
    </>
  );
};

export default AdminSidebar;
