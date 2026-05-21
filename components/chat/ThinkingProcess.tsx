
import React from 'react';
import { BrainCircuit, ChevronDown } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useTheme } from '../../contexts/ThemeContext';

interface ThinkingProcessProps {
  thoughtContent: string;
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
  isStreaming: boolean;
}

const ThinkingProcess: React.FC<ThinkingProcessProps> = ({ 
  thoughtContent, isOpen, setIsOpen, isStreaming 
}) => {
  const { language } = useTheme();
  
  if (!thoughtContent) return null;

  return (
     <div className="mb-6 rounded-2xl bg-black/20 border border-white/5 overflow-hidden">
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between px-5 py-3 hover:bg-white/5 transition-colors group/think"
        >
           <div className="flex items-center gap-2.5">
               <BrainCircuit size={16} className={`text-zinc-500 group-hover/think:text-zinc-400 ${isStreaming ? 'animate-pulse' : ''}`}/>
               <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 group-hover/think:text-zinc-400">
                   {language === 'tr' ? 'Düşünce Zinciri' : 'Chain of Thought'}
               </span>
           </div>
           <ChevronDown size={14} className={`text-zinc-600 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}/>
        </button>
        
        {isOpen && (
           <div className="px-5 pb-5 pt-0 text-[11px] font-medium text-zinc-400 leading-relaxed opacity-90 border-t border-white/5 mt-1">
              <div className="pt-4 border-l-2 border-white/10 pl-3 min-h-[40px] animate-in fade-in slide-in-from-top-2 prose prose-invert prose-sm max-w-none">
                  <ReactMarkdown 
                    remarkPlugins={[remarkGfm]}
                    components={{
                        p: ({children}) => <p className="mb-2 last:mb-0">{children}</p>,
                        strong: ({children}) => <span className="text-zinc-300 font-bold">{children}</span>,
                        code: ({children}) => <code className="bg-white/5 px-1 py-0.5 rounded text-indigo-300 font-mono text-[10px]">{children}</code>
                    }}
                  >
                      {thoughtContent}
                  </ReactMarkdown>
              </div>
           </div>
        )}
     </div>
  );
};

export default ThinkingProcess;
