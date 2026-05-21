
import React, { useState, useEffect, useRef } from 'react';
import { AdminSettings, AIModel } from '../../../types';
import { EnrichedModelData, ModelCapability } from '../../../types/models';
import { modelRegistryService } from '../../../services/modelRegistryService';
import { 
    Cpu, Search, RefreshCw, Zap, Box, 
    Image as ImageIcon, Mic, Video, Terminal, 
    BrainCircuit, ShieldCheck, Activity, Play, 
    Thermometer, CheckCircle2, AlertTriangle, Layers,
    Server, ChevronRight, X, Settings2, EyeOff, Save, Edit3, Sliders, Globe
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { settingsService } from '../../../services/settingsService';
import { AdminToggle, AdminSelect } from '../ui/AdminPrimitives';

interface ModelsTabProps {
  settings: AdminSettings;
  setSettings: React.Dispatch<React.SetStateAction<AdminSettings>>;
}

// --- ICONS & HELPERS ---
const CapabilityIcon = ({ cap, size=12 }: { cap: ModelCapability, size?: number }) => {
    switch(cap) {
        case 'image_generation': return <ImageIcon size={size} className="text-pink-400"/>;
        case 'audio_generation': return <Mic size={size} className="text-red-400"/>;
        case 'video_generation': return <Video size={size} className="text-orange-400"/>;
        case 'code_execution': return <Terminal size={size} className="text-emerald-400"/>;
        case 'reasoning': return <BrainCircuit size={size} className="text-purple-400"/>;
        case 'vision_analysis': return <EyeIcon size={size} className="text-blue-400"/>;
        default: return <Cpu size={size} className="text-zinc-500"/>;
    }
};

const EyeIcon = ({ size, className }: { size: number, className?: string }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
);

const ModelsTab: React.FC<ModelsTabProps> = ({ settings, setSettings }) => {
  const [models, setModels] = useState<EnrichedModelData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<EnrichedModelData | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCap, setFilterCap] = useState<ModelCapability | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'details' | 'config' | 'test'>('details');
  
  // Playground State
  const [testPrompt, setTestPrompt] = useState('');
  const [testOutput, setTestOutput] = useState<{ text: string, latency: number, tokens?: number } | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Configuration State (Local to editing)
  const [editForm, setEditForm] = useState<Partial<AIModel>>({});

  useEffect(() => {
      loadRegistry();
  }, [settings.models]); // Reload when settings change to reflect overrides

  const loadRegistry = async (force: boolean = false) => {
      setIsLoading(true);
      try {
          const data = await modelRegistryService.getModels(force);
          setModels(data);
          // Update selected model ref if it exists
          if (selectedModel) {
              const updated = data.find(m => m.id === selectedModel.id);
              if (updated) setSelectedModel(updated);
          } else if (data.length > 0) {
              setSelectedModel(data[0]);
          }
      } catch (e) {
          console.error("Registry Load Failed", e);
      } finally {
          setIsLoading(false);
      }
  };

  // Sync form when model changes
  useEffect(() => {
      if (selectedModel) {
          const existingOverride = settings.models.find(m => m.id === selectedModel.id);
          // Merge Gold Standard Defaults with Overrides
          const baseParams = selectedModel.defaultParams || {};
          const savedParams = existingOverride?.defaultParams || {};

          setEditForm({
              id: selectedModel.id,
              name: existingOverride?.name || selectedModel.displayName,
              provider: existingOverride?.provider || selectedModel.provider, // Allow override
              isHidden: existingOverride?.isHidden || false,
              defaultParams: {
                  ...baseParams,
                  ...savedParams
              }
          });
      }
  }, [selectedModel]);

  const handleSaveConfig = () => {
      if (!selectedModel) return;
      
      const newModels = [...settings.models];
      const index = newModels.findIndex(m => m.id === selectedModel.id);
      
      const modelEntry: AIModel = {
          id: selectedModel.id,
          apiModelId: selectedModel.apiModelId || selectedModel.id,
          provider: editForm.provider as any || selectedModel.provider, // Save Provider Override
          name: editForm.name || selectedModel.displayName,
          isHidden: editForm.isHidden,
          defaultParams: editForm.defaultParams
      };

      if (index >= 0) {
          newModels[index] = modelEntry;
      } else {
          newModels.push(modelEntry);
      }

      setSettings({ ...settings, models: newModels });
      alert(`Configuration for ${selectedModel.id} saved.`);
  };

  const handleTest = async () => {
      if (!selectedModel || !testPrompt.trim()) return;
      setIsTesting(true);
      setTestOutput(null);
      
      const start = Date.now();
      try {
          let apiKey = settings.globalApiKey;
          if (selectedModel.provider === 'vertex') apiKey = settings.vertexConfig.accessToken;
          // FALLBACK
          if (!apiKey || apiKey.length < 10) apiKey = settingsService.getCredentials().STUDIO_MAIN;
          
          // NO MOCKS: Explicit failure if no key
          if (!apiKey) throw new Error("No API Key configured for this provider. Cannot perform test.");

          if (selectedModel.provider === 'google' || selectedModel.provider === 'vertex') {
              const ai = new GoogleGenAI({ apiKey });
              const modelName = selectedModel.apiModelId || selectedModel.id;
              
              const resp = await ai.models.generateContent({
                  model: modelName,
                  contents: [{ role: 'user', parts: [{ text: testPrompt }] }],
                  config: { 
                      maxOutputTokens: 1024,
                      temperature: editForm.defaultParams?.temperature ?? 0.7 
                  }
              });
              
              setTestOutput({
                  text: resp.text || "No response text.",
                  latency: Date.now() - start,
                  tokens: resp.usageMetadata?.totalTokenCount
              });
          } else {
              throw new Error(`Test pipeline not implemented for provider: ${selectedModel.provider}`);
          }

      } catch (e: any) {
          setTestOutput({
              text: `ERROR: ${e.message}`,
              latency: Date.now() - start
          });
      } finally {
          setIsTesting(false);
      }
  };

  const filteredModels = models.filter(m => {
      const matchSearch = m.displayName.toLowerCase().includes(searchTerm.toLowerCase()) || m.id.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCap = filterCap === 'all' || m.capabilities.includes(filterCap);
      return matchSearch && matchCap;
  });

  return (
    <div className="flex flex-col h-full animate-in fade-in slide-in-from-right-4">
        {/* HEADER */}
        <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4 shrink-0">
            <div>
                <h3 className="text-lg font-black uppercase tracking-[0.2em] text-cyan-400 flex items-center gap-2">
                    <Server size={20}/> Model Registry
                </h3>
                <p className="text-[10px] text-zinc-500 font-mono mt-1">
                    {models.length} Neural Engines Available
                </p>
            </div>
            <div className="flex gap-2">
                <div className="relative">
                    <input 
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        placeholder="Search models..."
                        className="bg-black/40 border border-white/10 rounded-lg py-2 pl-9 pr-4 text-xs text-white focus:border-cyan-500 outline-none w-48"
                    />
                    <Search size={14} className="absolute left-3 top-2.5 text-zinc-500"/>
                </div>
                <button onClick={() => loadRegistry(true)} className={`p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-400 hover:text-white transition-all ${isLoading ? 'animate-spin' : ''}`}>
                    <RefreshCw size={14}/>
                </button>
            </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 h-full overflow-hidden">
            
            {/* LEFT: MODEL LIST */}
            <div className="w-full md:w-5/12 flex flex-col gap-4 min-h-0">
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {['all', 'reasoning', 'image_generation', 'code_execution', 'vision_analysis'].map((cap) => (
                        <button
                            key={cap}
                            onClick={() => setFilterCap(cap as any)}
                            className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase whitespace-nowrap transition-all border ${
                                filterCap === cap 
                                ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' 
                                : 'bg-black/20 border-white/5 text-zinc-500 hover:text-zinc-300'
                            }`}
                        >
                            {cap.replace('_', ' ')}
                        </button>
                    ))}
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-2">
                    {filteredModels.map(model => (
                        <div 
                            key={model.id}
                            onClick={() => setSelectedModel(model)}
                            className={`p-4 rounded-xl border cursor-pointer transition-all relative overflow-hidden group ${
                                selectedModel?.id === model.id 
                                ? 'bg-cyan-900/10 border-cyan-500/50 shadow-[0_0_20px_-5px_rgba(6,182,212,0.2)]' 
                                : 'bg-[#0c0c0e] border-white/5 hover:border-white/10 hover:bg-white/[0.02]'
                            }`}
                        >
                            {selectedModel?.id === model.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500"></div>}
                            
                            <div className="flex justify-between items-start mb-2">
                                <div className="flex items-center gap-3">
                                    <div 
                                        className="w-10 h-10 rounded-lg flex items-center justify-center text-xl font-bold border border-white/5 shadow-inner"
                                        style={{ backgroundColor: `${model.color}15`, color: model.color, borderColor: `${model.color}30` }}
                                    >
                                        {model.provider === 'google' ? 'G' : model.provider === 'vertex' ? 'V' : model.displayName.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="text-xs font-bold text-white flex items-center gap-2">
                                            {model.displayName}
                                            {model.isHidden && <EyeOff size={10} className="text-zinc-500"/>}
                                        </h4>
                                        <span className="text-[10px] font-mono text-zinc-600">{model.id}</span>
                                    </div>
                                </div>
                                <div className="flex gap-1">
                                    {model.capabilities.slice(0, 3).map(cap => (
                                        <div key={cap} className="p-1 bg-white/5 rounded border border-white/5" title={cap}>
                                            <CapabilityIcon cap={cap} size={10}/>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex items-center gap-4 text-[9px] font-mono text-zinc-500 mt-3 border-t border-white/5 pt-2">
                                <span className="flex items-center gap-1"><Layers size={10}/> {(model.contextWindow / 1000).toFixed(0)}k Ctx</span>
                                <span className="flex items-center gap-1"><Zap size={10}/> {model.rateLimit.rpm} RPM</span>
                                <span className={`ml-auto uppercase font-bold ${model.releaseStage === 'preview' ? 'text-yellow-500' : 'text-emerald-500'}`}>
                                    {model.releaseStage}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* RIGHT: DETAILS, CONFIG, PLAYGROUND */}
            <div className="flex-1 bg-[#0c0c0e] border border-white/10 rounded-xl overflow-hidden flex flex-col shadow-2xl relative">
                {selectedModel ? (
                    <>
                        {/* TAB BAR */}
                        <div className="flex border-b border-white/5 bg-white/[0.01]">
                            {[
                                { id: 'details', label: 'Overview', icon: Activity },
                                { id: 'config', label: 'Configure', icon: Settings2 },
                                { id: 'test', label: 'Live Uplink', icon: Terminal }
                            ].map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id as any)}
                                    className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                                        activeTab === tab.id 
                                        ? 'bg-white/5 text-white border-b-2 border-cyan-500' 
                                        : 'text-zinc-500 hover:text-zinc-300'
                                    }`}
                                >
                                    <tab.icon size={14}/> {tab.label}
                                </button>
                            ))}
                        </div>

                        {/* CONTENT AREA */}
                        <div className="flex-1 flex flex-col overflow-hidden">
                            
                            {/* 1. OVERVIEW TAB */}
                            {activeTab === 'details' && (
                                <div className="flex-1 overflow-y-auto p-0">
                                    <div className="h-48 relative shrink-0">
                                        <div className="absolute inset-0 opacity-20" style={{ background: `linear-gradient(to bottom right, ${selectedModel.color}, transparent)` }}></div>
                                        <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0e] via-transparent to-transparent"></div>
                                        
                                        <div className="absolute bottom-4 left-6 right-6">
                                            <div className="flex justify-between items-end">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-white/10 text-white border border-white/10 backdrop-blur-md">
                                                            {selectedModel.provider}
                                                        </span>
                                                        {selectedModel.thinkingConfigSupported && (
                                                            <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase bg-purple-500/20 text-purple-300 border border-purple-500/30 backdrop-blur-md flex items-center gap-1">
                                                                <BrainCircuit size={10}/> Thinking
                                                            </span>
                                                        )}
                                                    </div>
                                                    <h2 className="text-3xl font-black text-white tracking-tight mb-1">{selectedModel.displayName}</h2>
                                                    <p className="text-xs text-zinc-400 max-w-md leading-relaxed">{selectedModel.description}</p>
                                                </div>
                                                <div className="text-right hidden sm:block">
                                                    <div className="text-2xl font-mono font-bold text-white">{(selectedModel.contextWindow).toLocaleString()}</div>
                                                    <div className="text-[10px] text-zinc-500 uppercase tracking-widest">Token Window</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-4 gap-px bg-white/5 border-y border-white/5">
                                        <div className="p-4 bg-[#0c0c0e]">
                                            <span className="block text-[9px] font-bold text-zinc-500 uppercase mb-1">Max Output</span>
                                            <span className="block text-sm font-mono text-white">{selectedModel.maxOutputTokens.toLocaleString()}</span>
                                        </div>
                                        <div className="p-4 bg-[#0c0c0e]">
                                            <span className="block text-[9px] font-bold text-zinc-500 uppercase mb-1">RPM Limit</span>
                                            <span className="block text-sm font-mono text-white">{selectedModel.rateLimit.rpm}</span>
                                        </div>
                                        <div className="p-4 bg-[#0c0c0e]">
                                            <span className="block text-[9px] font-bold text-zinc-500 uppercase mb-1">Input Cost</span>
                                            <span className="block text-sm font-mono text-white">${selectedModel.pricing?.inputPer1k || 0} / 1k</span>
                                        </div>
                                        <div className="p-4 bg-[#0c0c0e]">
                                            <span className="block text-[9px] font-bold text-zinc-500 uppercase mb-1">Release</span>
                                            <span className="block text-sm font-mono text-white capitalize">{selectedModel.releaseStage}</span>
                                        </div>
                                    </div>
                                    
                                    <div className="p-6">
                                        <h4 className="text-[10px] font-bold uppercase text-zinc-500 mb-3">Core Capabilities</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedModel.capabilities.map(cap => (
                                                <span key={cap} className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[10px] font-medium text-zinc-300 flex items-center gap-2">
                                                    <CapabilityIcon cap={cap}/> {cap.replace('_', ' ')}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* 2. CONFIG TAB */}
                            {activeTab === 'config' && (
                                <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar animate-in fade-in slide-in-from-bottom-2">
                                    
                                    {/* Identity Config */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest pl-1 border-l-2 border-cyan-500 pl-2">Override Identity</h4>
                                        <div className="bg-black/20 p-4 rounded-xl border border-white/5 space-y-4">
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-bold text-zinc-400">Display Alias</label>
                                                <div className="flex gap-2">
                                                    <input 
                                                        value={editForm.name || ''} 
                                                        onChange={e => setEditForm({...editForm, name: e.target.value})}
                                                        placeholder={selectedModel.displayName}
                                                        className="flex-1 bg-black border border-white/10 rounded-lg p-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                                                    />
                                                    <button onClick={() => setEditForm({...editForm, name: selectedModel.displayName})} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-zinc-500 hover:text-white transition-colors"><RefreshCw size={14}/></button>
                                                </div>
                                            </div>
                                            
                                            {/* PROVIDER OVERRIDE (NEW) */}
                                            <div className="space-y-1">
                                                <label className="text-[10px] font-bold text-zinc-400 flex items-center gap-2"><Globe size={12}/> API Provider Route</label>
                                                <AdminSelect 
                                                    options={[
                                                        { label: 'Google AI Studio (Default)', value: 'google' },
                                                        { label: 'Vertex AI (Enterprise)', value: 'vertex' },
                                                        { label: 'OpenAI (External)', value: 'openai' },
                                                        { label: 'Anthropic (External)', value: 'anthropic' }
                                                    ]}
                                                    value={editForm.provider}
                                                    onChange={e => setEditForm({...editForm, provider: e.target.value as any})}
                                                />
                                                <p className="text-[9px] text-zinc-600">Force this model to route through a specific API gateway.</p>
                                            </div>

                                            <AdminToggle 
                                                label="Hide Model" 
                                                description="Remove this model from the public selection menu." 
                                                checked={!!editForm.isHidden} 
                                                onChange={v => setEditForm({...editForm, isHidden: v})} 
                                                icon={EyeOff}
                                            />
                                        </div>
                                    </div>

                                    {/* Param Overrides */}
                                    <div className="space-y-4">
                                        <h4 className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest pl-1 border-l-2 border-purple-500 pl-2">Parameter Defaults</h4>
                                        <div className="bg-black/20 p-4 rounded-xl border border-white/5 space-y-5">
                                            
                                            {/* Temperature */}
                                            <div>
                                                <div className="flex justify-between mb-2">
                                                    <label className="text-[10px] font-bold text-zinc-400 flex items-center gap-2"><Sliders size={12}/> Default Temperature</label>
                                                    <span className="text-[10px] font-mono text-white bg-white/10 px-1.5 rounded">{editForm.defaultParams?.temperature ?? 0.7}</span>
                                                </div>
                                                <input 
                                                    type="range" min="0" max="2" step="0.1" 
                                                    value={editForm.defaultParams?.temperature ?? 0.7} 
                                                    onChange={e => setEditForm({...editForm, defaultParams: { ...editForm.defaultParams, temperature: parseFloat(e.target.value) }})}
                                                    className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-cyan-500"
                                                />
                                            </div>

                                            {/* Top P */}
                                            <div>
                                                <div className="flex justify-between mb-2">
                                                    <label className="text-[10px] font-bold text-zinc-400">Default Top P</label>
                                                    <span className="text-[10px] font-mono text-white bg-white/10 px-1.5 rounded">{editForm.defaultParams?.topP ?? 0.95}</span>
                                                </div>
                                                <input 
                                                    type="range" min="0" max="1" step="0.01" 
                                                    value={editForm.defaultParams?.topP ?? 0.95} 
                                                    onChange={e => setEditForm({...editForm, defaultParams: { ...editForm.defaultParams, topP: parseFloat(e.target.value) }})}
                                                    className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-blue-500"
                                                />
                                            </div>

                                            {/* Top K */}
                                            <div>
                                                <div className="flex justify-between mb-2">
                                                    <label className="text-[10px] font-bold text-zinc-400">Default Top K</label>
                                                    <span className="text-[10px] font-mono text-white bg-white/10 px-1.5 rounded">{editForm.defaultParams?.topK ?? 40}</span>
                                                </div>
                                                <input 
                                                    type="range" min="1" max="100" step="1" 
                                                    value={editForm.defaultParams?.topK ?? 40} 
                                                    onChange={e => setEditForm({...editForm, defaultParams: { ...editForm.defaultParams, topK: parseInt(e.target.value) }})}
                                                    className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-blue-500"
                                                />
                                            </div>

                                            {/* Max Output Tokens */}
                                            <div>
                                                <div className="flex justify-between mb-2">
                                                    <label className="text-[10px] font-bold text-zinc-400">Max Output Tokens</label>
                                                    <span className="text-[10px] font-mono text-white bg-white/10 px-1.5 rounded">{editForm.defaultParams?.maxOutputTokens ?? 8192}</span>
                                                </div>
                                                <input 
                                                    type="range" min="1024" max="65536" step="1024" 
                                                    value={editForm.defaultParams?.maxOutputTokens ?? 8192} 
                                                    onChange={e => setEditForm({...editForm, defaultParams: { ...editForm.defaultParams, maxOutputTokens: parseInt(e.target.value) }})}
                                                    className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-emerald-500"
                                                />
                                            </div>

                                            {/* Thinking Budget */}
                                            {selectedModel.thinkingConfigSupported && (
                                                <div className="pt-2 border-t border-white/5 mt-2">
                                                    <div className="flex justify-between mb-2">
                                                        <label className="text-[10px] font-bold text-zinc-400 flex items-center gap-2"><BrainCircuit size={12}/> Thinking Budget</label>
                                                        <span className="text-[10px] font-mono text-white bg-white/10 px-1.5 rounded">{editForm.defaultParams?.thinkingBudget ?? 0}</span>
                                                    </div>
                                                    <input 
                                                        type="range" min="0" max="32768" step="1024" 
                                                        value={editForm.defaultParams?.thinkingBudget ?? 0} 
                                                        onChange={e => setEditForm({...editForm, defaultParams: { ...editForm.defaultParams, thinkingBudget: parseInt(e.target.value) }})}
                                                        className="w-full h-1.5 bg-zinc-800 rounded-full appearance-none cursor-pointer accent-purple-500"
                                                    />
                                                    <p className="text-[9px] text-zinc-600 mt-1">Set to 0 to disable thinking by default.</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Action Bar */}
                                    <div className="pt-4 flex justify-end">
                                        <button onClick={handleSaveConfig} className="px-6 py-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg text-xs font-bold uppercase flex items-center gap-2 shadow-lg transition-all active:scale-95">
                                            <Save size={14}/> Save Changes
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* 3. TEST TAB */}
                            {activeTab === 'test' && (
                                <div className="flex-1 flex flex-col bg-[#050505] relative animate-in fade-in">
                                    <div className="flex-1 overflow-y-auto p-4 custom-scrollbar font-mono text-xs space-y-4" ref={scrollRef}>
                                        {testOutput ? (
                                            <>
                                                <div className="flex gap-3">
                                                    <span className="text-zinc-500 select-none">Input &gt;</span>
                                                    <span className="text-white">{testPrompt}</span>
                                                </div>
                                                <div className="flex gap-3">
                                                    <span className="text-cyan-500 select-none">Output &gt;</span>
                                                    <span className="text-cyan-100 whitespace-pre-wrap leading-relaxed animate-in fade-in">
                                                        {testOutput.text}
                                                    </span>
                                                </div>
                                                <div className="mt-4 pt-2 border-t border-white/10 text-[9px] text-zinc-500 flex gap-4">
                                                    <span>LATENCY: {testOutput.latency}ms</span>
                                                    <span>TOKENS: {testOutput.tokens || 'N/A'}</span>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="h-full flex flex-col items-center justify-center text-zinc-700 gap-2 opacity-50">
                                                <Terminal size={32} strokeWidth={1}/>
                                                <span className="text-[10px] uppercase tracking-widest">Uplink Ready</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4 border-t border-white/10 bg-[#0c0c0e]">
                                        <div className="relative">
                                            <input 
                                                value={testPrompt}
                                                onChange={e => setTestPrompt(e.target.value)}
                                                onKeyDown={e => e.key === 'Enter' && handleTest()}
                                                placeholder={`Send command to ${selectedModel.id}...`}
                                                className="w-full bg-black border border-white/10 rounded-xl py-3 pl-4 pr-12 text-xs text-white focus:border-cyan-500 outline-none font-mono"
                                                disabled={isTesting}
                                            />
                                            <button 
                                                onClick={handleTest}
                                                disabled={isTesting || !testPrompt.trim()}
                                                className="absolute right-2 top-2 p-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                            >
                                                {isTesting ? <Zap size={14} className="animate-spin"/> : <Play size={14} fill="currentColor"/>}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex flex-col items-center justify-center h-full text-zinc-600 gap-4 opacity-50">
                        <Box size={48} strokeWidth={1}/>
                        <span className="text-xs font-bold uppercase tracking-widest">Select a Neural Engine</span>
                    </div>
                )}
            </div>
        </div>
    </div>
  );
};

export default ModelsTab;
