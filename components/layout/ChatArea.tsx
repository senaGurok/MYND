
import React from 'react';
import MessageBubble from '../MessageBubble';
import CouncilView from '../CouncilView';
import SystemDisclaimers from '../ui/SystemDisclaimers';
import { AppConfig, UserProfile, User } from '../../types';
import { useTheme } from '../../contexts/ThemeContext';

interface ChatAreaProps {
  store: any;
  logic: any;
  scroll: any;
  config: AppConfig;
  isIdle: boolean;
  userProfile: UserProfile;
  currentUser: User | null;
}

const ChatArea: React.FC<ChatAreaProps> = ({ 
  store, logic, scroll, config, isIdle, userProfile, currentUser 
}) => {
  const { language } = useTheme();
  
  // SAFE MESSAGES ACCESS (Prevents crash if session is null)
  const messages = store.currentSession?.messages || [];

  return (
    <div 
        className="absolute inset-0 pt-24 pb-32 overflow-y-auto scroll-smooth custom-scrollbar z-10" 
        ref={scroll.scrollRef}
        onScroll={scroll.handleScroll}
    >
        <div className="w-full max-w-4xl mx-auto px-4 min-h-full flex flex-col relative">
            
            {/* STATUS BAR (COMPACT MODE) */}
            <div className={`transition-all duration-1000 ${isIdle ? 'opacity-0 -translate-y-4 pointer-events-none' : 'opacity-100 translate-y-0'} pointer-events-auto`}>
                <SystemDisclaimers mode="compact" />
            </div>

            {/* MESSAGES */}
            <div className={`transition-all duration-1000 ease-[cubic-bezier(0.19,1,0.22,1)] ${isIdle ? 'opacity-0 translate-y-20 pointer-events-none' : 'opacity-100 translate-y-0'}`}>
                {config.viewMode === 'council' ? (
                    <CouncilView 
                        councilState={logic.councilState} 
                        onUpdateAgents={logic.setActiveCouncilIds} 
                        selectedIds={logic.activeCouncilIds}
                    />
                ) : (
                    <>
                        {Array.isArray(messages) && messages.map((msg: any) => (
                            <MessageBubble 
                                key={msg.id} 
                                message={msg} 
                                isStreaming={logic.isStreaming && msg.id === messages[messages.length - 1].id} 
                                userProfile={userProfile || { displayName: 'User' }} 
                                onRefine={(action) => logic.handleRefine(action, msg.text)} 
                                onStop={logic.stopGeneration} 
                                visualOverrides={currentUser}
                            />
                        ))}
                    </>
                )}
                {/* Spacer for bottom */}
                <div className="h-4"/>
            </div>
        </div>
    </div>
  );
};

export default ChatArea;
