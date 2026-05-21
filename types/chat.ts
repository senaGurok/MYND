
import { PerformanceMode } from './config';

export interface Attachment {
  mimeType: string;
  data: string; // Base64
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: string;
}

export interface ValidationStep {
  label: string;
  status: 'pass' | 'fail' | 'warn';
  details: string;
}

export interface DeepValidationResult {
  steps: ValidationStep[];
  confidence: number;
  overallStatus: 'verified' | 'issues_found' | 'failed';
  correctedDraft?: string;
}

// --- NEW ADVANCED RESEARCH TYPES ---

export interface WebSnapshot {
  id: string;
  url: string;
  title: string;
  siteName?: string;
  favicon?: string;
  status: 'scanning' | 'extracting' | 'verified' | 'rejected' | 'error';
  relevanceScore: number; // 0-100
  summary?: string;
  contentPreview?: string; // Simulating page content for the UI preview window
  timestamp: number;
}

export interface AgentThought {
  id: string;
  phase: 'strategy' | 'execution' | 'analysis' | 'synthesis';
  text: string;
  timestamp: number;
  isKeyDecision?: boolean;
}

export interface CollectedInsight {
  id: string;
  category: 'stat' | 'quote' | 'entity' | 'fact';
  content: string;
  sourceId: string; // Links back to WebSnapshot.id
  confidence: number;
}

export interface ResearchStep {
  id: string;
  label: string;
  status: 'pending' | 'active' | 'completed' | 'failed';
  vector: string;
}

export interface ResearchPlan {
  goal: string;
  steps: ResearchStep[];
}

export interface ResearchState {
  isActive: boolean;
  goal: string;
  depth: number;
  maxDepth: number;
  
  // Strategic Planning
  plan?: ResearchPlan;

  // Visual Tracking
  activeQuery?: string;
  activeUrl?: string;

  // Dynamic Data Containers
  snapshots: WebSnapshot[];
  thoughts: AgentThought[];
  insights: CollectedInsight[];
  
  // Progress Tracking
  currentPhase: string;
  progress: number; // 0-100
  totalSourcesFound: number;
  
  // Legacy support
  logs: any[]; 
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string; 
  timestamp: number;
  modelInfo?: ModelInfo; 
  thinkingProcess?: string; 
  thoughtSignature?: string; 
  isThinking?: boolean; 
  latency?: number; 
  groundingUrls?: Array<{ title: string; uri: string }>;
  attachments?: Attachment[];
  isMasked?: boolean; 
  validation?: DeepValidationResult;
  
  // Advanced Reasoning Fields
  researchMode?: 'deep_research' | 'deep_thinking';
  researchState?: ResearchState; 
  fullResearchReport?: string; 
  
  // New: Track the mode used for this message
  performanceMode?: PerformanceMode;

  // NEW: Admin Debug Info for Fallback Tracking
  debugInfo?: {
      provider: string;
      alias: string; // The user-defined name of the key/connection
      fallbackIndex: number; // Which attempt succeeded (0 = primary)
      modelId: string;
  };
}

export interface ChatSession {
  id: string;
  folderId?: string; 
  title: string;
  messages: Message[];
  createdAt: number;
  lastModified: number;
  isSelfDestruct?: boolean; 
}

export interface Folder {
  id: string;
  name: string;
  isExpanded: boolean;
}
