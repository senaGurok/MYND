
import React, { useEffect, useRef } from 'react';

interface StrategicRadarProps {
    metrics: {
        confidence: number;
        complexity: number;
        innovation: number;
        risk: number;
        verdict?: string;
    };
    isActive: boolean;
}

const StrategicRadar: React.FC<StrategicRadarProps> = ({ metrics, isActive }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Resize
        canvas.width = canvas.offsetWidth * 2; // Retina scaling
        canvas.height = canvas.offsetHeight * 2;
        ctx.scale(2, 2);

        const width = canvas.offsetWidth;
        const height = canvas.offsetHeight;
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = Math.min(width, height) / 2 - 20;

        // Animation State
        let progress = 0;
        let animationId: number;

        const drawHexagon = (r: number, color: string, lineWidth: number = 1) => {
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI / 3) * i - Math.PI / 2;
                ctx.lineTo(centerX + r * Math.cos(angle), centerY + r * Math.sin(angle));
            }
            ctx.closePath();
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
        };

        const drawAxis = () => {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
            ctx.lineWidth = 1;
            const labels = ['CONFIDENCE', 'AGILITY', 'COMPLEXITY', 'RISK', 'INNOVATION', 'IMPACT']; // 6 Axes
            
            // Map 4 metrics to 6 axes for symmetry (Repeat some or derive)
            // Axis 0: Confidence
            // Axis 1: Innovation (Mapped from Innovation)
            // Axis 2: Complexity
            // Axis 3: Risk
            // Axis 4: Impact (Mapped from Confidence * Innovation)
            // Axis 5: Agility (100 - Complexity)

            for (let i = 0; i < 6; i++) {
                const angle = (Math.PI / 3) * i - Math.PI / 2;
                ctx.beginPath();
                ctx.moveTo(centerX, centerY);
                ctx.lineTo(centerX + radius * Math.cos(angle), centerY + radius * Math.sin(angle));
                ctx.stroke();

                // Labels
                const labelR = radius + 15;
                ctx.fillStyle = '#94a3b8';
                ctx.font = '8px "JetBrains Mono"';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(labels[i], centerX + labelR * Math.cos(angle), centerY + labelR * Math.sin(angle));
            }
        };

        const drawData = (p: number) => {
            const dataPoints = [
                metrics.confidence,
                metrics.innovation,
                metrics.complexity,
                metrics.risk,
                (metrics.confidence + metrics.innovation) / 2, // Impact
                100 - metrics.complexity // Agility
            ];

            ctx.beginPath();
            dataPoints.forEach((val, i) => {
                const angle = (Math.PI / 3) * i - Math.PI / 2;
                const r = (val / 100) * radius * p; // Animate radius
                const x = centerX + r * Math.cos(angle);
                const y = centerY + r * Math.sin(angle);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            });
            ctx.closePath();

            // Fill
            const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
            gradient.addColorStop(0, 'rgba(168, 85, 247, 0.1)'); // Purple center
            gradient.addColorStop(1, 'rgba(59, 130, 246, 0.4)'); // Blue edge
            ctx.fillStyle = gradient;
            ctx.fill();

            // Stroke
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Dots
            dataPoints.forEach((val, i) => {
                const angle = (Math.PI / 3) * i - Math.PI / 2;
                const r = (val / 100) * radius * p;
                const x = centerX + r * Math.cos(angle);
                const y = centerY + r * Math.sin(angle);
                
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fillStyle = '#fff';
                ctx.fill();
            });
        };

        const render = () => {
            ctx.clearRect(0, 0, width, height); // Clear using CSS dimensions logic relative to scale
            // Actually need to clear the scaled coordinate space
            ctx.clearRect(0, 0, width, height);

            // Draw Background Grid
            drawHexagon(radius, 'rgba(255,255,255,0.1)');
            drawHexagon(radius * 0.75, 'rgba(255,255,255,0.05)');
            drawHexagon(radius * 0.5, 'rgba(255,255,255,0.05)');
            drawHexagon(radius * 0.25, 'rgba(255,255,255,0.05)');
            drawAxis();

            // Draw Data
            if (isActive) {
                if (progress < 1) progress += 0.05;
                drawData(Math.min(1, progress));
            } else {
                drawData(1);
            }

            animationId = requestAnimationFrame(render);
        };

        render();
        return () => cancelAnimationFrame(animationId);
    }, [metrics, isActive]);

    return (
        <div className="flex flex-col items-center bg-[#0c0c0e] border border-white/10 rounded-2xl p-6 mt-6 animate-in fade-in slide-in-from-bottom-4">
            <div className="flex justify-between w-full mb-4 px-2">
                <span className="text-[10px] font-bold uppercase text-zinc-500 tracking-widest flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span> Strategic Assessment
                </span>
                {metrics.verdict && (
                    <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded border ${
                        metrics.verdict === 'HIGH RISK' ? 'text-red-400 border-red-500/30 bg-red-900/20' : 
                        metrics.verdict === 'CAUTION' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-900/20' : 
                        'text-emerald-400 border-emerald-500/30 bg-emerald-900/20'
                    }`}>
                        VERDICT: {metrics.verdict}
                    </span>
                )}
            </div>
            <div className="w-full h-48 relative">
                <canvas ref={canvasRef} className="w-full h-full" />
            </div>
            <div className="grid grid-cols-4 gap-4 w-full mt-4 border-t border-white/5 pt-4">
                <div className="text-center">
                    <div className="text-lg font-mono font-bold text-white">{metrics.confidence}%</div>
                    <div className="text-[8px] text-zinc-600 uppercase">Confidence</div>
                </div>
                <div className="text-center">
                    <div className="text-lg font-mono font-bold text-purple-400">{metrics.innovation}%</div>
                    <div className="text-[8px] text-zinc-600 uppercase">Innovation</div>
                </div>
                <div className="text-center">
                    <div className="text-lg font-mono font-bold text-blue-400">{metrics.complexity}%</div>
                    <div className="text-[8px] text-zinc-600 uppercase">Complexity</div>
                </div>
                <div className="text-center">
                    <div className="text-lg font-mono font-bold text-red-400">{metrics.risk}%</div>
                    <div className="text-[8px] text-zinc-600 uppercase">Risk Factor</div>
                </div>
            </div>
        </div>
    );
};

export default StrategicRadar;
