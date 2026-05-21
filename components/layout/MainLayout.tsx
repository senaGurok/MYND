
import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import FluidMouseTrail from '../FluidMouseTrail';
import { ThemeBackgrounds } from '../ThemeBackgrounds';
import DeveloperBadge from '../ui/DeveloperBadge';

interface MainLayoutProps {
  children: React.ReactNode;
  isSena: boolean;
  themePreset: any;
  godMode: boolean;
  // autoOpenDevBadge removed
}

const MainLayout: React.FC<MainLayoutProps> = ({ children, isSena, themePreset, godMode }) => {
  const { themeClasses } = useTheme();

  return (
    <div className={`relative w-full h-[100dvh] ${themeClasses.bg} text-slate-100 overflow-hidden font-sans transition-colors duration-700 isolate`} style={themeClasses.cssVars}>
        
        {/* FX LAYER (Z-0) - Strictly Background */}
        {isSena && <FluidMouseTrail color="#fb7185" alpha={0.3} />}
        
        <div className="absolute inset-0 z-0 pointer-events-none">
            <ThemeBackgrounds theme={themePreset} />
            {godMode && (
                <div className="absolute inset-0 opacity-10 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] mix-blend-overlay"></div>
            )}
        </div>

        {/* DEVELOPER BADGE (Bottom Left) - Hidden on Mobile */}
        <div className="fixed bottom-6 left-6 z-50 pointer-events-auto opacity-50 hover:opacity-100 transition-opacity hidden md:block">
            <DeveloperBadge />
        </div>

        {/* CONTENT LAYER (Z-Indices managed by children: Dashboard=10, Input=50, Header=40) */}
        <div className="relative w-full h-full flex flex-col z-10">
            {children}
        </div>
    </div>
  );
};

export default MainLayout;
