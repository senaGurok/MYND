
import React from 'react';

export type ThemePreset = 'main' | 'designer' | 'cyberpunk' | 'zen' | 'mountain' | 'obsidian' | 'glass' | 'terminal' | 'hacker' | 'synthwave' | 'biolume' | 'aurora' | 'midnight' | 'rose' | 'matrix' | 'sunset' | 'ocean' | 'glitch' | 'paper' | 'minimal';
export type ColorMode = 'light' | 'dark';

export type FontFamily = 
  | 'Inter' 
  | 'Plus Jakarta Sans' 
  | 'Manrope'          // New: Clean, Modern
  | 'Urbanist'         // New: Geometric
  | 'JetBrains Mono' 
  | 'Orbitron' 
  | 'Audiowide'        // New: Tech
  | 'Syncopate'        // New: Futuristic Wide
  | 'Michroma'         // New: Sci-Fi
  | 'Playfair Display' 
  | 'Cinzel' 
  | 'Exo 2' 
  | 'Fira Code'
  | 'Montserrat'
  | 'Space Grotesk'
  | 'Crimson Pro'
  | 'Lora'
  | 'DM Sans'
  | 'Syne'
  | 'Rajdhani'
  | 'Outfit'
  | 'Share Tech Mono';

// --- GELİŞMİŞ BUBBLE STİLLERİ ---
export type BubbleStyle = 
  | 'modern'      // Standard Rounded
  | 'retro'       // Pixel/Terminal (No Radius)
  | 'minimal'     // Clean/Sharp (Small Radius)
  | 'neon'        // Glowing Borders
  | 'glass'       // Frosted Blur
  | 'liquid'      // Organic Shapes (Blob)
  | 'comic'       // Pop Art / Bordered / Brutalist
  | 'cyber'       // Angled / Sci-Fi / ClipPath
  | 'glitch'      // Distorted
  | 'chat_app'    // WhatsApp/iMessage style (Tail)
  | 'futuristic'; // Floating, no background, markers

// --- GELİŞMİŞ INPUT (PROMPT BAR) TASARIMLARI ---
export type InputStyle = 
  | 'modern'      
  | 'classic'     
  | 'glass'       
  | 'void'        
  | 'terminal'    
  | 'brutalist'   
  | 'neon'        
  | 'pill'        
  | 'paper'       
  | 'luxury'      
  | 'gaming'      
  | 'structure'   
  | 'fluid'       
  | 'mechanical'  
  | 'focus';      

// --- GELİŞMİŞ BUTON SETLERİ ---
export type ButtonStyle = 
  | 'minimal'     
  | 'solid'       
  | 'outline'     
  | 'soft'        
  | 'retro'       
  | 'glow'        
  | 'glass'       
  | 'skeuomorphic' 
  | 'neuromorphic' 
  | 'cyber_grid'   
  | 'tactile'      
  | 'liquid';      

export type BorderStyle = 'none' | 'solid' | 'dashed' | 'neon_blue' | 'neon_pink' | 'neon_gold' | 'gradient_flow' | 'double_gold' | 'glitch_border';

export type VoiceName = 'Kore' | 'Fenrir' | 'Puck' | 'Zephyr' | 'Charon';

export interface ThemeColors {
  bg: string;
  bgSecondary: string;
  text: string;
  textSecondary: string;
  border: string;
  accent: string;
  accentHover: string;
  bubbleUser: string;
  bubbleBot: string;
  font: string;
  effect: string;
  radius: string; 
  shadow: string;
  
  // --- Enhanced Input Area Theming ---
  inputWrapper: string; 
  inputContainer: string; 
  inputButton: string; 
  inputSendButton: string; 
  placeholder: string;
  inputText: string; 

  // --- Global UI Elements ---
  headerBtn: string;      
  satelliteBtn: string;   
  disclaimerBtn: string;  
  
  cssVars: React.CSSProperties; 
}

export interface SoundSettings {
  enabled: boolean;
  volume: number; 
  uiClicks: boolean;
  typing: boolean;
  notifications: boolean;
  voiceName: VoiceName;
}

export interface UIOverrides {
  theme: ThemePreset;
  colorMode: ColorMode;
  fontFamily: FontFamily;
  primaryColor: string; 
  showMagicWand: boolean;
  showTokenBar: boolean;
  showSplitViewToggle: boolean;
  enableRetroTypingDefault: boolean;
  customLogoText?: string;
  showNeuralMonitor: boolean;
  language: 'en' | 'tr';
  bubbleStyle: BubbleStyle;
  
  inputStyle?: InputStyle;
  buttonStyle?: ButtonStyle;

  soundSettings?: SoundSettings;
}

export interface CustomTier {
  id: string;
  name: string;
  color: string;
  icon: string;
  effect: 'none' | 'glow' | 'pulse' | 'fire' | 'sparkle' | 'matrix' | 'liquid' | 'neon_border' | 'holographic' | 'golden' | 'prismatic' | 'cyber' | 'nebula' | 'glitch_heavy' | 'radioactive' | 'inferno' | 'quantum' | 'ice' | 'lightning' | 'hyper_glitch' | 'chromatic' | 'glass_shards' | 'midnight_oil' | 'cosmic_void';
}

export interface ImmersiveState {
  isActive: boolean;
  mode: 'research' | 'thinking' | null;
  targetMessageId: string | null;
}

export interface ThemeContextType {
  themeClasses: ThemeColors;
  themePreset: ThemePreset;
  setThemePreset: (t: ThemePreset) => void;
  colorMode: ColorMode;
  setColorMode: (m: ColorMode) => void;
  fontFamily: FontFamily;
  setFontFamily: (f: FontFamily) => void;
  language: 'en' | 'tr';
  setLanguage: (l: 'en' | 'tr') => void;
  bubbleStyle: BubbleStyle;
  setBubbleStyle: (b: BubbleStyle) => void;
  
  inputStyle: InputStyle;
  setInputStyle: (i: InputStyle) => void;
  buttonStyle: ButtonStyle;
  setButtonStyle: (b: ButtonStyle) => void;

  openImmersive: (msgId: string, mode: 'research' | 'thinking') => void;
}
