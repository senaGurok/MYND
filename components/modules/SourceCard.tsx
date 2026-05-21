
import React from 'react';
import { WebSnapshot } from '../../types';
import { Globe, CheckCircle2, Loader2, ArrowUpRight } from 'lucide-react';

interface SourceCardProps {
    snapshot: WebSnapshot;
    isActive: boolean;
    onClick?: () => void;
}

const SourceCard: React.FC<SourceCardProps> = ({ snapshot, isActive, onClick }) => {
    // Robust Domain Extraction
    const getDomainInfo = (url: string) => {
        try {
            const u = new URL(url);
            let domain = u.hostname.replace('www.', '');
            
            // Fix for Google Proxy / Vertex internal links
            if (domain.includes('google') && url.includes('url?q=')) {
                const realUrl = new URLSearchParams(u.search).get('q');
                if (realUrl) {
                    const realU = new URL(realUrl);
                    domain = realU.hostname.replace('www.', '');
                    return { domain, fullUrl: realUrl };
                }
            }
            if (domain.includes('vertexaisearch') || domain.includes('cloud.google')) {
                // Try to infer from title or just show extracted siteName if available
                return { domain: snapshot.siteName || 'Unknown Source', fullUrl: url };
            }
            return { domain, fullUrl: url };
        } catch {
            return { domain: snapshot.siteName || 'Source', fullUrl: url };
        }
    };

    const { domain } = getDomainInfo(snapshot.url);
    const faviconUrl = `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;

    return (
        <button 
            onClick={onClick}
            className={`
                group relative flex flex-col text-left h-[160px] w-full
                rounded-2xl transition-all duration-300 ease-out overflow-hidden
                border backdrop-blur-md
                ${isActive 
                    ? 'bg-white dark:bg-zinc-800 border-blue-500 shadow-lg ring-2 ring-blue-500/20' 
                    : 'bg-white/50 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:bg-white dark:hover:bg-zinc-800 hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700'
                }
            `}
        >
            {/* Top Bar */}
            <div className="p-4 flex items-center justify-between w-full">
                <div className="flex items-center gap-2.5 overflow-hidden">
                    <img 
                        src={faviconUrl} 
                        alt="" 
                        className="w-5 h-5 rounded bg-zinc-100 dark:bg-black object-contain p-0.5"
                        onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            e.currentTarget.nextElementSibling?.classList.remove('hidden');
                        }}
                    />
                    <div className="hidden w-5 h-5 rounded bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center">
                        <Globe size={12} className="text-zinc-500"/>
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 truncate">
                        {domain}
                    </span>
                </div>
                {snapshot.status === 'verified' && <CheckCircle2 size={14} className="text-emerald-500"/>}
                {snapshot.status === 'scanning' && <Loader2 size={14} className="text-blue-500 animate-spin"/>}
            </div>

            {/* Content */}
            <div className="px-4 pb-4 flex-1 flex flex-col justify-between min-h-0">
                <h4 className="text-[13px] font-bold text-zinc-900 dark:text-zinc-100 leading-snug line-clamp-3 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                    {snapshot.title || 'Loading content...'}
                </h4>
                
                {/* Score Badge */}
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        snapshot.relevanceScore > 80 ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400' :
                        'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                    }`}>
                        {snapshot.relevanceScore}% Match
                    </span>
                    <ArrowUpRight size={12} className="text-zinc-300 group-hover:text-zinc-500 transition-colors"/>
                </div>
            </div>
        </button>
    );
};

export default SourceCard;
