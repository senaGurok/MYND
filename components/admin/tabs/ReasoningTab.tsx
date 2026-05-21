
import React, { useState } from 'react';
import { AdminSettings } from '../../../types';
import { BrainCircuit, Globe, Zap, Save, RotateCcw, PenTool, Sliders, MessageSquare, Terminal, Wand2 } from 'lucide-react';
import { AdminLayout, AdminSection, AdminCard, AdminToggle } from '../ui/AdminPrimitives';
import { settingsService } from '../../../services/settingsService';

interface ReasoningTabProps {
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
}

const ReasoningTab: React.FC<ReasoningTabProps> = ({ settings, setSettings }) => {
  const [activeSubTab, setActiveSubTab] = useState<'nexus' | 'cortex' | 'utility'>('nexus');
  const [editingPrompt, setEditingPrompt] = useState<string | null>(null);

  const saveSettings = () => {
      settingsService.saveSettings(settings);
      alert("Cognitive Architecture Updated.");
  };

  const resetToDefaults = () => {
      if (confirm("Reset all cognitive parameters to factory defaults?")) {
          const defaults = settingsService.resetDefaults();
          setSettings(defaults);
      }
  };

  // --- HELPERS ---
  const updateResearch = (key: string, value: any) => {
      setSettings(prev => ({ ...prev, reasoningOverrides: { ...prev.reasoningOverrides, research: { ...prev.reasoningOverrides.research, [key]: value } } }));
  };
  
  const updateResearchPrompt = (key: string, value: string) => {
      setSettings(prev => ({ 
          ...prev, 
          reasoningOverrides: { 
              ...prev.reasoningOverrides, 
              research: { 
                  ...prev.reasoningOverrides.research, 
                  prompts: { ...prev.reasoningOverrides.research.prompts, [key]: value } 
              } 
          } 
      }));
  };

  const updateThinkingPrompt = (key: string, value: string) => {
      setSettings(prev => ({ 
          ...prev, 
          reasoningOverrides: { 
              ...prev.reasoningOverrides, 
              thinking: { 
                  ...prev.reasoningOverrides.thinking, 
                  prompts: { ...prev.reasoningOverrides.thinking.prompts, [key]: value } 
              } 
          } 
      }));
  };

  const updateResearchParam = (key: string, value: number) => {
      setSettings(prev => ({ 
          ...prev, 
          reasoningOverrides: { 
              ...prev.reasoningOverrides, 
              research: { 
                  ...prev.reasoningOverrides.research, 
                  params: { ...prev.reasoningOverrides.research.params, [key]: value } 
              } 
          } 
      }));
  };

  const updateThinking = (key: string, value: any) => {
      setSettings(prev => ({ ...prev, reasoningOverrides: { ...prev.reasoningOverrides, thinking: { ...prev.reasoningOverrides.thinking, [key]: value } } }));
  };

  const updateThinkingParam = (key: string, value: number) => {
      setSettings(prev => ({ 
          ...prev, 
          reasoningOverrides: { 
              ...prev.reasoningOverrides, 
              thinking: { 
                  ...prev.reasoningOverrides.thinking, 
                  params: { ...prev.reasoningOverrides.thinking.params, [key]: value } 
              } 
          } 
      }));
  };

  const renderSlider = (label: string, value: number, onChange: (v: number) => void, min: number, max: number, step: number, unit: string, color: string = "accent-indigo-500") => (
      <div className="bg-[#050505] p-4 rounded-xl border border-white/5 space-y-3 group hover:border-white/10 transition-colors">
          <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold uppercase text-zinc-400 group-hover:text-zinc-300">{label}</span>
              <span className="text-xs font-mono text-white bg-white/10 px-2 py-0.5 rounded border border-white/5">{value} {unit}</span>
          </div>
          <input type="range" min={min} max={max} step={step} value={value || min} onChange={e => onChange(parseFloat(e.target.value))} className={`w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer ${color}`}/>
      </div>
  );

  const renderPromptEditor = (label: string, value: string, onChange: (v: string) => void) => (
      <div className="space-y-2">
          <div className="flex justify-between items-center">
              <label className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-2"><PenTool size={12}/> {label}</label>
          </div>
          <textarea 
              value={value} 
              onChange={e => onChange(e.target.value)} 
              className="w-full h-32 bg-[#050505] border border-white/10 rounded-xl p-3 text-[11px] font-mono text-zinc-300 focus:border-indigo-500 outline-none leading-relaxed resize-y"
              spellCheck={false}
          />
      </div>
  );

  return (
    <AdminLayout 
        title="Cognitive Architecture" 
        subtitle="Prompt Engineering & Model Tuning" 
        icon={BrainCircuit}
        actions={
            <div className="flex gap-2">
                <button onClick={resetToDefaults} className="p-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-zinc-400 hover:text-white transition-colors" title="Reset"><RotateCcw size={16}/></button>
                <button onClick={saveSettings} className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold uppercase flex items-center gap-2 shadow-lg"><Save size={14}/> Save</button>
            </div>
        }
    >
        <div className="flex p-1 bg-black/40 rounded-xl border border-white/10 mb-6 w-full max-w-lg">
            <button onClick={() => setActiveSubTab('nexus')} className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-lg flex items-center justify-center gap-2 transition-all ${activeSubTab === 'nexus' ? 'bg-blue-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}><Globe size={14}/> Research Hub</button>
            <button onClick={() => setActiveSubTab('cortex')} className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-lg flex items-center justify-center gap-2 transition-all ${activeSubTab === 'cortex' ? 'bg-purple-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}><Zap size={14}/> Thinking Engine</button>
            <button onClick={() => setActiveSubTab('utility')} className={`flex-1 py-2 text-[10px] font-bold uppercase rounded-lg flex items-center justify-center gap-2 transition-all ${activeSubTab === 'utility' ? 'bg-emerald-600 text-white shadow-lg' : 'text-zinc-500 hover:text-zinc-300'}`}><Wand2 size={14}/> Utilities</button>
        </div>

        {/* --- NEXUS CONFIG --- */}
        {activeSubTab === 'nexus' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <AdminSection title="Core Parameters" noCard>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {renderSlider("Recursive Depth", settings.reasoningOverrides.research.depth, v => updateResearch('depth', v), 1, 5, 1, "Layers", "accent-blue-500")}
                        {renderSlider("Breadth", settings.reasoningOverrides.research.breadth, v => updateResearch('breadth', v), 1, 8, 1, "Vectors", "accent-blue-500")}
                        {renderSlider("Planning Temp", settings.reasoningOverrides.research.params.planningTemp, v => updateResearchParam('planningTemp', v), 0, 1, 0.1, "Temp", "accent-yellow-500")}
                        {renderSlider("Synthesis Temp", settings.reasoningOverrides.research.params.synthesisTemp, v => updateResearchParam('synthesisTemp', v), 0, 1, 0.1, "Temp", "accent-yellow-500")}
                    </div>
                </AdminSection>

                <AdminSection title="Prompt Engineering">
                    <AdminCard className="space-y-6">
                        {renderPromptEditor("System Identity (The Researcher)", settings.reasoningOverrides.research.prompts.systemIdentity, v => updateResearchPrompt('systemIdentity', v))}
                        {renderPromptEditor("Step 1: Strategic Planning Instruction", settings.reasoningOverrides.research.prompts.planningStep, v => updateResearchPrompt('planningStep', v))}
                        {renderPromptEditor("Step 3: Final Synthesis Instruction", settings.reasoningOverrides.research.prompts.synthesisStep, v => updateResearchPrompt('synthesisStep', v))}
                    </AdminCard>
                </AdminSection>
            </div>
        )}

        {/* --- CORTEX CONFIG --- */}
        {activeSubTab === 'cortex' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <AdminSection title="Thinking Parameters" noCard>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {renderSlider("Thinking Budget", settings.reasoningOverrides.thinking.budget, v => updateThinking('budget', v), 1024, 64000, 1024, "Tokens", "accent-purple-500")}
                        {renderSlider("Critique Loops", settings.reasoningOverrides.thinking.maxCritiqueRounds, v => updateThinking('maxCritiqueRounds', v), 0, 5, 1, "Rounds", "accent-purple-500")}
                        <div className="col-span-1 md:col-span-2">
                             <AdminToggle label="Code Execution Sandbox" description="Allow model to simulate running code for verification." checked={settings.reasoningOverrides.thinking.allowCodeExecution} onChange={v => updateThinking('allowCodeExecution', v)} icon={Terminal}/>
                        </div>
                    </div>
                </AdminSection>

                <AdminSection title="Phase Prompt Engineering">
                    <AdminCard className="space-y-6">
                        {renderPromptEditor("System Identity (The Thinker)", settings.reasoningOverrides.thinking.prompts.systemIdentity, v => updateThinkingPrompt('systemIdentity', v))}
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Phase 1: Planning</span>
                                    <span className="text-[9px] text-zinc-600">Temp: {settings.reasoningOverrides.thinking.params.planTemp}</span>
                                </div>
                                <textarea value={settings.reasoningOverrides.thinking.prompts.phase1_Plan} onChange={e => updateThinkingPrompt('phase1_Plan', e.target.value)} className="w-full h-24 bg-black border border-white/10 rounded-lg p-2 text-[10px] text-zinc-300"/>
                                <input type="range" min="0" max="1" step="0.1" value={settings.reasoningOverrides.thinking.params.planTemp} onChange={e => updateThinkingParam('planTemp', parseFloat(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full mt-2"/>
                            </div>

                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Phase 2: Drafting</span>
                                    <span className="text-[9px] text-zinc-600">Temp: {settings.reasoningOverrides.thinking.params.draftTemp}</span>
                                </div>
                                <textarea value={settings.reasoningOverrides.thinking.prompts.phase2_Draft} onChange={e => updateThinkingPrompt('phase2_Draft', e.target.value)} className="w-full h-24 bg-black border border-white/10 rounded-lg p-2 text-[10px] text-zinc-300"/>
                                <input type="range" min="0" max="1" step="0.1" value={settings.reasoningOverrides.thinking.params.draftTemp} onChange={e => updateThinkingParam('draftTemp', parseFloat(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full mt-2"/>
                            </div>

                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Phase 3: Critique (Strict)</span>
                                    <span className="text-[9px] text-zinc-600">Temp: {settings.reasoningOverrides.thinking.params.critiqueTemp}</span>
                                </div>
                                <textarea value={settings.reasoningOverrides.thinking.prompts.phase3_Critique} onChange={e => updateThinkingPrompt('phase3_Critique', e.target.value)} className="w-full h-24 bg-black border border-white/10 rounded-lg p-2 text-[10px] text-zinc-300"/>
                                <input type="range" min="0" max="1" step="0.1" value={settings.reasoningOverrides.thinking.params.critiqueTemp} onChange={e => updateThinkingParam('critiqueTemp', parseFloat(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full mt-2"/>
                            </div>

                            <div>
                                <div className="flex justify-between mb-2">
                                    <span className="text-[10px] font-bold text-zinc-500 uppercase">Phase 4: Synthesis</span>
                                    <span className="text-[9px] text-zinc-600">Temp: {settings.reasoningOverrides.thinking.params.synthesisTemp}</span>
                                </div>
                                <textarea value={settings.reasoningOverrides.thinking.prompts.phase4_Synthesis} onChange={e => updateThinkingPrompt('phase4_Synthesis', e.target.value)} className="w-full h-24 bg-black border border-white/10 rounded-lg p-2 text-[10px] text-zinc-300"/>
                                <input type="range" min="0" max="1" step="0.1" value={settings.reasoningOverrides.thinking.params.synthesisTemp} onChange={e => updateThinkingParam('synthesisTemp', parseFloat(e.target.value))} className="w-full h-1 bg-zinc-800 rounded-full mt-2"/>
                            </div>
                        </div>
                    </AdminCard>
                </AdminSection>
            </div>
        )}

        {/* --- UTILITY CONFIG (NEW) --- */}
        {activeSubTab === 'utility' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
                <AdminSection title="System Utilities">
                    <AdminCard className="space-y-6">
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-[10px] font-bold uppercase text-emerald-400 flex items-center gap-2"><Wand2 size={14}/> Prompt Enhancer Instruction</label>
                                <span className="text-[8px] bg-emerald-900/30 text-emerald-300 px-2 py-1 rounded border border-emerald-500/20">Magic Wand Config</span>
                            </div>
                            <p className="text-[9px] text-zinc-500 mb-2">This instruction governs how the "Magic Wand" optimizes user prompts. Use this to inject specific personas like "Game Maker" or "Expert Engineer".</p>
                            <textarea 
                                value={settings.promptEnhancerSystemPrompt} 
                                onChange={e => setSettings({...settings, promptEnhancerSystemPrompt: e.target.value})} 
                                className="w-full h-64 bg-[#050505] border border-white/10 rounded-xl p-4 text-[11px] font-mono text-emerald-200 focus:border-emerald-500 outline-none leading-relaxed resize-y custom-scrollbar"
                                spellCheck={false}
                            />
                        </div>
                    </AdminCard>
                </AdminSection>
            </div>
        )}
    </AdminLayout>
  );
};

export default ReasoningTab;
