
export type ImageModelId = 
  | 'imagen-3.0-generate-001' // Stable Vertex ID
  | 'imagen-3.0-fast-generate-001'
  | 'gemini-2.0-flash-exp' // Studio Capable
  | 'gemini-2.0-pro-exp-02-05' // Studio Capable
  | 'imagen-4.0-generate' // Assuming User Access
  | 'imagen-4.0-ultra-generate';

export type AspectRatio = '16:9' | '1:1' | '4:3' | '3:4' | '9:16';
export type ImageResolution = '1K' | '2K' | '4K'; 
export type ImageFormat = 'image/jpeg' | 'image/png';

export interface ImageModelDef {
  id: string; // Changed to string to allow flexible IDs
  name: string;
  tier: 'ULTRA' | 'PRO' | 'FAST' | 'STANDARD';
  quota: number; 
  provider: 'imagen' | 'gemini' | 'vertex'; // Added vertex
  capabilities: {
    personGeneration: 'allow_adult' | 'filter' | 'strict';
    watermark: boolean;
    resolutions?: ImageResolution[]; 
  };
}

export interface ImageGenerationConfig {
  modelId: string;
  aspectRatio: AspectRatio;
  numberOfImages: number;
  safetyFilter: 'block_most' | 'block_some' | 'block_few';
  enhancePrompt: boolean;
  resolution?: ImageResolution;
  outputFormat: ImageFormat;
  seed?: number;
}

export const IMAGE_MODELS: ImageModelDef[] = [
  {
    id: 'imagen-3.0-generate-001', // Official Vertex ID
    name: 'Imagen 3 Pro (Vertex)',
    tier: 'PRO',
    quota: 10,
    provider: 'vertex',
    capabilities: { personGeneration: 'filter', watermark: true }
  },
  {
    id: 'imagen-3.0-fast-generate-001', // Official Vertex ID
    name: 'Imagen 3 Fast (Vertex)',
    tier: 'FAST',
    quota: 10,
    provider: 'vertex',
    capabilities: { personGeneration: 'strict', watermark: true }
  },
  {
    id: 'gemini-2.0-flash-exp', // Studio
    name: 'Gemini 2.0 Flash',
    tier: 'STANDARD',
    quota: 500,
    provider: 'gemini',
    capabilities: { personGeneration: 'strict', watermark: false }
  },
  {
    id: 'gemini-2.0-pro-exp-02-05', // Studio
    name: 'Gemini 2.0 Pro',
    tier: 'PRO',
    quota: 50,
    provider: 'gemini',
    capabilities: { personGeneration: 'filter', watermark: false }
  }
];
