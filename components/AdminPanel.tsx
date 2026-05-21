
import React, { useState } from 'react';
import { settingsService } from '../services/settingsService';
import { getTranslation } from '../services/translationService';
import { AdminSettings, Language } from '../types';
import { X, Menu } from 'lucide-react';

// Modules
import AdminSidebar from './admin/AdminSidebar';
import DashboardTab from './admin/tabs/DashboardTab';
import TiersTab from './admin/tabs/TiersTab';
import UsersTab from './admin/tabs/UsersTab';
import SystemTab from './admin/tabs/SystemTab';
import PersonasTab from './admin/tabs/PersonasTab';
import ModelsTab from './admin/tabs/ModelsTab';
import ContentTab from './admin/tabs/ContentTab';
import UITab from './admin/tabs/UITab';
import ReasoningTab from './admin/tabs/ReasoningTab'; // NEW IMPORT

interface AdminPanelProps {
  onClose: () => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ onClose }) => {
  // Default to Dashboard
  const [activeTab, setActiveTab] = useState<'status' | 'users' | 'tiers' | 'personas' | 'models' | 'keys' | 'content' | 'ui' | 'system' | 'reasoning'>('status');
  const [settings, setSettings] = useState<AdminSettings>(settingsService.getSettings());
  const [msg, setMsg] = useState('');
  const [isNavOpen, setIsNavOpen] = useState(false);
  
  const lang: Language = settings.uiOverrides.language || 'en';

  const saveAll = () => {
    settingsService.saveSettings(settings);
    setMsg(getTranslation('admin.save', lang) + ' OK');
    setTimeout(() => setMsg(''), 2000);
  };
  
  // Render Active Tab Content
  const renderContent = () => {
      switch(activeTab) {
          case 'status': return <DashboardTab />; 
          case 'tiers': return <TiersTab settings={settings} setSettings={setSettings}/>;
          case 'users': return <UsersTab settings={settings} />;
          case 'system': return <SystemTab settings={settings} setSettings={setSettings} />;
          case 'keys': return <SystemTab settings={settings} setSettings={setSettings} />;
          case 'personas': return <PersonasTab settings={settings} setSettings={setSettings} />;
          case 'models': return <ModelsTab settings={settings} setSettings={setSettings} />;
          case 'content': return <ContentTab />;
          case 'ui': return <UITab settings={settings} setSettings={setSettings} />;
          case 'reasoning': return <ReasoningTab settings={settings} setSettings={setSettings} />; // NEW ROUTE
          default: return <DashboardTab />;
      }
  };

  return (
    <div className="fixed inset-0 z-[120] flex font-sans animate-in fade-in zoom-in-95 duration-300">
        
        {/* Background Backdrop */}
        <div className="absolute inset-0 bg-black/90 backdrop-blur-xl"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black pointer-events-none"></div>

        {/* MAIN LAYOUT */}
        <div className="relative w-full h-full flex overflow-hidden">
            
            <AdminSidebar 
                activeTab={activeTab} 
                setActiveTab={setActiveTab} 
                isNavOpen={isNavOpen} 
                setIsNavOpen={setIsNavOpen} 
                onSave={saveAll}
                language={lang}
            />

            <div className="flex-1 flex flex-col h-full relative bg-[#020202] md:rounded-l-[32px] border-l border-white/5 shadow-2xl overflow-hidden">
                
                {/* Mobile Header */}
                <div className="md:hidden h-16 flex items-center justify-between px-4 border-b border-white/5 bg-[#050505]">
                    <button onClick={() => setIsNavOpen(true)} className="p-2 text-zinc-400 hover:text-white"><Menu size={20}/></button>
                    <span className="text-xs font-bold uppercase tracking-widest text-zinc-500">ADMIN CONSOLE</span>
                    <button onClick={onClose} className="p-2 text-zinc-400 hover:text-white"><X size={20}/></button>
                </div>

                {/* Desktop Close Button (Floating) */}
                <button 
                    onClick={onClose} 
                    className="absolute top-6 right-8 z-50 p-2 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white transition-all hidden md:flex border border-white/5 hover:rotate-90 duration-300"
                    title="Close Admin"
                >
                    <X size={20} />
                </button>

                {/* Content Container */}
                <div className="flex-1 overflow-hidden relative">
                    {/* Toast Notification */}
                    {msg && (
                        <div className="absolute top-6 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-emerald-500 text-white font-bold rounded-full shadow-[0_0_30px_rgba(16,185,129,0.4)] animate-in slide-in-from-top-4 fade-in text-xs uppercase tracking-widest flex items-center gap-2">
                            <span className="w-2 h-2 bg-white rounded-full animate-pulse"></span>
                            {msg}
                        </div>
                    )}

                    <div className="h-full overflow-y-auto p-4 md:p-10 pb-32 md:pb-10 custom-scrollbar">
                        <div className="max-w-7xl mx-auto">
                            {renderContent()}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
  );
};

export default AdminPanel;
