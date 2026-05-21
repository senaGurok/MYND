
import React from 'react';
import { Message, UserProfile } from '../../types';
import { Cpu, Zap, Activity, Crown, Sparkles } from 'lucide-react';
import DynamicAvatar from '../DynamicAvatar';
import AccessTag from '../AccessTag';
import { authService } from '../../services/authService';

interface MessageHeaderProps {
  message: Message;
  isUser: boolean;
  userProfile?: UserProfile;
  isStreaming?: boolean;
  visualOverrides?: any;
}

const MessageHeader: React.FC<MessageHeaderProps> = ({ 
  message, isUser, userProfile, isStreaming, visualOverrides 
}) => {
  const currentUser = authService.getCurrentUser();
  
  // Clean branding logic
  const getBotLabel = () => {
      if (message.modelInfo?.name?.includes('ARES')) return "ARES"; // Keep ARES Persona
      return "MYND"; // Default Brand
  };

  const getUserLabel = () => {
      if (userProfile?.displayName) return userProfile.displayName;
      if (currentUser?.username) return currentUser.username;
      return "User";
  };

  const getPerformanceBadge = () => {
      if (!message.performanceMode || message.performanceMode === 'balanced') return null;
      
      const label = message.performanceMode.toUpperCase();
      const colorClass = message.performanceMode === 'speed' ? 'text-amber-400 border-amber-500/30 bg-amber-500/10' : 'text-purple-400 border-purple-500/30 bg-purple-500/10';
      const Icon = message.performanceMode === 'speed' ? Zap : Crown;

      return (
          <span className={`text-[8px] font-black px-1.5 py-0.5 rounded border flex items-center gap-1 ${colorClass}`}>
              <Icon size={8} className="fill-current" /> {label}
          </span>
      );
  };

  return (
    <div className={`flex items-center gap-4 mb-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
       {/* AVATAR */}
       <div className="w-9 h-9 shrink-0 relative group/avatar">
          {isUser ? (
            userProfile?.avatarBase64 ? 
                <img src={userProfile.avatarBase64} className="w-full h-full rounded-full object-cover border border-white/20 shadow-md" alt="User"/> : 
                <DynamicAvatar username={getUserLabel()} size="md" className="w-full h-full"/>
          ) : (
            <div className="relative w-full h-full flex items-center justify-center">
                {/* Glow Effect */}
                <div className={`absolute inset-0 bg-white/10 rounded-full blur-md transition-all duration-1000 ${isStreaming ? 'animate-pulse scale-125' : 'group-hover/avatar:scale-110'}`}></div>
                {/* Icon Container */}
                <div className="w-full h-full rounded-full bg-black/40 border border-white/10 flex items-center justify-center relative z-10 backdrop-blur-md shadow-inner">
                    <Sparkles size={16} className="text-white fill-white/20"/>
                </div>
            </div>
          )}
       </div>

       {/* INFO BLOCK */}
       <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
           <div className="flex items-center gap-2">
               <span className="text-[11px] font-black tracking-widest text-white uppercase font-display drop-shadow-sm">
                   {isUser ? getUserLabel() : getBotLabel()}
               </span>
               
               {/* Access Tag for User */}
               {isUser && visualOverrides?.accessTag && visualOverrides.accessTag !== 'none' && (
                   <AccessTag type={visualOverrides.accessTag} size="sm" />
               )}

               {/* Performance Badge for Bot */}
               {!isUser && getPerformanceBadge()}
           </div>
           
           <span className="text-[8px] text-zinc-500 font-mono flex items-center gap-1 mt-0.5">
               {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
               {isStreaming && !isUser && <span className="text-emerald-500 animate-pulse font-bold ml-1">• LIVE</span>}
           </span>
       </div>
    </div>
  );
};

export default MessageHeader;
