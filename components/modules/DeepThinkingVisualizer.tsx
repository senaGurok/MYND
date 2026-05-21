
import React, { useEffect, useState, useRef } from 'react';
import { BrainCircuit, Sparkles, Zap, AlertTriangle, CheckCircle, Search, PenTool, Scale, Layers } from 'lucide-react';

interface DeepThinkingVisualizerProps {
    thinkingProcess: string;
    isComplete: boolean;
}

type ThinkingState = 'neutral' | 'correction' | 'success';
type ThinkingPhase = 'PLAN' | 'DRAFT' | 'CRITIQUE' | 'SYNTHESIS' | 'INITIALIZING';

const DeepThinkingVisualizer: React.FC<DeepThinkingVisualizerProps> = ({ thinkingProcess, isComplete }) => {
    const [nodes, setNodes] = useState<{id: number, x: number, y: number, state: ThinkingState}[]>([]);
    const [phase, setPhase] = useState<ThinkingPhase>('INITIALIZING');
    const [currentState, setCurrentState] = useState<ThinkingState>('neutral');
    const containerRef = useRef<HTMLDivElement>(null);

    // Analyze Sentiment & Phase
    useEffect(() => {
        if (!thinkingProcess) return;
        const textBuffer = thinkingProcess.toUpperCase();
        const lastLine = thinkingProcess.split('\n').filter(l => l.trim()).pop() || '';
        
        // Robust Phase Extraction
        if (textBuffer.includes('PHASE 4') || textBuffer.includes('SYNTHESIS')) setPhase('SYNTHESIS');
        else if (textBuffer.includes('PHASE 3') || textBuffer.includes('CRITIQUE')) setPhase('CRITIQUE');
        else if (textBuffer.includes('PHASE 2') || textBuffer.includes('DRAFT')) setPhase('DRAFT');
        else if (textBuffer.includes('PHASE 1') || textBuffer.includes('PLAN')) setPhase('PLAN');

        // Sentiment Logic
        const textLower = lastLine.toLowerCase();
        if (textLower.includes('error') || textLower.includes('mistake') || textLower.includes('flaw') || textLower.includes('incorrect')) {
            setCurrentState('correction');
        } else if (textLower.includes('complete') || textLower.includes('verified') || textLower.includes('perfect')) {
            setCurrentState('success');
        } else {
            setCurrentState('neutral');
        }

    }, [thinkingProcess]);

    // Generate Neural Nodes with State Coloring
    useEffect(() => {
        if (isComplete) return;
        const interval = setInterval(() => {
            if (!containerRef.current) return;
            const width = containerRef.current.offsetWidth;
            const height = containerRef.current.offsetHeight;

            setNodes(prev => {
                const newNode = {
                    id: Date.now(),
                    x: Math.random() * width,
                    y: Math.random() * height,
                    state: currentState
                };
                // Keep max 20 nodes active for richer visual
                const updated = [...prev, newNode].slice(-20);
                return updated;
            });
        }, 400); 
        return () => clearInterval(interval);
    }, [isComplete, currentState]);

    if (isComplete) return null;

    const getPhaseColor = (p: ThinkingPhase) => {
        switch(p) {
            case 'PLAN': return { text: 'text-purple-400', border: 'border-purple-500/30', bg: 'bg-purple-500/10' };
            case 'DRAFT': return { text: 'text-blue-400', border: 'border-blue-500/30', bg: 'bg-blue-500/10' };
            case 'CRITIQUE': return { text: 'text-orange-400', border: 'border-orange-500/30', bg: 'bg-orange-500/10' };
            case 'SYNTHESIS': return { text: 'text-emerald-400', border: 'border-emerald-500/30', bg: 'bg-emerald-500/10' };
            default: return { text: 'text-zinc-400', border: 'border-zinc-500/30', bg: 'bg-zinc-500/10' };
        }
    };

    const getPhaseIcon = (p: ThinkingPhase) => {
        switch(p) {
            case 'PLAN': return <Search size={24} className="animate-pulse"/>;
            case 'DRAFT': return <PenTool size={24} className="animate-bounce"/>;
            case 'CRITIQUE': return <Scale size={24} className="animate-pulse"/>;
            case 'SYNTHESIS': return <Layers size={24} className="animate-spin-slow"/>;
            default: return <BrainCircuit size={24} className="animate-pulse"/>;
        }
    };

    const phaseStyle = getPhaseColor(phase);

    return (
        <div className={`w-full mb-6 relative overflow-hidden rounded-[24px] bg-[#050508] border ${phaseStyle.border} shadow-[0_0_40px_-10px_rgba(0,0,0,0.5)] transition-all duration-700`}>
            
            {/* Background Neural Network Canvas */}
            <div className="absolute inset-0 opacity-40 pointer-events-none" ref={containerRef}>
                <svg className="w-full h-full">
                    {nodes.map((node, i) => {
                        return (
                            <React.Fragment key={node.id}>
                                <circle cx={node.x} cy={node.y} r={node.state === 'correction' ? 4 : 2} fill={node.state === 'correction' ? '#fb923c' : '#fff'} className="animate-ping" style={{animationDuration: '3s'}} />
                                {nodes[i+1] && (
                                    <line 
                                        x1={node.x} y1={node.y} 
                                        x2={nodes[i+1].x} y2={nodes[i+1].y} 
                                        stroke={node.state === 'correction' ? 'rgba(251, 146, 60, 0.4)' : 'rgba(255, 255, 255, 0.1)'} 
                                        strokeWidth="1"
                                    />
                                )}
                            </React.Fragment>
                        )
                    })}
                </svg>
            </div>

            {/* Gradient Overlay */}
            <div className={`absolute inset-0 bg-gradient-to-b from-transparent to-[#050508]/80`}></div>

            {/* Content Container */}
            <div className="relative z-10 p-8 flex flex-col items-center justify-center min-h-[180px] text-center gap-4">
                
                {/* Central Brain Pulse */}
                <div className="relative">
                    <div className={`absolute inset-0 blur-3xl opacity-30 animate-pulse ${phaseStyle.bg.replace('/10', '/50')}`}></div>
                    <div className={`w-20 h-20 rounded-2xl bg-[#121214] border flex items-center justify-center relative shadow-2xl transition-all duration-500 ${phaseStyle.border} ${phaseStyle.text}`}>
                        {getPhaseIcon(phase)}
                        
                        {/* Status Badge */}
                        <div className={`absolute -bottom-3 px-3 py-0.5 rounded-full text-[9px] font-black uppercase tracking-widest bg-[#050505] border ${phaseStyle.border} ${phaseStyle.text} shadow-lg`}>
                            {phase}
                        </div>
                    </div>
                </div>

                {/* Live Stream Text (Ticker) */}
                <div className="mt-4 w-full max-w-lg bg-black/60 rounded-xl border border-white/5 p-4 backdrop-blur-md overflow-hidden relative">
                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>
                    <div className="flex items-center gap-3 text-[10px] font-mono text-zinc-300 whitespace-nowrap">
                        <Zap size={12} className="text-yellow-400 shrink-0"/>
                        <span className="animate-marquee">{thinkingProcess.slice(-120).replace(/\n/g, '  ///  ') || "Initializing neural pathways..."}</span>
                    </div>
                </div>

            </div>

            {/* Bottom Progress Bar (Indeterminate) */}
            <div className={`absolute bottom-0 left-0 right-0 h-0.5 bg-white/5 overflow-hidden`}>
                <div className={`h-full w-1/3 animate-indeterminate-bar blur-[1px] ${phaseStyle.bg.replace('/10', '')}`}></div>
            </div>
        </div>
    );
};

export default DeepThinkingVisualizer;
