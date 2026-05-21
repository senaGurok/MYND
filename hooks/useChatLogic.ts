
import React, { useState, useRef, useEffect } from 'react';
import { AppConfig, Message, ChatSession, Attachment, CouncilState, CouncilAgent, DEFAULT_MODELS, ReasoningMode, Language, PerformanceMode } from '../types';
import { ImageGenerationConfig } from '../types/image';
import { audioService } from '../services/audioService';
import { PERFORMANCE_PRESETS } from '../constants'; // Import presets

// Import modular engines via the facade
import { 
    streamGeminiResponse, 
    generateImage, 
    streamCouncilAgent, 
    synthesizeCouncil, 
    optimizePrompt, 
    performDeepResearch, 
    performDeepThinking 
} from '../services/geminiService';

interface UseChatLogicProps {
    currentSessionId: string;
    sessions: ChatSession[];
    config: AppConfig;
    updateSessionMessages: (updater: (msgs: Message[]) => Message[]) => void;
    updateSessionById: (id: string, updater: (msgs: Message[]) => Message[]) => void; 
    language: Language;
    createNewSession?: () => string; 
    setCurrentSessionId?: (id: string) => void;
    setConfig: React.Dispatch<React.SetStateAction<AppConfig>>; // Needed for mode switching
}

export const useChatLogic = ({ currentSessionId, sessions, config, updateSessionMessages, updateSessionById, language, createNewSession, setCurrentSessionId, setConfig }: UseChatLogicProps) => {
    const [inputValue, setInputValue] = useState('');
    const [attachments, setAttachments] = useState<Attachment[]>([]);
    const [isStreaming, setIsStreaming] = useState(false);
    
    // NEW: Enhancer Modal State
    const [isEnhancerOpen, setIsEnhancerOpen] = useState(false); 

    const [error, setError] = useState<string | null>(null);
    const [activeCouncilIds, setActiveCouncilIds] = useState<string[]>([]);
    
    // STATE: Modes
    const [isImageMode, setIsImageMode] = useState(false);
    const [isImageSettingsOpen, setIsImageSettingsOpen] = useState(false); 
    const [reasoningMode, setReasoningMode] = useState<ReasoningMode>('standard');
    
    // STATE: Image Config
    const [imageConfig, setImageConfig] = useState<ImageGenerationConfig>({
        modelId: 'gemini-3-pro-image-preview', 
        aspectRatio: '16:9',
        numberOfImages: 1,
        safetyFilter: 'block_some',
        enhancePrompt: true,
        resolution: '1K',
        outputFormat: 'image/png'
    });
    
    // STATE: Council
    const [councilState, setCouncilState] = useState<CouncilState>({
      isActive: false, isSupervisorExpanded: false, agents: [], supervisorThinking: false, synthesis: ''
    });

    const inputRef = useRef<HTMLTextAreaElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const abortControllerRef = useRef<AbortController | null>(null);

    // --- HANDLERS ---
    
    const setPerformanceMode = (mode: PerformanceMode) => {
        const preset = PERFORMANCE_PRESETS[mode];
        if (preset) {
            setConfig(prev => ({
                ...prev,
                ...preset,
                performanceMode: mode,
                reasoningMode: mode === 'speed' ? 'standard' : prev.reasoningMode 
            }));
            if (config.soundSettings.uiClicks) audioService.playClick();
        }
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        Array.from(e.target.files).forEach((file: File) => {
            const reader = new FileReader();
            reader.onloadend = () => {
                const result = reader.result as string;
                // Support Images and PDFs
                const base64Data = result.split(',')[1]; 
                
                // Determine Mime Type explicitly
                let mimeType = file.type;
                if (!mimeType) {
                    if (file.name.endsWith('.pdf')) mimeType = 'application/pdf';
                    else if (file.name.match(/\.(jpg|jpeg|png|webp)$/i)) mimeType = 'image/' + file.name.split('.').pop();
                }

                setAttachments(prev => [...prev, { mimeType, data: base64Data }]);
            };
            reader.readAsDataURL(file);
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const removeAttachment = (index: number) => setAttachments(prev => prev.filter((_, i) => i !== index));
    const triggerFileSelect = () => fileInputRef.current?.click();

    const toggleImageMode = () => {
        const nextMode = !isImageMode;
        setIsImageMode(nextMode);
        if (nextMode) setIsImageSettingsOpen(true);
        else setIsImageSettingsOpen(false);
        if (config.soundSettings.uiClicks) audioService.playClick();
    };

    const toggleImageSettings = () => {
        setIsImageSettingsOpen(prev => !prev);
        if (config.soundSettings.uiClicks) audioService.playClick();
    };

    // --- PROMPT ENHANCER LOGIC (UPDATED) ---
    const openEnhancer = () => {
        if (!inputValue.trim()) return;
        setIsEnhancerOpen(true);
        audioService.playClick();
    };

    const closeEnhancer = () => {
        setIsEnhancerOpen(false);
    };

    const applyEnhancement = (newPrompt: string) => {
        setInputValue(newPrompt);
        setIsEnhancerOpen(false);
        // Focus and resize input
        setTimeout(() => {
            if (inputRef.current) {
                inputRef.current.focus();
                inputRef.current.style.height = 'auto';
                inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 160) + 'px';
            }
        }, 100);
    };

    // --- SEND LOGIC ---
    const handleSend = async (overridePrompt?: string, isAutoLoop: boolean = false) => {
        const promptToSend = overridePrompt || inputValue;
        if ((!promptToSend.trim() && attachments.length === 0) || isStreaming) return;

        let targetSessionId = currentSessionId;
        if ((!targetSessionId || targetSessionId === '') && createNewSession && setCurrentSessionId) {
            targetSessionId = createNewSession();
        }

        if (!overridePrompt) setInputValue('');
        setError(null);
        if (config.soundSettings.uiClicks) audioService.playClick();

        if (abortControllerRef.current) abortControllerRef.current.abort();
        abortControllerRef.current = new AbortController();
        const signal = abortControllerRef.current.signal;

        const safeUpdate = (updater: (msgs: Message[]) => Message[]) => {
            if (updateSessionById && targetSessionId) updateSessionById(targetSessionId, updater);
            else updateSessionMessages(updater); 
        };

        const startTime = Date.now();
        const userMsg: Message = { 
            id: startTime.toString(), 
            role: 'user', 
            text: promptToSend, 
            timestamp: startTime, 
            attachments: [...attachments],
            performanceMode: config.performanceMode 
        };
        safeUpdate(prev => [...prev, userMsg]);
        setAttachments([]);
        setIsStreaming(true);

        const botMsgId = (startTime + 1).toString();

        // 1. DEEP RESEARCH & THINKING
        if (reasoningMode !== 'standard' && !isImageMode && config.viewMode !== 'council') {
            const botMsg: Message = { 
                id: botMsgId, 
                role: 'model', 
                text: '', 
                timestamp: Date.now(), 
                isThinking: true, 
                researchMode: reasoningMode, 
                performanceMode: 'ultimate',
                researchState: {
                    isActive: true, goal: promptToSend, depth: 0, maxDepth: 5,
                    snapshots: [], thoughts: [], insights: [], currentPhase: 'INITIALIZING',
                    progress: 0, totalSourcesFound: 0, logs: []
                },
                modelInfo: { id: 'gemini-3-pro-preview', name: 'Gemini 3.0 Pro', provider: 'google' } 
            };
            safeUpdate(prev => [...prev, botMsg]);

            const proConfig = { 
                ...config, 
                model: 'gemini-3-pro-preview', 
                activeProvider: 'studio' as any, 
                thinkingBudget: 32768, 
                maxOutputTokens: 65536 
            };

            try {
                const fullReport = await performDeepResearch(
                    promptToSend, 
                    proConfig, 
                    language, 
                    (state) => {
                        if (signal.aborted) return;
                        safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, researchState: state, thinkingProcess: state.currentPhase } : m));
                    },
                    (chunk) => { 
                        if (signal.aborted) return;
                        if (reasoningMode === 'deep_research') safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, text: m.text + chunk } : m)); 
                    },
                    signal
                );

                if (signal.aborted) throw new Error("ABORT_SIGNAL");
                if (fullReport === "ABORTED") throw new Error("ABORT_SIGNAL");

                if (reasoningMode === 'deep_research') {
                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, isThinking: false, thinkingProcess: undefined } : m));
                } else {
                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { 
                        ...m, 
                        researchMode: 'deep_thinking', 
                        fullResearchReport: fullReport, 
                        thinkingProcess: language === 'tr' ? "KORTEKS BAŞLATILIYOR..." : "INITIALIZING CORTEX..." 
                    } : m));
                    
                    await performDeepThinking(
                        promptToSend, 
                        fullReport, 
                        proConfig, 
                        language, 
                        (chunk) => {
                            if (signal.aborted) return;
                            safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, text: m.text + chunk } : m));
                        },
                        (status) => {
                            if (signal.aborted) return;
                            safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, thinkingProcess: status } : m));
                        },
                        signal
                    );
                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, isThinking: false } : m));
                }
                audioService.playSuccess();
            } catch (e: any) {
                const msg = e.message || "Unknown error";
                if (msg.includes("ABORT") || signal.aborted) {
                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { 
                        ...m, 
                        text: m.text + (language === 'tr' ? "\n\n> 🛑 **[İPTAL EDİLDİ]**" : "\n\n> 🛑 **[ABORTED]**"), 
                        thinkingProcess: (m.thinkingProcess || '') + "\n[ABORTED]",
                        isThinking: false,
                        researchState: m.researchState ? { ...m.researchState, isActive: false, currentPhase: 'ABORTED' } : undefined
                    } : m));
                } else {
                    setError(msg);
                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { 
                        ...m, 
                        text: m.text + `\n\n> ⚠️ **ERROR:** ${msg}`, 
                        isThinking: false,
                        researchState: m.researchState ? { ...m.researchState, isActive: false, currentPhase: 'ERROR' } : undefined
                    } : m));
                    audioService.playError();
                }
            } finally {
                setIsStreaming(false);
                abortControllerRef.current = null;
            }
            return;
        }

        // 3. IMAGE MODE
        if (isImageMode) {
            const botMsg: Message = { id: botMsgId, role: 'model', text: 'Generating visual...', timestamp: Date.now(), isThinking: true };
            safeUpdate(prev => [...prev, botMsg]);
            try {
                const res = await generateImage(promptToSend, config, imageConfig);
                if (signal.aborted) throw new Error("Aborted");
                
                if (res.success && res.data) {
                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, text: `Generated via ${res.usedModel}`, isThinking: false, attachments: [{ mimeType: 'image/png', data: res.data! }] } : m));
                    audioService.playSuccess();
                } else {
                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, text: res.text || "Failed.", isThinking: false } : m));
                    audioService.playError();
                }
            } catch (e: any) {
                setError(e.message);
                safeUpdate(prev => prev.filter(m => m.id !== botMsgId));
            } finally {
                setIsStreaming(false);
            }
            return;
        }

        // 4. STANDARD CHAT
        const botMsg: Message = { 
            id: botMsgId, 
            role: 'model', 
            text: '', 
            timestamp: Date.now(), 
            isThinking: true, // Flag as thinking initially
            thinkingProcess: '', // Initialize container
            modelInfo: { id: config.model, name: config.model, provider: 'google' },
            performanceMode: config.performanceMode 
        };
        safeUpdate(prev => [...prev, botMsg]);

        try {
            let fullText = '';
            let fullThought = '';
            
            await streamGeminiResponse(
                sessions.find(s => s.id === targetSessionId)?.messages || [], 
                promptToSend, attachments, config, 
                (chunk, metadata, thoughtSignature, debugInfo) => {
                    if (signal.aborted) return;
                    
                    fullText += chunk;
                    if (thoughtSignature) fullThought += thoughtSignature;

                    safeUpdate(prev => prev.map(m => m.id === botMsgId ? { 
                        ...m, 
                        text: fullText, 
                        // Update thinking process if we get explicit thought data
                        thinkingProcess: fullThought || m.thinkingProcess,
                        isThinking: true, // Keep true while streaming
                        debugInfo: debugInfo || m.debugInfo // Update debug info if received
                    } : m));
                },
                isAutoLoop,
                undefined,
                signal
            );
            
            // Mark as done thinking when stream ends
            safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, isThinking: false } : m));
            audioService.playSuccess();
            
        } catch (e: any) {
            if (e.message.includes("ABORT") || signal.aborted) {
                 safeUpdate(prev => prev.map(m => m.id === botMsgId ? { ...m, text: m.text + "\n[ABORTED]", isThinking: false } : m));
            } else {
                setError(e.message);
                audioService.playError();
            }
        } finally {
            setIsStreaming(false);
            abortControllerRef.current = null;
        }
    };

    const handleRefine = (action: string, originalText: string) => {
        const prompts: Record<string, string> = {
            'shorten': `Shorten this: "${originalText}"`,
            'expand': `Expand on this: "${originalText}"`,
            'grammar': `Fix grammar: "${originalText}"`,
            'translate': `Translate to ${language === 'en' ? 'Turkish' : 'English'}: "${originalText}"`,
            'retry': `Retry response.`
        };
        if (prompts[action]) handleSend(prompts[action], true);
    };

    const stopGeneration = () => {
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
            abortControllerRef.current = null;
        }
        setIsStreaming(false);
    };

    const handleInput = (val: string | ((prev: string) => string)) => {
        setInputValue(prev => {
            const next = typeof val === 'function' ? val(prev) : val;
            if (config.soundSettings.typing && next.length !== prev.length) {
                audioService.playTyping();
            }
            return next;
        });
    };

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.style.height = 'auto';
            inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 100) + 'px';
        }
    }, [inputValue]);

    return {
        inputValue, 
        setInputValue: handleInput,
        attachments, setAttachments, isStreaming, setIsStreaming,
        isImageMode, toggleImageMode, isImageSettingsOpen, toggleImageSettings, imageConfig, setImageConfig,
        reasoningMode, setReasoningMode, error, setError, councilState, setCouncilState, activeCouncilIds, setActiveCouncilIds,
        inputRef, fileInputRef, handleFileSelect, removeAttachment, triggerFileSelect, 
        isEnhancerOpen, openEnhancer, closeEnhancer, applyEnhancement,
        handleSend, handleRefine, stopGeneration, setPerformanceMode
    };
};
