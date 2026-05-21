
import React, { useMemo } from 'react';
import { Activity, Zap, HelpCircle } from 'lucide-react';

interface TokenHeatmapProps {
  text: string;
  isActive: boolean;
}

// Discriminated union for token types
type TokenItem = 
  | { type: 'space'; content: string }
  | { type: 'word'; content: string; color: string; score: number; label: string };

// Heuristic to determine "Token Heat" (Simulating Attention/Cost)
const calculateHeat = (word: string): { color: string; score: number; label: string } => {
    const clean = word.replace(/[^a-zA-Z0-9şğüöçİı]/g, '');
    const len = clean.length;
    const isNum = /\d/.test(clean);
    const isCap = /^[A-ZİĞÜÖÇ]/.test(clean) && len > 1;
    
    // Common stop words (Low Attention)
    const stopWords = ['the', 'and', 'is', 'in', 'at', 'of', 'to', 'a', 'it', 'for', 'on', 'with', 'as', 've', 'ile', 'bir', 'bu', 'da', 'de', 'için'];
    if (stopWords.includes(clean.toLowerCase()) || len < 2) {
        // Updated color for better dark mode visibility
        return { color: 'text-zinc-400 opacity-90', score: 0.1, label: 'Structural' };
    }

    // Critical Entities (Numbers, Caps) -> High Attention
    if (isNum) return { color: 'bg-red-500/20 text-red-200 border-b-2 border-red-500/50', score: 0.95, label: 'Numeric' };
    if (isCap && len > 3) return { color: 'bg-purple-500/20 text-purple-200 border-b-2 border-purple-500/50', score: 0.9, label: 'Entity' };

    // Complexity based on length
    if (len > 10) return { color: 'bg-orange-500/20 text-orange-200 border-b border-orange-500/40', score: 0.8, label: 'Complex' };
    if (len > 6) return { color: 'bg-yellow-500/10 text-yellow-200 border-b border-yellow-500/30', score: 0.6, label: 'Keyword' };
    
    // Standard
    return { color: 'text-zinc-300', score: 0.3, label: 'Standard' };
};

const TokenHeatmap: React.FC<TokenHeatmapProps> = ({ text, isActive }) => {
  const tokens = useMemo<TokenItem[]>(() => {
      // Split by spaces but preserve newlines for structure
      return text.split(/(\s+)/).map((part, i) => {
         if (part.match(/\s+/)) return { type: 'space', content: part };
         return { type: 'word', content: part, ...calculateHeat(part) };
      });
  }, [text]);

  if (!isActive) return null;

  return (
    <div className="animate-in fade-in zoom-in duration-500 mt-6 border-t border-white/10 pt-6">
        {/* Legend Header */}
        <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                <Activity size={12} className="text-orange-400"/> 
                Attention Heatmap
            </div>
            <div className="flex gap-3 text-[8px] font-mono uppercase text-zinc-600">
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> High Value</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-purple-500"></span> Entity</span>
                <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-orange-500"></span> Complex</span>
            </div>
        </div>

        {/* Matrix View */}
        <div className="font-mono text-sm leading-relaxed break-words whitespace-pre-wrap bg-[#08080a] p-6 rounded-2xl border border-white/5 shadow-inner">
            {tokens.map((t, i) => {
                // Strict type guard for discriminated union
                if (t.type === 'space') return <span key={i}>{t.content}</span>;
                
                return (
                    <span 
                        key={i} 
                        className={`inline-block rounded-sm px-0.5 transition-all duration-200 hover:bg-white/10 cursor-help relative group ${t.color}`}
                    >
                        {t.content}
                        {/* Tooltip */}
                        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-zinc-900 border border-white/10 text-white text-[8px] rounded opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-20 shadow-xl font-sans font-bold">
                            {t.label}
                        </span>
                    </span>
                );
            })}
        </div>

        {/* Analysis Footer */}
        <div className="mt-3 flex items-center gap-4 text-[9px] text-zinc-600 font-mono pt-2 opacity-70">
            <span className="flex items-center gap-1"><Zap size={10}/> Semantic Density Analysis</span>
            <span className="flex items-center gap-1"><HelpCircle size={10}/> Visualizing model focus areas.</span>
        </div>
    </div>
  );
};

export default TokenHeatmap;
