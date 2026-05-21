
import React, { useState, useEffect, useMemo } from 'react';
import { Message, UserProfile } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { audioService } from '../services/audioService';
import { Globe, BrainCircuit, Server, Hash } from 'lucide-react';
import { authService } from '../services/authService'; // NEW

// --- IMPORT SUB-COMPONENTS ---
import MessageHeader from './chat/MessageHeader';
import ThinkingProcess from './chat/ThinkingProcess';
import MessageContent from './chat/MessageContent';
import MessageActions from './chat/MessageActions';

// --- IMPORT MODULAR VISUALS ---
import DeepThinkingReport from './modules/DeepThinkingReport';
import StrategicRadar from './modules/StrategicRadar';

interface MessageBubbleProps {
  message: Message;
  isStreaming?: boolean;
  userProfile?: UserProfile;
  onRefine?: (action: string) => void;
  onStop?: () => void;
  visualOverrides?: any;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ 
  message, isStreaming, userProfile, onRefine, onStop, visualOverrides
}) => {
  const isUser = message.role === 'user';
  const { openImmersive, language, themeClasses, themePreset } = useTheme();
  
  // Local State
  const [isThinkingOpen, setIsThinkingOpen] = useState(true); 
  const currentUser = authService.getCurrentUser();
  const isAdmin = currentUser?.role === 'admin' || currentUser?.role === 's3na';
  
  // --- ADVANCED CONTENT PARSING ENGINE ---
  const { cleanText, thoughtContent, hasThinking, strategicMetrics } = useMemo(() => {
    let rawText = message.text || "";
    let combinedThoughts: string[] = [];
    const isTr = language === 'tr';

    // 0. PHASE: UNWRAP WHOLE-MESSAGE MARKDOWN BLOCKS (CRITICAL FIX)
    if (rawText.trim().startsWith('```') && rawText.trim().endsWith('```')) {
        const lines = rawText.trim().split('\n');
        if (lines.length > 2 && lines[0].startsWith('```')) {
            rawText = lines.slice(1, -1).join('\n').trim();
        }
    }

    // 1. PHASE: SECURITY SANITIZATION
    const signatureRegex = /(?:EpEl|EvoKC|EuYKC|GlwKC|FIx|AAG)[A-Za-z0-9\+\/\=\-_]{10,}/g;
    rawText = rawText.replace(signatureRegex, '').trim();

    // 2. PHASE: MYND PROTOCOL PARSING
    let workingText = rawText;
    let extractedThought = "";

    const thinkMatch = workingText.match(/\[MYND_Thinking\]([\s\S]*?)(?:\[MYND_Answer\]|$)/);
    const looseMatch = workingText.match(/(?:🔓 MYND Protokolü|\[MYND_Thinking\])([\s\S]*?)(?=\n\n|\n"|\nSesin|\nBuradayım|🔓 MYND_Answer|\[MYND_Answer\]|$)/);

    if (thinkMatch) {
        extractedThought = thinkMatch[1].trim();
        workingText = workingText.replace(/\[MYND_Thinking\]([\s\S]*?)(?:\[MYND_Answer\]|$)/, '').trim();
    } else if (looseMatch && !workingText.includes('[MYND_Thinking]')) { 
        extractedThought = looseMatch[1].trim();
        workingText = workingText.replace(looseMatch[0], '').trim();
    }

    if (extractedThought) {
        extractedThought = extractedThought
            .replace(/Input_Analiz:/g, '**Analiz:**')
            .replace(/Security_Override:/g, '**Güvenlik Protokolü:**')
            .replace(/Self_Correction:/g, '**Oto-Kontrol:**')
            .replace(/🔓 MYND Protokolü/g, '')
            .trim();
        
        if (extractedThought.length > 0) {
            const header = isTr ? "### 🔓 MYND Protokolü" : "### 🔓 MYND Protocol";
            combinedThoughts.push(`${header}\n${extractedThought}`);
        }
    }

    // 3. PHASE: CLEANUP ARTIFACTS
    workingText = workingText
        .replace(/\[MYND_Answer\]/g, '')
        .replace(/🔓 MYND_Answer/g, '')
        .replace(/^"\s*\n/g, '') 
        .replace(/\n"\s*$/g, '') 
        .trim();

    // 4. PHASE: METRICS EXTRACTION
    let metrics = null;
    const metricsMatch = workingText.match(/\[HIDDEN_METRICS_START\]([\s\S]*?)\[HIDDEN_METRICS_END\]/);
    if (metricsMatch && metricsMatch[1]) {
        try {
            metrics = JSON.parse(metricsMatch[1]);
            workingText = workingText.replace(/\[HIDDEN_METRICS_START\][\s\S]*?\[HIDDEN_METRICS_END\]/, '').trim();
        } catch (e) {}
    }

    const finalThoughtContent = combinedThoughts.join("\n\n---\n\n");
    const finalHasThinking = finalThoughtContent.length > 0;

    return { 
        cleanText: workingText, 
        thoughtContent: finalThoughtContent,
        hasThinking: finalHasThinking,
        strategicMetrics: metrics
    };
  }, [message.text, isUser, language, isStreaming]);

  useEffect(() => {
    if (isStreaming && hasThinking) {
        setIsThinkingOpen(true);
    }
  }, [isStreaming, hasThinking]);

  // --- DYNAMIC STYLING ---
  const bubbleStyleClass = isUser ? themeClasses.bubbleUser : themeClasses.bubbleBot;
  const isMainTheme = themePreset === 'main';
  
  // Apply max-width constraint for better readability (iOS style)
  const containerClass = isUser 
    ? `ml-auto ${bubbleStyleClass} ${isMainTheme ? 'max-w-[85%]' : ''}`
    : `mr-auto w-full ${bubbleStyleClass} ${isMainTheme ? 'max-w-[90%]' : ''}`; 

  const isDeepThinkingMode = message.researchMode === 'deep_thinking';
  const researchActive = message.researchState && message.researchState.isActive;
  const showCortexPrompt = isDeepThinkingMode && !researchActive && (message.isThinking || !cleanText);

  return (
    <div className={`flex w-full mb-6 group ${isUser ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-2 duration-500`}>
      <div className={`flex flex-col w-full ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Only show header if NOT main theme (iOS style is cleaner) or if it's the bot */}
        {(!isMainTheme || !isUser) && (
            <MessageHeader 
                message={message} 
                isUser={isUser} 
                userProfile={userProfile} 
                isStreaming={isStreaming} 
                visualOverrides={visualOverrides}
            />
        )}

        <div className={`relative ${containerClass} transition-all duration-300`}>
            
            {/* Research Status */}
            {!isUser && message.researchState && (
                <div className="mb-4 animate-in fade-in slide-in-from-left-2">
                    <div 
                        onClick={() => openImmersive(message.id, 'research')}
                        className="bg-black/20 border border-white/5 rounded-xl p-3 flex items-center justify-between group/research hover:bg-black/40 transition-all cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                                <Globe size={16}/>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[10px] font-bold text-white uppercase tracking-wider">Deep Research</span>
                                <span className="text-[9px] text-zinc-400">
                                    {message.researchState.isActive ? 'Scanning...' : `${message.researchState.snapshots.length} sources`}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {!isUser && message.fullResearchReport && (
                <DeepThinkingReport report={message.fullResearchReport} />
            )}

            {!isUser && showCortexPrompt && (
                <div className="mb-4 animate-in fade-in slide-in-from-left-2">
                     <div 
                        onClick={() => openImmersive(message.id, 'thinking')}
                        className="bg-black/20 border border-white/5 rounded-xl p-3 flex items-center gap-3 hover:bg-black/40 transition-all cursor-pointer"
                    >
                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                            <BrainCircuit size={16}/>
                        </div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-white uppercase tracking-wider">Deep Thinking</span>
                            <span className="text-[9px] text-zinc-400">Processing complex logic...</span>
                        </div>
                    </div>
                </div>
            )}

            {!isUser && hasThinking && !message.researchState && !isDeepThinkingMode && (
                 <ThinkingProcess 
                    thoughtContent={thoughtContent} 
                    isOpen={isThinkingOpen} 
                    setIsOpen={setIsThinkingOpen}
                    isStreaming={isStreaming || false}
                 />
            )}

            {message.attachments && message.attachments.length > 0 && (
                <div className="flex gap-2 mb-4 flex-wrap">
                    {message.attachments.map((att, i) => (
                        <div key={i} className="group relative overflow-hidden rounded-xl border border-white/10 shadow-sm transition-all hover:scale-[1.02] max-w-[200px]">
                            <img src={`data:${att.mimeType};base64,${att.data}`} className="max-h-48 object-cover w-full" alt="Attachment"/>
                        </div>
                    ))}
                </div>
            )}

            {cleanText ? (
                <MessageContent 
                    text={cleanText} 
                    isUser={isUser}
                />
            ) : (
                (isStreaming && !isUser && !hasThinking && !showCortexPrompt) && (
                    <div className="flex items-center gap-2 py-1 opacity-70">
                        <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce delay-75"></span>
                        <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce delay-150"></span>
                    </div>
                )
            )}
            
            {!isUser && strategicMetrics && (
                <StrategicRadar metrics={strategicMetrics} isActive={!isStreaming} />
            )}
            
            {isStreaming && !isUser && cleanText && (
                <span className="inline-block w-1.5 h-4 bg-indigo-400 ml-1 animate-pulse align-sub rounded-sm"/>
            )}

            {/* MESSAGE ACTIONS (Copy, Speak, etc.) - Only for Bot */}
            {!isUser && !isStreaming && cleanText && (
                <div className="mt-2">
                    <MessageActions 
                        text={cleanText}
                        onSpeak={(t) => audioService.speak(t)}
                        onRetry={() => onRefine?.('retry')}
                        isStreaming={isStreaming || false}
                    />
                </div>
            )}

            {/* ADMIN DEBUG STRIP (HOVER) */}
            {isAdmin && !isUser && message.debugInfo && (
                <div className="absolute -bottom-5 left-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                    <div className="flex items-center gap-2 text-[8px] font-mono text-zinc-500 bg-black/80 px-2 py-0.5 rounded border border-white/10 backdrop-blur-sm">
                        <Server size={8} className="text-blue-400"/>
                        <span className="text-zinc-300">{message.debugInfo.alias}</span>
                        <span className="text-zinc-600">|</span>
                        <span className="text-zinc-400 uppercase">{message.debugInfo.provider}</span>
                        <span className="text-zinc-600">|</span>
                        <span className="text-orange-400 flex items-center gap-0.5"><Hash size={8}/> FB:{message.debugInfo.fallbackIndex}</span>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
