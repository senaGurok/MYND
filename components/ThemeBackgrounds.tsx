
import React, { useEffect, useRef } from 'react';
import { ThemePreset } from '../types';

// --- VISUAL ENGINE 1: QUANTUM FIELD (Particles & Connections) ---
const QuantumField = ({ color, connectionColor, speedModifier = 1.0, particleCount = 80 }: { color: string, connectionColor: string, speedModifier?: number, particleCount?: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  useEffect(() => {
    const canvas = canvasRef.current;
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    if(!ctx) return;
    
    let w = canvas.width = window.innerWidth;
    let h = canvas.height = window.innerHeight;
    
    const mouse = { x: -1000, y: -1000 };
    const handleMove = (e: MouseEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    window.addEventListener('mousemove', handleMove);
    const handleResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
    window.addEventListener('resize', handleResize);

    const particles = Array.from({length: particleCount}, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.5 * speedModifier, 
        vy: (Math.random() - 0.5) * 0.5 * speedModifier,
        size: Math.random() * 2 + 0.5, 
        baseAlpha: Math.random() * 0.5 + 0.1
    }));

    const rgb = connectionColor.includes('#') 
        ? { r: parseInt(connectionColor.slice(1,3),16), g: parseInt(connectionColor.slice(3,5),16), b: parseInt(connectionColor.slice(5,7),16) }
        : { r: 100, g: 116, b: 139 }; 

    let animationId: number;

    const animate = () => {
       ctx.clearRect(0,0, w, h);
       
       particles.forEach((p, i) => {
          p.x += p.vx; p.y += p.vy;
          if(p.x < 0) p.x = w; if(p.x > w) p.x = 0;
          if(p.y < 0) p.y = h; if(p.y > h) p.y = 0;

          // Mouse Repel
          const dx = mouse.x - p.x; const dy = mouse.y - p.y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          if(dist < 200) {
              const force = (200 - dist) / 200;
              p.vx -= (dx/dist) * force * 0.05;
              p.vy -= (dy/dist) * force * 0.05;
          }

          ctx.fillStyle = color;
          ctx.globalAlpha = p.baseAlpha;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();

          // Connect
          for(let j = i + 1; j < particles.length; j++) {
              const p2 = particles[j];
              const distX = p.x - p2.x; const distY = p.y - p2.y;
              const distance = Math.sqrt(distX*distX + distY*distY);

              if(distance < 150) {
                  ctx.globalAlpha = (1 - (distance / 150)) * 0.15;
                  ctx.strokeStyle = `rgb(${rgb.r},${rgb.g},${rgb.b})`;
                  ctx.lineWidth = 0.5;
                  ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
              }
          }
       });
       animationId = requestAnimationFrame(animate);
    };
    animate();
    
    return () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('resize', handleResize);
        cancelAnimationFrame(animationId);
    };
  }, [color, connectionColor, speedModifier, particleCount]);

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none" />;
};

// --- VISUAL ENGINE 2: MATRIX RAIN ---
const MatrixRain = ({ color = '#0F0', bg = 'rgba(0,0,0,0.05)' }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;

        let w = canvas.width = window.innerWidth;
        let h = canvas.height = window.innerHeight;
        
        const cols = Math.floor(w / 20) + 1;
        const ypos = Array(cols).fill(0);

        const handleResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
        window.addEventListener('resize', handleResize);

        let animationId: number;
        const render = () => {
            ctx.fillStyle = bg;
            ctx.fillRect(0, 0, w, h);
            ctx.fillStyle = color;
            ctx.font = '15pt monospace';

            ypos.forEach((y, ind) => {
                const text = String.fromCharCode(Math.random() * 128);
                const x = ind * 20;
                ctx.fillText(text, x, y);
                if (y > h + Math.random() * 10000) ypos[ind] = 0;
                else ypos[ind] = y + 20;
            });
            animationId = requestAnimationFrame(render);
        };
        render();
        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationId);
        };
    }, [color, bg]);
    return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-40" />;
}

// --- VISUAL ENGINE 3: AURORA BOREALIS ---
const AuroraBorealis = ({ colors }: { colors: string[] }) => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-black">
            <div className="absolute top-[-50%] left-[-20%] w-[150vw] h-[150vw] rounded-full blur-[120px] opacity-30 animate-spin-slow-reverse" style={{ background: `radial-gradient(circle, ${colors[0]}, transparent 60%)` }}></div>
            <div className="absolute bottom-[-20%] right-[-20%] w-[120vw] h-[120vw] rounded-full blur-[150px] opacity-30 animate-pulse" style={{ background: `radial-gradient(circle, ${colors[1]}, transparent 60%)` }}></div>
            <div className="absolute top-[20%] right-[10%] w-[80vw] h-[80vw] rounded-full blur-[100px] opacity-20 animate-float" style={{ background: `radial-gradient(circle, ${colors[2]}, transparent 60%)` }}></div>
        </div>
    );
}

// --- VISUAL ENGINE 4: DEEP STARFIELD (Parallax) ---
const Starfield = ({ density = 150, speed = 0.05, opacity = 0.8 }: { density?: number, speed?: number, opacity?: number }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = canvasRef.current;
        if(!canvas) return;
        const ctx = canvas.getContext('2d');
        if(!ctx) return;
        
        let w = canvas.width = window.innerWidth;
        let h = canvas.height = window.innerHeight;
        
        // Stars with varying depth
        const stars = Array.from({length: density}, () => ({
            x: Math.random() * w,
            y: Math.random() * h,
            z: Math.random() * 2 + 0.5, // Depth factor
            size: Math.random() * 1.2
        }));

        const handleResize = () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; };
        window.addEventListener('resize', handleResize);

        let animationId: number;
        const render = () => {
            ctx.clearRect(0, 0, w, h);
            
            stars.forEach(star => {
                // Parallax movement based on depth (z)
                star.y -= speed * star.z; 
                
                // Wrap around
                if(star.y < 0) { 
                    star.y = h; 
                    star.x = Math.random() * w; 
                }
                
                // Twinkle effect
                const alpha = opacity * (0.3 + (Math.sin(Date.now() * 0.001 * star.z + star.x) * 0.5 + 0.5) * 0.7);
                
                ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
                ctx.beginPath();
                ctx.arc(star.x, star.y, star.size / star.z, 0, Math.PI * 2);
                ctx.fill();
            });
            
            animationId = requestAnimationFrame(render);
        };
        render();
        return () => {
            window.removeEventListener('resize', handleResize);
            cancelAnimationFrame(animationId);
        };
    }, [density, speed, opacity]);
    return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none mix-blend-screen" />;
}

// --- VISUAL ENGINE 5: RETRO GRID (Synthwave) ---
const RetroGrid = () => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none bg-[#13001f] overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80008033_1px,transparent_1px),linear-gradient(to_bottom,#80008033_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:linear-gradient(to_bottom,transparent,black)]"></div>
            <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-fuchsia-900/40 to-transparent"></div>
            <div className="absolute top-0 left-0 right-0 h-full bg-[radial-gradient(ellipse_at_top,rgba(217,70,239,0.2),transparent_70%)]"></div>
        </div>
    )
}

// --- MIDNIGHT FLOW (APPLE PRO DARK) ---
// Re-engineered for maximum contrast and "glass" feel.
const MidnightFlow = () => (
    <div className="fixed inset-0 z-0 pointer-events-none bg-[#000000] overflow-hidden">
        
        {/* 1. Deep Space Base Gradient (Subtle Blue Tint at bottom) */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-[#02040a] to-[#050a14]"></div>
        
        {/* 2. Slow Moving Starfield (The "Space" feel) */}
        <Starfield density={200} speed={0.08} opacity={0.6} />

        {/* 3. Atmospheric Aurora (Very Subtle) */}
        <div className="absolute bottom-[-40%] left-[-20%] w-[120vw] h-[80vw] bg-blue-900/10 rounded-full blur-[180px] animate-pulse" style={{animationDuration: '25s'}}></div>
        <div className="absolute top-[-40%] right-[-20%] w-[100vw] h-[80vw] bg-indigo-900/5 rounded-full blur-[200px]"></div>
        
        {/* 4. Fine Noise Texture (Matte finish for Glass) */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.035] mix-blend-overlay"></div>
    </div>
);

// --- DESIGNER BACKGROUND (DARK ARCHITECTURAL GRID) ---
const DesignerBackground = () => (
    <div className="fixed inset-0 z-0 pointer-events-none bg-[#080808] overflow-hidden">
        {/* Subtle Noise Texture */}
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.03]"></div>
        
        {/* Architectural Dot Grid */}
        <div className="absolute inset-0" style={{ 
            backgroundImage: 'radial-gradient(rgba(255,255,255,0.1) 1px, transparent 1px)', 
            backgroundSize: '24px 24px' 
        }}></div>

        {/* Dynamic Spotlight Effect */}
        <div className="absolute inset-0 bg-gradient-to-tr from-black via-transparent to-black opacity-80"></div>
        
        {/* Top Glow (Ambience) */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-white/[0.03] blur-[150px] rounded-full pointer-events-none"></div>
    </div>
);

// --- MAIN CONTROLLER ---
export const ThemeBackgrounds = ({ theme }: { theme: ThemePreset }) => {
    switch (theme) {
        // --- MATRIX ENGINE ---
        case 'matrix': return <div className="fixed inset-0 bg-black z-0"><MatrixRain color="#00FF41" /></div>;
        case 'hacker': return <div className="fixed inset-0 bg-black z-0"><MatrixRain color="#22c55e" /></div>;
        case 'terminal': return <div className="fixed inset-0 bg-[#0c0a00] z-0"><MatrixRain color="#f59e0b" bg="rgba(245,158,11,0.05)" /></div>;
        case 'glitch': return <div className="fixed inset-0 bg-[#050505] z-0"><MatrixRain color="#facc15" /></div>;

        // --- AURORA ENGINE ---
        case 'aurora': return <AuroraBorealis colors={['#34d399', '#818cf8', '#2dd4bf']} />;
        case 'biolume': return <AuroraBorealis colors={['#14b8a6', '#0f766e', '#0d9488']} />;
        case 'sunset': return <AuroraBorealis colors={['#f97316', '#fb7185', '#e11d48']} />;
        case 'rose': return <div className="fixed inset-0 bg-[#0f0508] z-0"><AuroraBorealis colors={['#be123c', '#fb7185', '#9f1239']} /><QuantumField color="rgba(251, 113, 133, 0.2)" connectionColor="#fb7185" /></div>;

        // --- RETRO ENGINE ---
        case 'synthwave': return <RetroGrid />;

        // --- STARFIELD ENGINE ---
        case 'midnight': return <div className="fixed inset-0 bg-[#02040a] z-0"><Starfield /></div>;
        case 'obsidian': return <div className="fixed inset-0 bg-black z-0"><Starfield density={100} speed={0.1} /></div>;
        case 'cyberpunk': return <div className="fixed inset-0 bg-[#020203] z-0"><Starfield /> <div className="absolute bottom-0 left-0 right-0 h-1/2 bg-gradient-to-t from-yellow-500/10 to-transparent"></div></div>;

        // --- QUANTUM ENGINE ---
        case 'main': return <MidnightFlow />; // Apple Pro Dark
        case 'ocean': return <div className="fixed inset-0 bg-[#020617] z-0"><QuantumField color="rgba(34, 211, 238, 0.4)" connectionColor="#06b6d4" /></div>;
        case 'mountain': return <div className="fixed inset-0 bg-[#0f172a] z-0"><QuantumField color="rgba(226, 232, 240, 0.2)" connectionColor="#94a3b8" /></div>;
        case 'zen': return <div className="fixed inset-0 bg-[#1c1917] z-0"><QuantumField color="rgba(168, 162, 158, 0.2)" connectionColor="#78716c" /></div>;
        case 'glass': return <div className="fixed inset-0 bg-black z-0"><AuroraBorealis colors={['#38bdf8', '#818cf8', '#c084fc']} /><div className="absolute inset-0 bg-white/5 backdrop-blur-3xl"></div></div>;

        // --- STATIC / ARCHITECTURAL ---
        case 'designer': return <DesignerBackground />;
        
        // --- NEW THEMES ---
        case 'paper': return <div className="fixed inset-0 bg-[#1c1917] z-0"><div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.05]"></div></div>;
        case 'minimal': return <div className="fixed inset-0 bg-[#09090b] z-0"></div>;

        default: return <MidnightFlow />; 
    }
};
