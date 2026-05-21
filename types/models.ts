
export type ModelCapability = 
  | 'text_generation'
  | 'image_generation' 
  | 'audio_generation'
  | 'video_generation'
  | 'speech_to_text'
  | 'reasoning' // Thinking
  | 'code_execution'
  | 'search_grounding'
  | 'function_calling'
  | 'vision_analysis'
  | 'audio_analysis'
  | 'pdf_analysis'
  | 'video_analysis';

export type ModelReleaseStage = 'stable' | 'preview' | 'experimental' | 'legacy' | 'deprecated';

export interface RateLimit {
  rpm: number; // Requests Per Minute
  tpm: number; // Tokens Per Minute
  rpd: number; // Requests Per Day
}

export interface ModelPricing {
  inputPer1k: number; // USD
  outputPer1k: number; // USD
  isFreeTierAvailable: boolean;
}

export interface ModelBenchmarks {
  mmlu?: number;
  math?: number;
  code?: number;
  latencyMs?: number; // Estimated average
}

export interface ModelParams {
  temperature?: number;
  topP?: number;
  topK?: number;
  maxOutputTokens?: number;
  contextWindow?: number; // Total context size capability
  thinkingBudget?: number; // For reasoning models
}

// Internal "Gold Standard" Metadata structure
export interface EnrichedModelData {
  id: string; // Internal or API ID
  apiModelId?: string; // Specific ID for API calls if different from id
  displayName: string;
  description: string;
  provider: 'google' | 'vertex' | 'openai' | 'anthropic' | 'groq' | 'openrouter' | 'other';
  releaseStage: ModelReleaseStage;
  
  // Technical Specs
  contextWindow: number;
  maxOutputTokens: number;
  
  // Capabilities & Limits
  capabilities: ModelCapability[];
  rateLimit: RateLimit;
  pricing?: ModelPricing;
  
  // UI Helpers
  icon: string; // Lucide Icon Name
  color: string; // Hex or Tailwind class
  recommendedFor: string[]; // e.g. ["Coding", "Complex Logic"]
  badge?: string; // e.g. "NEW", "FASTEST"
  
  // Optimization
  systemInstructionSupported: boolean;
  jsonModeSupported: boolean;
  thinkingConfigSupported: boolean; // For Gemini 3 / 2.0 Thinking
  
  // State
  isHidden?: boolean;
  
  defaultParams?: ModelParams;
}

// Structure matching models.list API response roughly + our extensions
export interface GeminiAPIModel {
  name: string;
  version: string;
  displayName: string;
  description: string;
  inputTokenLimit: number;
  outputTokenLimit: number;
  supportedGenerationMethods: string[];
  temperature?: number;
  topP?: number;
  topK?: number;
}
