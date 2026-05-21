
import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Terminal } from 'lucide-react';

interface MessageContentProps {
  text: string;
  isUser: boolean;
  // Heatmap prop removed
}

const MessageContent: React.FC<MessageContentProps> = ({ text, isUser }) => {
  
  return (
    <div className={`prose prose-invert prose-sm md:prose-base max-w-none leading-8 font-normal tracking-wide ${isUser ? 'text-slate-100' : 'text-[#E5E5EA]'} animate-in fade-in duration-500`}>
        <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            components={{
                code({node, className, children, ...props}) {
                    const match = /language-(\w+)/.exec(className || '');
                    return !match ? (
                        <code className="bg-white/10 px-1.5 py-0.5 rounded text-[0.9em] font-mono text-inherit border border-white/5" {...props}>{children}</code>
                    ) : (
                        <div className="my-6 rounded-2xl overflow-hidden border border-white/10 bg-[#0c0c0e] shadow-2xl group/code">
                            <div className="px-5 py-3 bg-white/[0.03] border-b border-white/5 text-[10px] font-bold text-slate-500 uppercase flex justify-between items-center">
                                <span className="flex items-center gap-2.5"><Terminal size={14}/> {match[1]}</span>
                                <div className="flex gap-1.5 opacity-60">
                                    <div className="w-2.5 h-2.5 rounded-full bg-red-500/20 border border-red-500/30"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/20 border border-yellow-500/30"></div>
                                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500/30"></div>
                                </div>
                            </div>
                            <div className="p-6 overflow-x-auto text-xs font-mono text-slate-300 leading-relaxed scrollbar-thin scrollbar-thumb-white/10">
                                {String(children).replace(/\n$/, '')}
                            </div>
                        </div>
                    )
                }
            }}
        >
            {text}
        </ReactMarkdown>
    </div>
  );
};

export default MessageContent;
