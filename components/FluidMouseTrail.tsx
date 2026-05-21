
import React, { useEffect, useRef } from 'react';

interface FluidMouseTrailProps {
    color?: string;
    alpha?: number; // Added alpha control
}

const FluidMouseTrail: React.FC<FluidMouseTrailProps> = ({ color, alpha = 1.0 }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointsRef = useRef<{x: number, y: number, life: number}[]>([]);
  const requestRef = useRef<number>(0);

  const hexToRgb = (hex: string) => {
      const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
      return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : null;
  }

  const activeColor = color ? hexToRgb(color) : null;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const handleMouseMove = (e: MouseEvent) => {
      pointsRef.current.push({ x: e.clientX, y: e.clientY, life: 1.0 });
    };
    window.addEventListener('mousemove', handleMouseMove);

    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      pointsRef.current = pointsRef.current
        .map(p => ({ ...p, life: p.life - 0.015 }))
        .filter(p => p.life > 0);

      if (pointsRef.current.length > 1) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        for (let i = 0; i < pointsRef.current.length - 1; i++) {
          const p1 = pointsRef.current[i];
          const p2 = pointsRef.current[i + 1];

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);

          const currentAlpha = p1.life * alpha;
          const width = p1.life * 8;

          if (activeColor) {
              ctx.strokeStyle = `rgba(${activeColor}, ${currentAlpha})`;
              ctx.shadowColor = `rgba(${activeColor}, ${currentAlpha})`;
          } else {
              ctx.strokeStyle = `rgba(6, 182, 212, ${currentAlpha})`; 
              ctx.shadowColor = `rgba(59, 130, 246, ${currentAlpha})`;
          }
          
          ctx.lineWidth = width;
          ctx.shadowBlur = 10;
          ctx.stroke();
        }
      }
      requestRef.current = requestAnimationFrame(animate);
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [activeColor, alpha]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-[9999] hidden md:block" />;
};

export default FluidMouseTrail;
