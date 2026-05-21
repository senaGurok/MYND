
import React, { useEffect, useRef } from 'react';

interface NeuralVisualizerProps {
  isActive: boolean;
  color: string;
}

const NeuralVisualizer: React.FC<NeuralVisualizerProps> = ({ isActive, color }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let t = 0;
    
    // Hex to RGB for opacity control
    const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
      } : null;
    }
    const rgb = hexToRgb(color.replace('text-', '')) || { r: 6, g: 182, b: 212 }; // Default cyan

    const render = () => {
      const width = canvas.width = canvas.offsetWidth;
      const height = canvas.height = canvas.offsetHeight;
      
      ctx.clearRect(0, 0, width, height);
      
      if (isActive) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        // Sine wave cluster
        for (let x = 0; x < width; x++) {
          const y = height / 2 + 
                    Math.sin(x * 0.05 + t) * 10 * Math.sin(t * 0.5) +
                    Math.sin(x * 0.02 + t * 2) * 5;
          ctx.lineTo(x, y);
        }
        
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.8)`;
        ctx.stroke();

        // Secondary "Neural" spikes
        ctx.beginPath();
        for (let x = 0; x < width; x+=5) {
             const y = height / 2 + (Math.random() - 0.5) * (Math.sin(t * 10) * 30);
             if (Math.random() > 0.9) ctx.fillRect(x, y, 2, 2);
        }
        ctx.fillStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.5)`;
        ctx.fill();

        t += 0.2;
      } else {
        // Resting heartbeat
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, height/2);
        ctx.lineTo(width, height/2);
        ctx.strokeStyle = `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.1)`;
        ctx.stroke();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationFrameId);
  }, [isActive, color]);

  return <canvas ref={canvasRef} className="w-full h-12 pointer-events-none" />;
};

export default NeuralVisualizer;
