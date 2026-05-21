
import React, { useState, useEffect } from 'react';
import { Plus, Image, AudioLines, MicOff, ArrowUp, Square, Zap, Globe, BrainCircuit, Activity, Crown, Wand2, Paperclip } from 'lucide-react';
import { AppConfig } from '../../types';
import { audioService } from '../../services/audioService';
import ImageControlPanel from '../ImageControlPanel';
import EnhancerModal from '../prompt/EnhancerModal'; 
import { useTheme } from '../../contexts/ThemeContext';

interface InputAreaProps {
  logic: any; 
  speech: any; 
  scroll: any; 
  config: AppConfig;
  isIdle: boolean;
}

export const InputArea: React.FC<InputAreaProps> = ({ logic, speech, scroll, config, isIdle }) => {
  const { themeClasses, language } = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  const [isCompact, setIsCompact] = useState(false);
  
  const isTr = language === 'tr';
  const hasContent = logic.inputValue.length > 0 || logic.attachments.length > 0;

  // --- SCROLL LISTENER ---
  useEffect(() => {
      const scrollEl = scroll.scrollRef.current;
      if (!scrollEl) return;
      const handleScroll = () => {
          if (!scrollEl) return;
          const { scrollTop, scrollHeight, clientHeight } = scrollEl;
          const distFromBottom = scrollHeight - scrollTop - clientHeight;
          if (distFromBottom > 150 && !isFocused && !hasContent) setIsCompact(true);
          else setIsCompact(false);
      };
      scrollEl.addEventListener('scroll', handleScroll);
      return () => scrollEl.removeEventListener('scroll', handleScroll);
  }, [scroll.scrollRef, isFocused, hasContent]);

  useEffect(() => { if (isFocused || hasContent) setIsCompact(false); }, [isFocused, hasContent]);

  const getPlaceholder = () => {
      if (logic.isImageMode) return isTr ? "Görsel komutu girin..." : "Enter visual prompt...";
      if (config.godMode) return isTr ? "GOD MODE: Emir bekleniyor..." : "GOD MODE: Awaiting command...";
      return isTr ? "Bir şeyler yaz..." : "Type something...";
  };

  // --- STYLE CLASSES ---
  const wrapperClass = `
    relative z-20 flex items-end gap-2 w-full transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] mx-auto
    ${themeClasses.inputWrapper}
    ${isIdle ? 'py-4 px-6 md:px-8 max-w-3xl' : (isCompact ? 'py-2 px-4 max-w-xl translate-y-4 opacity-90 hover:opacity-100 hover:translate-y-0' : 'py-3 px-6 max-w-2xl')}
    ${config.godMode && !logic.isImageMode ? 'shadow-[0_0_30px_-5px_rgba(220,38,38,0.3)] border-red-500/30' : ''}
  `;

  const actionBtnBase = `
    flex items-center justify-center transition-all duration-200 active:scale-90
    ${themeClasses.inputButton}
  `;

  // Magic Wand Visibility Logic
  const canEnhance = logic.inputValue.length > 5 && !logic.isStreaming && !logic.isImageMode;

  return (
    // PHANTOM CONTAINER
    <div 
        className={`fixed left-0 right-0 z-50 flex justify-center px-4 md:px-0 transition-all duration-[800ms] ease-[cubic-bezier(0.19,1,0.22,1)] pointer-events-none`}
        style={isIdle ? { top: 'auto', bottom: '33%', transform: 'translateY(0)' } : { bottom: 0, paddingBottom: isCompact ? '1.5rem' : '2rem' }}
    >
        
        {/* INTERACTIVE CAPSULE WRAPPER */}
        <div className="w-full flex justify-center pointer-events-auto relative">
            
            {/* SATELLITE 1: TOP DECK */}
            {!logic.isImageMode && !isCompact && (
                <div className={`absolute -top-12 left-0 right-0 flex justify-center items-end pointer-events-none transition-all duration-500 ${isIdle ? 'opacity-100 translate-y-0' : 'opacity-100'}`}>
                    <div className="flex items-center gap-2 animate-in fade-in zoom-in duration-500 pointer-events-auto">
                        {[
                            { id: 'speed', icon: Zap, label: isTr ? 'Hız' : 'Speed', color: 'text-amber-400' },
                            { id: 'balanced', icon: Activity, label: isTr ? 'Dengeli' : 'Balanced', color: 'text-blue-400' },
                            { id: 'ultimate', icon: Crown, label: 'Ultimate', color: 'text-purple-400' }
                        ].map((mode) => {
                            const isActive = config.performanceMode === mode.id;
                            return (
                                <button
                                    key={mode.id}
                                    onClick={() => logic.setPerformanceMode(mode.id as any)}
                                    className={`
                                        relative px-3 py-1.5 flex items-center gap-2 transition-all duration-300 text-[10px]
                                        ${themeClasses.satelliteBtn}
                                        ${isActive ? `${mode.color} scale-105 ring-1 ring-white/10` : 'opacity-70 grayscale hover:grayscale-0'}
                                    `}
                                >
                                    <mode.icon size={12} className={isActive ? 'fill-current' : ''}/>
                                    <span>{mode.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* SATELLITE 2: IMAGE SETTINGS */}
            {logic.isImageMode && logic.isImageSettingsOpen && (
                <div className="absolute bottom-full left-0 right-0 mb-4 animate-in slide-in-from-bottom-4 duration-500 ease-out z-10 w-full max-w-2xl mx-auto">
                    <ImageControlPanel 
                        isOpen={true} 
                        config={logic.imageConfig} 
                        setConfig={logic.setImageConfig} 
                        onClose={logic.toggleImageSettings}
                    />
                </div>
            )}

            {/* SATELLITE 3: ENHANCER MODAL (GLOBAL OVERLAY) */}
            {logic.isEnhancerOpen && (
                <EnhancerModal
                    isOpen={logic.isEnhancerOpen}
                    onClose={logic.closeEnhancer}
                    originalPrompt={logic.inputValue}
                    onApply={logic.applyEnhancement}
                    config={config}
                />
            )}

            {/* MAIN CAPSULE */}
            <div className={wrapperClass}>
                
                {/* LEFT ACTIONS */}
                <div className={`flex items-center gap-1 transition-all duration-300 ${isCompact ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100 w-auto pr-2 border-r border-white/10 mr-2'}`}>
                    <button onClick={logic.triggerFileSelect} className={actionBtnBase} title={isTr ? "Dosya Ekle" : "Attach File"}>
                        <Paperclip size={18} strokeWidth={2}/>
                    </button>
                    {/* ACCEPTS PDF NOW */}
                    <input type="file" ref={logic.fileInputRef} className="hidden" onChange={logic.handleFileSelect} accept="image/*,application/pdf" multiple/>

                    <button 
                        onClick={() => {
                            logic.toggleImageMode();
                            if(logic.inputRef.current) logic.inputRef.current.focus();
                        }}
                        className={`${actionBtnBase} ${logic.isImageMode ? 'text-indigo-400 bg-indigo-500/10' : ''}`}
                        title="Visual Engine"
                    >
                        <Image size={18} strokeWidth={2} className={logic.isImageMode ? 'fill-current opacity-80' : ''}/>
                    </button>
                </div>

                {/* TEXT INPUT */}
                <div className={`flex-1 min-w-0 flex flex-col justify-center ${isIdle ? 'py-1' : 'py-2'} ${themeClasses.inputContainer}`}>
                    {logic.attachments.length > 0 && (
                        <div className="flex gap-2 mb-3">
                            {logic.attachments.map((att: any, i: number) => (
                                <div key={i} className="relative group w-12 h-12 rounded-lg overflow-hidden border border-white/20 shadow-lg animate-in zoom-in duration-300">
                                    {att.mimeType.startsWith('image') ? (
                                        <img src={`data:${att.mimeType};base64,${att.data}`} className="w-full h-full object-cover" alt="attachment"/>
                                    ) : (
                                        <div className="w-full h-full bg-red-900/50 flex flex-col items-center justify-center text-[8px] font-bold uppercase text-red-200">
                                            <span>PDF</span>
                                        </div>
                                    )}
                                    <button onClick={() => logic.removeAttachment(i)} className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-xs transition-opacity">✕</button>
                                </div>
                            ))}
                        </div>
                    )}
                    
                    <textarea 
                        ref={logic.inputRef}
                        rows={1}
                        value={logic.inputValue}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        onChange={e => { logic.setInputValue(e.target.value); e.target.style.height = 'auto'; e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'; }}
                        onKeyDown={e => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); logic.handleSend(); scroll.scrollToBottom(true); }}}
                        placeholder={getPlaceholder()}
                        className={`w-full bg-transparent border-none p-0 focus:ring-0 outline-none resize-none max-h-[160px] transition-all ${themeClasses.inputText} ${themeClasses.placeholder}`}
                        style={{ minHeight: '26px', fontSize: '16px', lineHeight: '26px' }}
                    />
                </div>

                {/* RIGHT ACTIONS */}
                <div className="flex items-center gap-1 pb-0.5">
                        
                        {/* Magic Prompt (Updated UX) */}
                        {!logic.isImageMode && !isCompact && (
                            <button 
                                onClick={canEnhance ? logic.openEnhancer : undefined}
                                disabled={!canEnhance}
                                className={`${actionBtnBase} ${canEnhance ? 'opacity-100 hover:scale-110' : 'opacity-30 cursor-not-allowed'}`}
                                title={isTr ? "Prompt Geliştirici (En az 5 karakter)" : "Enhance Prompt (Min 5 chars)"}
                            >
                                <Wand2 size={18} className={canEnhance ? "text-purple-400" : "text-zinc-600"}/>
                            </button>
                        )}

                        {/* Mic */}
                        {!logic.isStreaming && !isCompact && (
                            <button 
                                onClick={speech.toggleMic} 
                                className={`${actionBtnBase} ${speech.isRecording ? 'text-red-500 animate-pulse' : ''} mr-1`}
                            >
                                {speech.isRecording ? <MicOff size={18}/> : <AudioLines size={18}/>}
                            </button>
                        )}

                        {/* Send / Stop */}
                        {logic.isStreaming ? (
                            <button 
                                onClick={logic.stopGeneration}
                                className="w-10 h-10 ml-1 rounded-full flex items-center justify-center bg-white/10 text-white animate-pulse border border-white/10 hover:bg-white/20 transition-colors shadow-sm backdrop-blur-md"
                                title={isTr ? "Durdur" : "Stop"}
                            >
                                <Square size={12} fill="currentColor"/>
                            </button>
                        ) : (
                            <button 
                                onClick={() => { logic.handleSend(); scroll.scrollToBottom(true); }}
                                disabled={!logic.inputValue.trim() && logic.attachments.length === 0}
                                className={`
                                    ml-1 flex items-center justify-center transition-all duration-300
                                    ${themeClasses.inputSendButton}
                                    ${(!logic.inputValue.trim() && logic.attachments.length === 0) ? 'opacity-50 cursor-not-allowed scale-90' : 'opacity-100 scale-100'}
                                `}
                            >
                                <ArrowUp size={20} strokeWidth={2.5} className="drop-shadow-sm"/>
                            </button>
                        )}
                </div>
            </div>

            {/* SATELLITE 3: BOTTOM DECK */}
            {isIdle && !logic.isImageMode && (
                <div className="absolute -bottom-14 left-0 right-0 flex justify-center items-start pointer-events-none transition-all duration-500">
                    <div className="flex gap-2 animate-in fade-in slide-in-from-top-2 duration-500 pointer-events-auto">
                        {[
                            { id: 'deep_research', icon: Globe, label: 'Deep Research', color: 'text-blue-400' },
                            { id: 'deep_thinking', icon: BrainCircuit, label: 'Deep Thinking', color: 'text-purple-400' }
                        ].map((item) => {
                            const isActive = logic.reasoningMode === item.id;
                            return (
                                <button 
                                    key={item.id}
                                    onClick={() => { 
                                        const newState = isActive ? 'standard' : item.id;
                                        logic.setReasoningMode(newState);
                                        audioService.playClick();
                                    }}
                                    className={`
                                        relative px-4 py-2 flex items-center gap-2 transition-all duration-300 text-[10px]
                                        ${themeClasses.satelliteBtn}
                                        ${isActive ? `${item.color} shadow-lg scale-105 -translate-y-0.5 ring-1 ring-white/10` : 'opacity-70 grayscale hover:grayscale-0'}
                                    `}
                                >
                                    <item.icon size={12} className={isActive ? 'animate-pulse' : ''}/>
                                    <span>{item.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

        </div>
    </div>
  );
};
