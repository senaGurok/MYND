
import { useState, useRef, useEffect } from 'react';
import { ImmersiveState } from '../types';

export const useUIState = () => {
    // Panel States
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isConfigOpen, setIsConfigOpen] = useState(false);
    const [showAdminPanel, setShowAdminPanel] = useState(false);
    
    // Immersive Mode
    const [immersiveState, setImmersiveState] = useState<ImmersiveState>({
        isActive: false,
        mode: null,
        targetMessageId: null
    });

    // Refs for auto-trigger logic
    const lastAutoOpenedIdRef = useRef<string | null>(null);

    // Handlers
    const toggleSidebar = () => setIsSidebarOpen(prev => !prev);
    const toggleConfig = () => setIsConfigOpen(prev => !prev);
    
    const closeAllPanels = () => {
        setIsSidebarOpen(false);
        setIsConfigOpen(false);
    };

    const openImmersive = (msgId: string, mode: 'research' | 'thinking') => {
        setImmersiveState({
            isActive: true,
            mode,
            targetMessageId: msgId
        });
    };

    const closeImmersive = () => {
        setImmersiveState(prev => ({ ...prev, isActive: false }));
    };

    // Auto-Immersive Logic (Reactive to streaming state)
    // We expose a helper to check and trigger
    const checkAutoImmersive = (isStreaming: boolean, currentSession: any) => {
        if (isStreaming && currentSession && currentSession.messages.length > 0) {
            const lastMsg = currentSession.messages[currentSession.messages.length - 1];
            
            // Only trigger if it's a model message, has special mode, and we aren't already immersive
            if (lastMsg.role === 'model' && !immersiveState.isActive) {
                if (lastMsg.id !== lastAutoOpenedIdRef.current) {
                    if (lastMsg.researchMode === 'deep_research') {
                        openImmersive(lastMsg.id, 'research');
                        lastAutoOpenedIdRef.current = lastMsg.id;
                    } else if (lastMsg.researchMode === 'deep_thinking') {
                        openImmersive(lastMsg.id, 'thinking');
                        lastAutoOpenedIdRef.current = lastMsg.id;
                    }
                }
            }
            
            // Mode Switching (Research -> Thinking) if already open
            if (immersiveState.isActive && immersiveState.targetMessageId === lastMsg.id) {
                 if (lastMsg.researchMode === 'deep_thinking' && immersiveState.mode !== 'thinking') {
                     setImmersiveState(prev => ({ ...prev, mode: 'thinking' }));
                 }
            }
        }
    };

    return {
        isSidebarOpen, setIsSidebarOpen, toggleSidebar,
        isConfigOpen, setIsConfigOpen, toggleConfig,
        showAdminPanel, setShowAdminPanel,
        immersiveState, openImmersive, closeImmersive,
        closeAllPanels,
        checkAutoImmersive
    };
};
