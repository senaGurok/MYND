
import React, { useState } from 'react';
import { Copy, ClipboardCheck, RefreshCcw, AudioWaveform } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

interface MessageActionsProps {
  text: string;
  onSpeak: (t: string) => void;
  onRetry?: () => void;
  // Heatmap props removed as requested
  isStreaming: boolean;
}

const MessageActions: React.FC<MessageActionsProps> = ({ 
  text, onSpeak, onRetry, isStreaming 
}) => {
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false); // Local visual state
  const { language } = useTheme();
  
  const isTr = language === 'tr';

  const handleCopy = () => {
      navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const handleSpeak = () => {
      setIsSpeaking(!isSpeaking);
      onSpeak(text);
      // Auto reset visual state after some time (rough approximation or handled by parent if passed)
      if (!isSpeaking) {
          setTimeout(() => setIsSpeaking(false), 10000); // Reset visual after 10s or when stopped
      }
  };

  if (isStreaming || !text) return null;

  return (
    <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-2 group-hover:translate-y-0">
        
        <div className="flex items-center gap-2">
            {/* PROMINENT READ BUTTON */}
            <button 
                onClick={handleSpeak} 
                className={`
                    flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all duration-300
                    ${isSpeaking 
                        ? 'bg-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]' 
                        : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white border border-white/5'
                    }
                `}
                title={isTr ? "Sesli Oku" : "Read Aloud"}
            >
                {isSpeaking ? (
                    <AudioWaveform size={14} className="animate-pulse"/>
                ) : (
                    <AudioWaveform size={14}/>
                )}
                <span>{isTr ? 'Seslendir' : 'Read'}</span>
            </button>

            <button 
                onClick={handleCopy} 
                className="p-2 hover:bg-white/5 rounded-full text-zinc-500 hover:text-white transition-colors" 
                title={isTr ? "Kopyala" : "Copy"}
            >
                {copied ? <ClipboardCheck size={14} className="text-emerald-400"/> : <Copy size={14}/>}
            </button>
        </div>

        <button 
            onClick={onRetry} 
            className="text-[10px] font-bold text-zinc-500 hover:text-indigo-400 uppercase tracking-wider flex items-center gap-2 transition-colors px-3 py-1.5 hover:bg-indigo-500/10 rounded-lg"
        >
            <RefreshCcw size={12}/> {isTr ? 'Yeniden Üret' : 'Regenerate'}
        </button>
    </div>
  );
};

export default MessageActions;
