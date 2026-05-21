
import { EnrichedModelData } from '../types/models';

/**
 * GOLD STANDARD MODEL REGISTRY
 * Based on Google AI Studio & Vertex AI Documentation (Jan 2025 Data)
 * Includes optimized Default Parameters for each model type.
 */
export const MODEL_DATA_REGISTRY: Record<string, EnrichedModelData> = {
  // --- GEMINI 3 SERIES (APEX) ---
  'gemini-3-pro-preview': {
    id: 'gemini-3-pro-preview',
    displayName: 'Gemini 3.0 Pro',
    description: 'Google\'s most capable reasoning model. Features Apex Reasoning, Thought Signatures, and massive context handling.',
    provider: 'google',
    releaseStage: 'preview',
    contextWindow: 1048576, // 1M
    maxOutputTokens: 65536,
    capabilities: [
      'text_generation', 'reasoning', 'code_execution', 'search_grounding', 
      'function_calling', 'vision_analysis', 'pdf_analysis', 'video_analysis', 'audio_analysis'
    ],
    rateLimit: { rpm: 25, tpm: 1000000, rpd: 250 }, 
    pricing: { inputPer1k: 0, outputPer1k: 0, isFreeTierAvailable: false },
    icon: 'BrainCircuit',
    color: '#a855f7', // Purple
    recommendedFor: ['Complex Reasoning', 'Coding Architecture', 'Deep Research', 'Strategic Planning'],
    badge: 'SOTA',
    systemInstructionSupported: true,
    jsonModeSupported: true,
    thinkingConfigSupported: true,
    defaultParams: {
        temperature: 0.7, // Balanced for reasoning
        topP: 0.95,
        topK: 64,
        thinkingBudget: 16000, // Native thinking default
        maxOutputTokens: 65536
    }
  },
  'gemini-3-pro-image-preview': {
    id: 'gemini-3-pro-image-preview',
    displayName: 'Gemini 3.0 Pro Image',
    description: 'Multimodal powerhouse capable of generating and editing high-fidelity images with text reasoning.',
    provider: 'google',
    releaseStage: 'preview',
    contextWindow: 65536,
    maxOutputTokens: 32768,
    capabilities: ['image_generation', 'text_generation', 'reasoning', 'search_grounding'],
    rateLimit: { rpm: 20, tpm: 100000, rpd: 250 },
    icon: 'Image',
    color: '#ec4899', // Pink
    recommendedFor: ['Visual Design', 'Image Editing', 'Infographics'],
    systemInstructionSupported: false,
    jsonModeSupported: false,
    thinkingConfigSupported: true,
    defaultParams: {
        temperature: 0.9, // Higher creativity for art
        topP: 0.95,
        topK: 64,
        thinkingBudget: 8192,
        maxOutputTokens: 8192
    }
  },

  // --- GEMINI 2.5 SERIES (SPEED & EFFICIENCY) ---
  'gemini-2.5-flash': {
    id: 'gemini-2.5-flash',
    displayName: 'Gemini 2.5 Flash',
    description: 'The speed champion. Optimized for high-frequency, low-latency tasks without sacrificing too much intelligence.',
    provider: 'google',
    releaseStage: 'stable',
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    capabilities: [
      'text_generation', 'vision_analysis', 'audio_analysis', 'video_analysis', 
      'search_grounding', 'function_calling'
    ],
    rateLimit: { rpm: 1000, tpm: 1000000, rpd: 10000 },
    pricing: { inputPer1k: 0.075, outputPer1k: 0.30, isFreeTierAvailable: true },
    icon: 'Zap',
    color: '#facc15', // Yellow
    recommendedFor: ['Chatbots', 'Real-time Analysis', 'Data Extraction', 'Summarization'],
    badge: 'FAST',
    systemInstructionSupported: true,
    jsonModeSupported: true,
    thinkingConfigSupported: false,
    defaultParams: {
        temperature: 1.0, // Flash benefits from slightly higher temp for fluency
        topP: 0.95,
        topK: 40,
        maxOutputTokens: 8192,
        thinkingBudget: 0
    }
  },
  'gemini-2.5-flash-lite': {
    id: 'gemini-2.5-flash-lite',
    displayName: 'Gemini 2.5 Flash-Lite',
    description: 'Extremely cost-effective model for massive scale operations.',
    provider: 'google',
    releaseStage: 'stable',
    contextWindow: 1048576,
    maxOutputTokens: 65536,
    capabilities: ['text_generation', 'vision_analysis'],
    rateLimit: { rpm: 4000, tpm: 4000000, rpd: 999999 },
    icon: 'Feather',
    color: '#fbbf24', // Amber
    recommendedFor: ['Bulk Processing', 'Simple Tasks', 'Log Analysis'],
    systemInstructionSupported: true,
    jsonModeSupported: true,
    thinkingConfigSupported: false,
    defaultParams: {
        temperature: 0.5, // Conservative for accuracy
        topP: 0.9,
        topK: 40,
        maxOutputTokens: 4096
    }
  },
  'gemini-2.5-flash-native-audio-preview-09-2025': {
    id: 'gemini-2.5-flash-native-audio-preview-09-2025',
    displayName: 'Gemini 2.5 Live (Audio)',
    description: 'Native audio processing model optimized for the Live API. Supports full duplex communication.',
    provider: 'google',
    releaseStage: 'preview',
    contextWindow: 131072,
    maxOutputTokens: 8192,
    capabilities: ['audio_generation', 'speech_to_text', 'function_calling'],
    rateLimit: { rpm: 100, tpm: 1000000, rpd: 1000 }, 
    icon: 'Mic',
    color: '#ef4444', // Red
    recommendedFor: ['Real-time Voice', 'Live Translation'],
    badge: 'LIVE',
    systemInstructionSupported: true,
    jsonModeSupported: false,
    thinkingConfigSupported: false,
    defaultParams: {
        temperature: 0.6,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 2048
    }
  },

  // --- EXPERIMENTAL & PRO ---
  'gemini-2.0-pro-exp-02-05': {
    id: 'gemini-2.0-pro-exp-02-05',
    displayName: 'Gemini 2.0 Pro (Exp)',
    description: 'Experimental build of the 2.0 Pro lineage. Highly capable generalist.',
    provider: 'google',
    releaseStage: 'experimental',
    contextWindow: 2097152, // 2M
    maxOutputTokens: 8192,
    capabilities: ['text_generation', 'reasoning', 'code_execution', 'vision_analysis'],
    rateLimit: { rpm: 15, tpm: 1000000, rpd: 300 },
    icon: 'Cpu',
    color: '#3b82f6', // Blue
    recommendedFor: ['Long Context', 'General Purpose'],
    systemInstructionSupported: true,
    jsonModeSupported: true,
    thinkingConfigSupported: true,
    defaultParams: {
        temperature: 0.7,
        topP: 0.95,
        topK: 64,
        thinkingBudget: 0 // Optional thinking
    }
  },

  // --- CREATIVE MEDIA ---
  'imagen-3.0-generate-001': {
    id: 'imagen-3.0-generate-001',
    displayName: 'Imagen 3 Pro',
    description: 'High-fidelity image generation model via Vertex AI.',
    provider: 'vertex',
    releaseStage: 'stable',
    contextWindow: 0,
    maxOutputTokens: 0,
    capabilities: ['image_generation'],
    rateLimit: { rpm: 10, tpm: 0, rpd: 70 },
    icon: 'Palette',
    color: '#10b981', // Emerald
    recommendedFor: ['Photorealistic Images', 'Art'],
    systemInstructionSupported: false,
    jsonModeSupported: false,
    thinkingConfigSupported: false,
    defaultParams: {}
  },
  'veo-3.0-fast-generate': {
    id: 'veo-3.0-fast-generate',
    displayName: 'Veo 3.0 Fast (Video)',
    description: 'Generative video model. Creates 1080p clips from text prompts.',
    provider: 'vertex',
    releaseStage: 'preview',
    contextWindow: 0,
    maxOutputTokens: 0,
    capabilities: ['video_generation'],
    rateLimit: { rpm: 2, tpm: 0, rpd: 10 },
    icon: 'Film',
    color: '#f97316', // Orange
    recommendedFor: ['Short Clips', 'Creative Video'],
    systemInstructionSupported: false,
    jsonModeSupported: false,
    thinkingConfigSupported: false,
    defaultParams: {}
  },

  // --- OPEN SOURCE (VIA OPENROUTER/GOOGLE) ---
  'gemma-3-27b': {
    id: 'gemma-3-27b',
    displayName: 'Gemma 3 (27B)',
    description: 'Google\'s state-of-the-art open weights model.',
    provider: 'other',
    releaseStage: 'stable',
    contextWindow: 131072,
    maxOutputTokens: 8192,
    capabilities: ['text_generation', 'reasoning'],
    rateLimit: { rpm: 30, tpm: 15000, rpd: 14400 },
    icon: 'Box',
    color: '#06b6d4', // Cyan
    recommendedFor: ['Local Logic', 'Privacy-Focused Tasks'],
    systemInstructionSupported: true,
    jsonModeSupported: true,
    thinkingConfigSupported: false,
    defaultParams: {
        temperature: 0.7,
        topP: 0.9,
        topK: 50
    }
  }
};

export const FALLBACK_MODEL_ID = 'gemini-2.5-flash';
