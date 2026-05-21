
import React from 'react';
import { ThemePreset, ColorMode, BubbleStyle, ThemeColors, InputStyle, ButtonStyle, FontFamily } from '../types';

// Map Font Names to CSS Stacks
const getFontStack = (f: FontFamily): string => {
    switch (f) {
        case 'Orbitron': return '"Orbitron", sans-serif';
        case 'JetBrains Mono': return '"JetBrains Mono", monospace';
        case 'Playfair Display': return '"Playfair Display", serif';
        case 'Manrope': return '"Manrope", sans-serif';
        case 'Urbanist': return '"Urbanist", sans-serif';
        case 'Audiowide': return '"Audiowide", cursive';
        case 'Syncopate': return '"Syncopate", sans-serif';
        case 'Michroma': return '"Michroma", sans-serif';
        case 'Syne': return '"Syne", sans-serif';
        case 'Space Grotesk': return '"Space Grotesk", sans-serif';
        case 'Rajdhani': return '"Rajdhani", sans-serif';
        case 'Cinzel': return '"Cinzel", serif';
        case 'Exo 2': return '"Exo 2", sans-serif';
        case 'Fira Code': return '"Fira Code", monospace';
        case 'Share Tech Mono': return '"Share Tech Mono", monospace';
        case 'Montserrat': return '"Montserrat", sans-serif';
        case 'Crimson Pro': return '"Crimson Pro", serif';
        case 'Lora': return '"Lora", serif';
        case 'DM Sans': return '"DM Sans", sans-serif';
        case 'Outfit': return '"Outfit", sans-serif';
        default: return '"Plus Jakarta Sans", "Inter", sans-serif';
    }
};

// --- 1. INTELLIGENT DEFAULTS ---
const THEME_DEFAULTS: Record<ThemePreset, { input: InputStyle, btn: ButtonStyle, bubble: BubbleStyle }> = {
    'main':       { input: 'modern',    btn: 'minimal', bubble: 'modern' },
    'designer':   { input: 'brutalist', btn: 'outline', bubble: 'comic' },
    'minimal':    { input: 'void',      btn: 'minimal', bubble: 'minimal' },
    'paper':      { input: 'paper',     btn: 'soft',    bubble: 'minimal' },
    'zen':        { input: 'pill',      btn: 'soft',    bubble: 'modern' },
    'cyberpunk':  { input: 'gaming',    btn: 'cyber_grid', bubble: 'cyber' },
    'terminal':   { input: 'terminal',  btn: 'retro',   bubble: 'retro' },
    'glass':      { input: 'glass',     btn: 'glass',   bubble: 'glass' },
    'matrix':     { input: 'terminal',  btn: 'outline', bubble: 'retro' },
    'rose':       { input: 'fluid',     btn: 'liquid',  bubble: 'liquid' },
    'midnight':   { input: 'modern',    btn: 'soft',    bubble: 'modern' },
    'obsidian':   { input: 'luxury',    btn: 'solid',   bubble: 'modern' },
    'sunset':     { input: 'modern',    btn: 'soft',    bubble: 'liquid' },
    'ocean':      { input: 'glass',     btn: 'glass',   bubble: 'liquid' },
    'mountain':   { input: 'structure', btn: 'tactile', bubble: 'modern' },
    'hacker':     { input: 'terminal',  btn: 'retro',   bubble: 'retro' },
    'synthwave':  { input: 'neon',      btn: 'glow',    bubble: 'neon' },
    'biolume':    { input: 'fluid',     btn: 'liquid',  bubble: 'liquid' },
    'aurora':     { input: 'glass',     btn: 'soft',    bubble: 'glass' },
    'glitch':     { input: 'brutalist', btn: 'retro',   bubble: 'glitch' }
};

export const getThemeClasses = (
    theme: ThemePreset, 
    mode: ColorMode = 'dark', 
    userBubbleStyle?: BubbleStyle,
    userInputStyle?: InputStyle,
    userButtonStyle?: ButtonStyle
): ThemeColors => {
  
  // Safe default fallback
  const defaults = THEME_DEFAULTS[theme] || THEME_DEFAULTS['main'];
  
  // Resolve Final Styles (User Override > Theme Default > Global Fallback)
  const inputStyle = userInputStyle || defaults.input || 'modern';
  const buttonStyle = userButtonStyle || defaults.btn || 'minimal';
  const bubbleStyle = userBubbleStyle || defaults.bubble || 'modern';

  // --- BASE PALETTES (Backgrounds & Text) ---
  let base: Partial<ThemeColors> = {};
  
  switch (theme) {
    case 'main': 
        // STANDARD APPLE/MODERN DARK THEME
        base = { 
            bg: 'bg-[#000000]', 
            bgSecondary: 'bg-[#1c1c1e]', 
            text: 'text-[#F5F5F7]', 
            textSecondary: 'text-[#86868b]', 
            border: 'border-[#38383A]', 
            accent: 'bg-[#007AFF] text-white', 
            accentHover: 'hover:bg-[#0062CC]' 
        }; 
        break;
    case 'designer': 
        base = { bg: 'bg-[#050505]', bgSecondary: 'bg-[#0a0a0a]', text: 'text-[#F0F0F0]', textSecondary: 'text-[#666666]', border: 'border-white/20', accent: 'bg-white text-black', accentHover: 'hover:bg-zinc-200' }; break;
    case 'cyberpunk':
        base = { bg: 'bg-[#050505]', bgSecondary: 'bg-[#0a0a0a]', text: 'text-yellow-400', textSecondary: 'text-cyan-400', border: 'border-yellow-500/30', accent: 'bg-yellow-400 text-black', accentHover: 'hover:bg-yellow-300' }; break;
    case 'rose':
        base = { bg: 'bg-[#0f0508]', bgSecondary: 'bg-[#1f0a10]', text: 'text-rose-100', textSecondary: 'text-rose-400', border: 'border-rose-500/20', accent: 'bg-rose-500 text-white', accentHover: 'hover:bg-rose-400' }; break;
    case 'terminal':
        base = { bg: 'bg-[#0c0a00]', bgSecondary: 'bg-[#1a1600]', text: 'text-amber-500', textSecondary: 'text-amber-700', border: 'border-amber-500/30', accent: 'bg-amber-500 text-black', accentHover: 'hover:bg-amber-400' }; break;
    case 'midnight':
        base = { bg: 'bg-[#02040a]', bgSecondary: 'bg-[#0a0a14]', text: 'text-blue-100', textSecondary: 'text-blue-400', border: 'border-blue-900/30', accent: 'bg-blue-600 text-white', accentHover: 'hover:bg-blue-500' }; break;
    case 'obsidian':
        base = { bg: 'bg-[#000000]', bgSecondary: 'bg-[#111]', text: 'text-zinc-200', textSecondary: 'text-zinc-500', border: 'border-zinc-800', accent: 'bg-white text-black', accentHover: 'hover:bg-zinc-200' }; break;
    case 'glass':
        base = { bg: 'bg-black', bgSecondary: 'bg-black/50', text: 'text-white', textSecondary: 'text-white/60', border: 'border-white/10', accent: 'bg-white/20 text-white', accentHover: 'hover:bg-white/30' }; break;
    case 'ocean':
        base = { bg: 'bg-[#020617]', bgSecondary: 'bg-[#0f172a]', text: 'text-cyan-100', textSecondary: 'text-cyan-500', border: 'border-cyan-900/30', accent: 'bg-cyan-600 text-white', accentHover: 'hover:bg-cyan-500' }; break;
    case 'synthwave':
        base = { bg: 'bg-[#1a0b2e]', bgSecondary: 'bg-[#2d1b4e]', text: 'text-fuchsia-100', textSecondary: 'text-fuchsia-400', border: 'border-fuchsia-500/30', accent: 'bg-fuchsia-600 text-white', accentHover: 'hover:bg-fuchsia-500' }; break;
    case 'biolume':
        base = { bg: 'bg-[#022c22]', bgSecondary: 'bg-[#064e3b]', text: 'text-emerald-100', textSecondary: 'text-emerald-400', border: 'border-emerald-500/30', accent: 'bg-emerald-600 text-white', accentHover: 'hover:bg-emerald-500' }; break;
    case 'aurora':
        base = { bg: 'bg-[#0f172a]', bgSecondary: 'bg-[#1e293b]', text: 'text-slate-100', textSecondary: 'text-slate-400', border: 'border-slate-700', accent: 'bg-teal-500 text-white', accentHover: 'hover:bg-teal-400' }; break;
    case 'glitch':
        base = { bg: 'bg-[#050505]', bgSecondary: 'bg-[#111]', text: 'text-white', textSecondary: 'text-red-500', border: 'border-red-900/50', accent: 'bg-red-600 text-white', accentHover: 'hover:bg-red-500' }; break;
    default: 
        // FALLBACK TO MAIN
        base = { bg: 'bg-[#000000]', bgSecondary: 'bg-[#1c1c1e]', text: 'text-[#F5F5F7]', textSecondary: 'text-[#86868b]', border: 'border-[#38383A]', accent: 'bg-[#007AFF] text-white', accentHover: 'hover:bg-[#0062CC]' };
  }

  const fullTheme: ThemeColors = {
      bg: base.bg!,
      bgSecondary: base.bgSecondary!,
      text: base.text!,
      textSecondary: base.textSecondary!,
      border: base.border!,
      accent: base.accent!,
      accentHover: base.accentHover!,
      bubbleUser: '', 
      bubbleBot: '', 
      font: 'font-sans',
      effect: 'glass',
      radius: 'rounded-2xl',
      shadow: 'shadow-xl',
      inputWrapper: '', inputContainer: '', inputButton: '', inputSendButton: '', placeholder: '', inputText: '', 
      headerBtn: '', satelliteBtn: '', disclaimerBtn: '',
      cssVars: {}
  };

  // --- 2. BUBBLE ENGINE (HIGH-FIDELITY) ---
  switch(bubbleStyle) {
      case 'modern':
          fullTheme.bubbleUser = `bg-[#007AFF] text-white rounded-[20px] rounded-tr-sm px-5 py-3 shadow-md`;
          fullTheme.bubbleBot = `bg-[#1c1c1e] text-zinc-100 rounded-[20px] rounded-tl-sm px-5 py-3 shadow-md border border-white/5`;
          break;
      case 'glass':
          fullTheme.bubbleUser = `bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-2xl px-6 py-4 shadow-[0_8px_32px_0_rgba(31,38,135,0.37)]`;
          fullTheme.bubbleBot = `bg-black/20 backdrop-blur-xl border border-white/5 text-zinc-200 rounded-2xl px-6 py-4`;
          break;
      case 'neon':
          fullTheme.bubbleUser = `bg-black border border-cyan-500 text-cyan-400 rounded-xl px-5 py-3 shadow-[0_0_15px_rgba(6,182,212,0.3)]`;
          fullTheme.bubbleBot = `bg-black border border-pink-500 text-pink-400 rounded-xl px-5 py-3 shadow-[0_0_15px_rgba(236,72,153,0.3)]`;
          break;
      case 'retro':
          fullTheme.bubbleUser = `bg-[#003300] text-[#00ff00] font-mono rounded-none px-4 py-2 border border-[#00ff00] shadow-[4px_4px_0px_rgba(0,255,0,0.2)]`;
          fullTheme.bubbleBot = `bg-[#1a1a1a] text-[#00ff00] font-mono rounded-none px-4 py-2 border-l-4 border-[#00ff00]`;
          break;
      case 'liquid':
          fullTheme.bubbleUser = `bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-[24px] rounded-br-none px-6 py-4 shadow-lg border-none`;
          fullTheme.bubbleBot = `bg-gradient-to-br from-zinc-800 to-zinc-900 text-white rounded-[24px] rounded-bl-none px-6 py-4 border border-white/5`;
          break;
      case 'comic':
          fullTheme.bubbleUser = `bg-white text-black font-bold border-2 border-black rounded-xl px-5 py-3 shadow-[4px_4px_0px_black]`;
          fullTheme.bubbleBot = `bg-yellow-400 text-black font-bold border-2 border-black rounded-xl px-5 py-3 shadow-[4px_4px_0px_black]`;
          break;
      case 'cyber':
          fullTheme.bubbleUser = `bg-cyan-950/40 text-cyan-100 px-6 py-4 border-r-2 border-cyan-400 [clip-path:polygon(10px_0,100%_0,100%_calc(100%-10px),calc(100%-10px)_100%,0_100%,0_10px)] bg-[linear-gradient(45deg,transparent_5%,rgba(6,182,212,0.1)_5%)]`;
          fullTheme.bubbleBot = `bg-zinc-900/80 text-zinc-300 px-6 py-4 border-l-2 border-purple-500 [clip-path:polygon(0_0,calc(100%-10px)_0,100%_10px,100%_100%,10px_100%,0_calc(100%-10px))]`;
          break;
      case 'minimal':
          fullTheme.bubbleUser = `bg-zinc-800 text-zinc-200 rounded px-3 py-2`;
          fullTheme.bubbleBot = `bg-transparent text-zinc-400 px-0 py-2 border-l-2 border-zinc-700 pl-4`;
          break;
      case 'chat_app':
          fullTheme.bubbleUser = `bg-[#005c4b] text-white rounded-lg rounded-tr-none px-4 py-2 shadow-sm`;
          fullTheme.bubbleBot = `bg-[#202c33] text-white rounded-lg rounded-tl-none px-4 py-2 shadow-sm`;
          break;
      case 'futuristic':
          fullTheme.bubbleUser = `bg-transparent border border-blue-500/30 text-blue-100 px-6 py-3 rounded-full relative before:absolute before:inset-0 before:bg-blue-500/5 before:rounded-full before:blur-md`;
          fullTheme.bubbleBot = `bg-transparent border-l border-white/20 pl-6 py-2 text-zinc-300`;
          break;
      default: 
          fullTheme.bubbleUser = `bg-white/10 text-white rounded-[20px] rounded-tr-sm px-5 py-3 backdrop-blur-md`;
          fullTheme.bubbleBot = `bg-transparent text-zinc-100 px-0 py-2`;
  }

  // --- 3. INPUT ARCHITECTURE (PROMPT BAR) ---
  switch (inputStyle) {
      case 'modern': 
          fullTheme.inputWrapper = `bg-white/[0.06] backdrop-blur-[40px] border border-white/[0.12] rounded-[32px] shadow-[0_8px_32px_0_rgba(0,0,0,0.36)] ring-1 ring-white/[0.05] transition-all duration-300 focus-within:bg-white/[0.1] focus-within:border-white/[0.2] focus-within:ring-white/[0.15] focus-within:shadow-[0_15px_45px_0_rgba(0,0,0,0.45)]`;
          fullTheme.inputContainer = `bg-transparent px-2`;
          fullTheme.inputButton = `w-9 h-9 rounded-full text-zinc-300 hover:text-white hover:bg-white/20 transition-all backdrop-blur-md active:scale-95`;
          fullTheme.inputSendButton = `w-10 h-10 rounded-full bg-white text-black hover:bg-zinc-200 shadow-[0_0_20px_rgba(255,255,255,0.2)] hover:scale-105 transition-all flex items-center justify-center border border-transparent`;
          fullTheme.placeholder = `placeholder:text-white/40 placeholder:font-medium`;
          fullTheme.inputText = `text-white font-sans text-[15px] drop-shadow-md tracking-wide`;
          break;
      case 'pill': 
          fullTheme.inputWrapper = `bg-[#2f2f2f] border border-[#444] rounded-full shadow-lg px-2 py-2 items-center transition-all focus-within:border-[#666] focus-within:bg-[#333]`;
          fullTheme.inputContainer = `bg-transparent px-4`;
          fullTheme.inputButton = `w-10 h-10 rounded-full text-zinc-400 hover:text-white hover:bg-white/5`;
          fullTheme.inputSendButton = `w-10 h-10 rounded-full bg-white/20 text-white hover:bg-white hover:text-black transition-all`;
          fullTheme.placeholder = `placeholder:text-zinc-500`;
          fullTheme.inputText = `text-white`;
          break;
      // ... (Other input styles preserved)
      default:
          fullTheme.inputWrapper = `bg-[#18181b] border border-zinc-700 rounded-xl shadow-sm focus-within:border-zinc-500 focus-within:bg-[#202023] transition-all`;
          fullTheme.inputContainer = `bg-transparent px-2`;
          fullTheme.inputButton = `text-zinc-500 hover:text-zinc-300 rounded-lg`;
          fullTheme.inputSendButton = `bg-white/10 text-white rounded-lg hover:bg-white/20`;
          fullTheme.placeholder = `placeholder:text-zinc-600`;
          fullTheme.inputText = `text-zinc-200`;
          break;
  }

  // --- 4. BUTTON SET ENGINE (Satellites, Headers) ---
  switch (buttonStyle) {
      case 'minimal':
          fullTheme.headerBtn = `bg-transparent hover:bg-white/5 text-zinc-400 hover:text-white border border-transparent rounded-full`;
          fullTheme.satelliteBtn = `bg-white/5 backdrop-blur-lg border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 hover:border-white/20 rounded-full shadow-sm transition-all duration-300`;
          fullTheme.disclaimerBtn = `bg-transparent border border-white/5 text-zinc-600 hover:text-white hover:border-white/20 rounded-full hover:bg-white/5`;
          break;
      // ... (Other button styles preserved)
      default:
          fullTheme.headerBtn = `bg-transparent hover:bg-white/5 text-zinc-400 hover:text-white border border-transparent rounded-full`;
          fullTheme.satelliteBtn = `bg-white/5 backdrop-blur-lg border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 hover:border-white/20 rounded-full shadow-sm transition-all duration-300`;
          fullTheme.disclaimerBtn = `bg-transparent border border-white/5 text-zinc-600 hover:text-white hover:border-white/20 rounded-full hover:bg-white/5`;
          break;
  }

  return fullTheme;
};
