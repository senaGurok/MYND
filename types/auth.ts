
import { ThemePreset, FontFamily, BubbleStyle, BorderStyle, InputStyle, ButtonStyle } from './ui';

export type UserRole = 'admin' | 'user' | 'vip' | 's3na' | 'academic';
export type SubscriptionTier = 'free' | 'plus' | 'pro' | 'diamond' | 'architect' | string;
export type Language = 'en' | 'tr';
export type AuthMode = 'google_ai_studio' | 'vertex_ai';
export type ApiProvider = 'studio' | 'vertex';

export type AccessTagType = 'none' | 'supreme' | 'root' | 'celestial' | 'quantum' | 'void_walker' | 'architect' | 'chronos' | 'cyber_daemon' | 'seraphim';

export interface UserPermissions {
  canUseGodMode: boolean;
  canUseCouncil: boolean;
  canUseVertex: boolean;
  allowedModels: string[]; 
  canManageSettings: boolean;
  canCreatePersonas?: boolean;
}

export interface UserPreferences {
  hasCompletedOnboarding: boolean;
  theme: ThemePreset;
  language: Language;
  fontFamily: FontFamily;
  bubbleStyle: BubbleStyle;
  // Expanded Visuals
  inputStyle?: InputStyle;
  buttonStyle?: ButtonStyle;
}

export interface UserProfile {
  displayName?: string;
  avatarBase64?: string; 
  bio?: string;
}

export interface User {
  id: string;
  username: string;
  passwordHash: string; 
  role: UserRole;
  tier: SubscriptionTier;
  permissions: UserPermissions; 
  preferences?: UserPreferences;
  profile?: UserProfile;
  isApproved: boolean;
  createdAt: number;
  
  // Visual Customizations
  nameColor?: string;
  nameEffect?: any; 
  messageGlow?: boolean; 
  avatarBorderColor?: string;
  
  // Advanced Visuals
  bubbleEffect?: any; 
  avatarAnimation?: any; 
  customBadge?: any; 
  
  // Ultra Customizations
  bubbleDecoration?: any; 
  cornerBadge?: any; 
  borderStyle?: BorderStyle;
  showGloss?: boolean;
  bubbleOpacity?: number; // 0.1 to 1.0
  
  // Premium Access Protocol
  accessTag?: AccessTagType;
}
