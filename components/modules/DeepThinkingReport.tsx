
import React, { useState } from 'react';
import { ChevronDown, BookOpen, Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface DeepThinkingReportProps {
    report: string;
}

const DeepThinkingReport: React.FC<DeepThinkingReportProps> = ({ report }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    if (!report || report.length < 10) return null;

    return (
        <div className="mb-8 w-full group/doc font-sans">
            <button 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full bg-[#0c0c0e] dark:bg-black border border-zinc-200 dark:border-white/10 rounded-2xl p-4 flex items-center justify-between hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors shadow-sm"
            >
                <div className="flex items-center gap-4">
                    <div className={`p-2.5 rounded-xl ${isOpen ? 'bg-blue-600 text-white' : 'bg-zinc-100 dark:bg-zinc-800 text-blue-500'}`}>
                        <BookOpen size={20} strokeWidth={1.5}/>
                    </div>
                    <div className="text-left">
                        <span className="block text-sm font-bold text-zinc-900 dark:text-white">Intelligence Report</span>
                        <span className="text-[10px] text-zinc-500 font-medium">Click to expand analysis</span>
                    </div>
                </div>
                <ChevronDown size={16} className={`text-zinc-400 transition-transform ${isOpen ? 'rotate-180' : ''}`}/>
            </button>
            
            {/* Paper Document Container */}
            <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[8000px] opacity-100 mt-4' : 'max-h-0 opacity-0'}`}>
                <div className="bg-white dark:bg-[#0a0a0a] border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl relative overflow-hidden">
                    
                    {/* Content Pad */}
                    <div className="p-8 md:p-12 relative">
                        <div className="prose prose-sm md:prose-base max-w-none 
                            text-zinc-700 dark:text-zinc-300 
                            prose-headings:text-zinc-900 dark:prose-headings:text-white prose-headings:font-bold
                            prose-h1:text-2xl prose-h1:pb-4 prose-h1:border-b prose-h1:border-zinc-100 dark:prose-h1:border-zinc-800
                            prose-a:text-blue-500 hover:prose-a:underline
                            prose-strong:text-zinc-900 dark:prose-strong:text-zinc-100
                            prose-code:text-pink-600 dark:prose-code:text-pink-400 prose-code:bg-pink-50 dark:prose-code:bg-pink-900/10 prose-code:px-1 prose-code:rounded
                            prose-li:marker:text-zinc-400
                        ">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>{report}</ReactMarkdown>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-8 py-4 bg-zinc-50 dark:bg-zinc-900 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center text-[10px] text-zinc-500 uppercase font-bold tracking-wider">
                        <span className="flex items-center gap-2"><Sparkles size={12}/> AI Generated</span>
                        <span>Confidential</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeepThinkingReport;
