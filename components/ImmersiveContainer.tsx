
import React, { useEffect, useState } from 'react';
import { Message } from '../types';
import { X, Minimize2, Square } from 'lucide-react';
import TheNexus from './modules/TheNexus';
import TheCortex from './modules/TheCortex';

interface ImmersiveContainerProps {
    isActive: boolean;
    mode: 'research' | 'thinking' | null;
    message: Message | null;
    onClose: () => void;
    onStop: () => void;
}

const ImmersiveContainer: React.FC<ImmersiveContainerProps> = ({ isActive, mode, message, onClose, onStop }) => {
    const [render, setRender] = useState(false);

    // Smooth entry/exit animation handling
    useEffect(() => {
        if (isActive) {
            setRender(true);
            document.body.style.overflow = 'hidden'; // Lock scroll
        } else {
            const t = setTimeout(() => setRender(false), 500); // Wait for exit anim
            document.body.style.overflow = 'unset';
            return () => clearTimeout(t);
        }
    }, [isActive]);

    if (!render) return null;

    return (
        <div 
            className={`
                fixed inset-0 z-[9999] flex flex-col 
                transition-all duration-500 ease-[cubic-bezier(0.19,1,0.22,1)]
                ${isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'}
            `}
        >
            {/* MAIN STAGE */}
            <div className="flex-1 w-full h-full relative overflow-hidden bg-black/50 backdrop-blur-sm">
                {message && mode === 'research' && (
                    <TheNexus message={message} onClose={onClose} />
                )}
                
                {message && mode === 'thinking' && (
                    <TheCortex message={message} onClose={onClose} />
                )}
            </div>
        </div>
    );
};

export default ImmersiveContainer;
