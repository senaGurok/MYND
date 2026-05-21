
import { ThemePreset } from './ui';
import { UIOverrides, CustomTier, SoundSettings } from './ui';
import { AuthMode, ApiProvider } from './auth';
import { ModelCapability, RateLimit, ModelPricing, ModelParams } from './models';

export interface Persona {
  id: string;
  name: string;
  description: string;
  role: string; 
  category: 'general' | 'coding' | 'creative' | 'specialist' | 'user' | 'secret'; 
  icon: string; 
  color?: string; 
  systemPrompt: string;
  themePreset?: ThemePreset; 
  restrictedTo?: string; // Lock persona to specific username
  configOverrides?: {
    temperature?: number;
    thinkingBudget?: number;
    model?: string;
    topP?: number;
    topK?: number;
    frequencyPenalty?: number;
    presencePenalty?: number;
    maxOutputTokens?: number;
    safetyLevel?: 'BLOCK_NONE' | 'BLOCK_ONLY_HIGH' | 'BLOCK_MEDIUM_AND_ABOVE';
    // Capabilities
    allowCodeExecution?: boolean;
    allowGoogleSearch?: boolean;
  }
}

// Updated AIModel to align with new Registry system
export interface AIModel {
  id: string; // API Model ID
  name: string; // Display Name
  apiModelId: string; // Specific ID for API calls if different from id
  provider: 'google' | 'openai' | 'anthropic' | 'groq' | 'openrouter' | 'vertex' | 'other';
  description?: string;
  status?: 'active' | 'experimental' | 'deprecated' | 'maintenance' | 'preview';
  isSupervisor?: boolean;
  
  // Advanced Configuration
  capabilities?: ModelCapability[];
  rateLimit?: RateLimit;
  pricing?: ModelPricing;
  
  // User Overrides
  apiKeyOverride?: string; 
  isHidden?: boolean; 
  
  defaultParams?: ModelParams;
}

export interface VertexConfig {
  projectId: string;
  location: string;
  apiKey: string; 
  accessToken: string; 
  serviceAccountJson?: string; 
}

// --- NEW ADVANCED REASONING TYPES ---

export interface DeepResearchConfig {
    depth: number;
    breadth: number; 
    maxContextTokens: number;
    dynamicThreshold?: number; 
    models: {
        planner: string; 
        worker: string;  
        writer: string;  
    };
    prompts: {
        systemIdentity: string; 
        planningStep: string; 
        synthesisStep: string; 
    };
    params: {
        planningTemp: number;
        synthesisTemp: number;
    };
}

export interface DeepThinkingConfig {
    budget: number;
    maxCritiqueRounds: number;
    allowCodeExecution: boolean; 
    model: string; 
    prompts: {
        systemIdentity: string; 
        phase1_Plan: string;
        phase2_Draft: string;
        phase3_Critique: string;
        phase4_Synthesis: string;
    };
    params: {
        planTemp: number;     
        draftTemp: number;    
        critiqueTemp: number; 
        synthesisTemp: number;
    }
}

export interface ReasoningSettings {
  research: DeepResearchConfig;
  thinking: DeepThinkingConfig;
  
  // Legacy mappings
  deepResearchDepth?: number;
  deepResearchBreadth?: number;
  thinkingBudget?: number;
  critiqueRounds?: number;
  allowCodeExecution?: boolean;
}

export interface CloudConfig {
  enabled: boolean;
  provider: 'jsonbin' | 'custom';
  endpointUrl: string; 
  jsonBinId: string; 
  apiKey: string; 
  autoSync: boolean;
  lastSyncTimestamp: number;
}

// NEW: Definition for Access Protocols (Tags)
export interface AccessProtocol {
    id: string;
    name: string;
    description?: string;
    color: string; // Hex
    effect: 'none' | 'glow' | 'pulse' | 'fire' | 'sparkle' | 'matrix' | 'liquid' | 'neon_border' | 'holographic' | 'golden' | 'prismatic' | 'cyber' | 'nebula' | 'glitch_heavy' | 'radioactive' | 'inferno' | 'quantum' | 'ice' | 'lightning' | 'hyper_glitch' | 'chromatic' | 'glass_shards' | 'midnight_oil' | 'cosmic_void';
    icon: string; // Lucide icon name
}

// NEW: Unified API Connection Interface
export interface ApiConnection {
    id: string;
    name: string;
    provider: 'google' | 'vertex' | 'openai' | 'anthropic' | 'groq' | 'openrouter';
    priority: number; // Lower number = Higher priority (0 is first)
    isEnabled: boolean;
    
    // Credentials
    apiKey?: string;
    
    // Vertex Specifics
    vertexProjectId?: string;
    vertexLocation?: string;
    vertexServiceAccountJson?: string; // Full JSON string
    vertexAccessToken?: string; // Temporary token
}

export interface AdminSettings {
  models: AIModel[];
  personas: Persona[];
  godModeInjection: string;
  defaultSystemInstruction: string; 
  promptEnhancerSystemPrompt: string; 
  
  // NEW: Replaces old flat fields
  apiConnections: ApiConnection[];
  
  // Legacy fields kept for migration safety, but deprecated
  globalApiKey?: string; 
  fallbackStudioKeys?: string[];
  vertexConfig?: VertexConfig;
  openRouterKey?: string;
  groqKey?: string;
  airforceKey?: string; 

  uiOverrides: UIOverrides;
  cloudConfig: CloudConfig;
  reasoningOverrides: ReasoningSettings;
  
  systemStatus: {
      maintenanceMode: boolean;
      message: string;
  };
  globalAnnouncement: {
      active: boolean;
      message: string;
      type: 'info' | 'warning' | 'error';
  };
  
  customTiers: CustomTier[];
  accessProtocols: AccessProtocol[]; 

  translationOverrides: Record<string, Record<string, string>>;
  disabledThemes: ThemePreset[];
  disabledFonts: any[]; 
}

export interface CouncilAgent {
  id: string;
  name: string;
  simulatedModel: string; 
  color: string;
  systemPrompt: string;
  response: string;
  isStreaming: boolean;
  isRealConnection?: boolean; 
}

export interface CouncilState {
  isActive: boolean;
  agents: CouncilAgent[];
  supervisorThinking: boolean;
  synthesis: string;
  isSupervisorExpanded: boolean; 
}

export type ViewMode = 'classic' | 'council';
export type PerformanceMode = 'speed' | 'balanced' | 'ultimate'; 
export type ReasoningMode = 'standard' | 'deep_research' | 'deep_thinking';

export interface DebugLog {
  id: string;
  timestamp: number;
  type: 'REQUEST' | 'RESPONSE' | 'ERROR' | 'SYSTEM';
  title: string;
  payload: any;
}

export interface AppConfig {
  apiKey?: string; 
  authMode: AuthMode;
  activeProvider: ApiProvider; 
  vertexCredentialsJson?: string; 

  activePersonaId: string;
  customSystemInstruction: string; 
  godMode: boolean; 
  viewMode: ViewMode;
  performanceMode: PerformanceMode;
  reasoningMode: ReasoningMode;
  
  model: string; 
  temperature: number;
  topP: number;
  topK: number;
  maxOutputTokens: number;
  thinkingBudget: number; 
  presencePenalty: number;
  frequencyPenalty: number;
  
  enableGoogleSearch: boolean;
  allowCodeExecution?: boolean; 
  
  safetyFilterLevel: 'BLOCK_NONE' | 'BLOCK_ONLY_HIGH' | 'BLOCK_MEDIUM_AND_ABOVE';
  showThoughtChain: boolean;
  
  enableRetroTyping: boolean; 
  enableSplitView: boolean;
  enableMaskedMode: boolean;
  
  refinementConfig: {
     enabled: boolean;
     steps: number; 
  };

  soundSettings: SoundSettings;
  ambientSound: {
     serverHum: boolean;
     rain: boolean;
  };
  
  dynamicThreshold?: number;
}
