import React from 'react';
import { AdminSettings } from '../../../types';
import { Palette, Monitor, Keyboard, Type, Layout, Wand2, ToggleLeft, ToggleRight, Sparkles, BrainCircuit, Terminal } from 'lucide-react';

interface UITabProps {
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
}

const UITab: React.FC<UITabProps> = ({ settings, setSettings }) => {
  
  const toggleUI = (key: keyof typeof settings.uiOverrides) => {
      setSettings({
          ...settings,
          uiOverrides: {
              ...settings.uiOverrides,
              [key]: !settings.uiOverrides[key]
          }
      });
  };

  const updateUI = (key: keyof typeof settings.uiOverrides, value: any) => {
      setSettings({
          ...settings,
          uiOverrides: {
              ...settings.uiOverrides,
              [key]: value
          }
      });
  };

  const renderToggle = (label: string, desc: string, key: keyof typeof settings.uiOverrides, icon: React.FC<any>) => (
      <div className="flex items-center justify-between p-4 bg-[#0c0c0e] border border-white/5 rounded-xl hover:border-white/10 transition-colors group">
          <div className="flex items-center gap-4">
              <div className={`p-2 rounded-lg bg-white/5 text-zinc-500 group-hover:text-white transition-colors`}>
                  {React.createElement(icon, { size: 18 })}
              </div>
              <div className="flex flex-col">
                  <span className="text-xs font-bold text-zinc-300 uppercase tracking-wide group-hover:text-white">{label}</span>
                  <span className="text-[10px] text-zinc-600">{desc}</span>
              </div>
          </div>
          <button onClick={() => toggleUI(key)} className={`transition-all duration-300 ${settings.uiOverrides[key] ? 'text-emerald-400 scale-110' : 'text-zinc-700 hover:text-zinc-500'}`}>
              {settings.uiOverrides[key] ? <ToggleRight size={32} className="fill-emerald-400/20"/> : <ToggleLeft size={32}/>}
          </button>
      </div>
  );

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
       <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
          <div>
              <h3 className="text-lg font-black uppercase tracking-[0.2em] text-purple-400 flex items-center gap-2"><Palette size={20}/> Interface Control</h3>
              <p className="text-[10px] text-zinc-500 font-mono mt-1">Global overrides for visual components.</p>
          </div>
       </div>

       <div className="flex-1 overflow-y-auto custom-scrollbar space-y-8 pr-2">
           
           {/* BRANDING SECTION */}
           <div className="space-y-4">
               <h4 className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest pl-1 border-l-2 border-purple-500 pl-2">Branding & Identity</h4>
               <div className="bg-[#0c0c0e] border border-white/5 rounded-xl p-6">
                   <label className="text-[10px] font-bold uppercase text-zinc-400 mb-2 block">Custom Logo Text</label>
                   <div className="flex gap-4">
                       <input 
                          value={settings.uiOverrides.customLogoText || ''} 
                          onChange={(e) => updateUI('customLogoText', e.target.value)}
                          placeholder="e.g. Stan's GEM"
                          className="flex-1 bg-black border border-white/10 rounded-lg p-3 text-xs text-white font-['Orbitron'] tracking-widest focus:border-purple-500 outline-none transition-colors"
                       />
                       <div className="px-4 py-2 bg-white/5 rounded-lg border border-white/5 flex items-center justify-center">
                           <span className="font-['Orbitron'] font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-500 uppercase text-xs">
                               {settings.uiOverrides.customLogoText || "PREVIEW"}
                           </span>
                       </div>
                   </div>
               </div>
           </div>

           {/* BEHAVIOR SECTION */}
           <div className="space-y-4">
               <h4 className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest pl-1 border-l-2 border-blue-500 pl-2">Behavioral Overrides</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {renderToggle('Retro Typing', 'Enable typewriter effect by default', 'enableRetroTypingDefault', Keyboard)}
                   {renderToggle('Split View', 'Allow dual-pane interface', 'showSplitViewToggle', Layout)}
                   {renderToggle('Magic Wand', 'Show prompt optimizer button', 'showMagicWand', Wand2)}
               </div>
           </div>

           {/* VISUALS SECTION */}
           <div className="space-y-4">
               <h4 className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest pl-1 border-l-2 border-cyan-500 pl-2">Visual Components</h4>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {renderToggle('Neural Monitor', 'Show top-screen brainwave visualizer', 'showNeuralMonitor', BrainCircuit)}
                   {renderToggle('Token Counter', 'Display real-time usage metrics', 'showTokenBar', Terminal)}
               </div>
           </div>
       </div>
    </div>
  );
};

export default UITab;