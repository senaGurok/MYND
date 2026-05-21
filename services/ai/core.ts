import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { AppConfig, ApiConnection } from "../../types";
import { settingsService } from "../settingsService";

// Artificial delay for visual pacing
export const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Returns a sorted list of active API connections for the specified provider (or all if not specified)
 */
export const getActiveConnections = (provider?: 'google' | 'vertex'): ApiConnection[] => {
    const settings = settingsService.getSettings();
    let connections = settings.apiConnections || [];
    
    // Filter enabled
    connections = connections.filter(c => c.isEnabled);
    
    // Filter by provider type if requested (google covers both 'google' and 'vertex' usually for fallback logic, but here we strictly separate if needed)
    if (provider) {
        if (provider === 'vertex') {
            connections = connections.filter(c => c.provider === 'vertex');
        } else {
            // 'google' typically means AI Studio
            connections = connections.filter(c => c.provider === 'google');
        }
    }
    
    // Sort by priority (0 is highest)
    return connections.sort((a, b) => a.priority - b.priority);
};

// Retry wrapper with exponential backoff
const withRetry = async <T>(fn: () => Promise<T>, retries = 3, baseDelay = 1000): Promise<T> => {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error: any) {
      attempt++;
      if (attempt > retries) throw error;
      
      const isRateLimit = error.message?.includes('429') || error.status === 429;
      const isServiceError = error.message?.includes('503') || error.status === 503;
      
      if (!isRateLimit && !isServiceError) throw error;

      const delay = baseDelay * Math.pow(2, attempt - 1);
      console.warn(`[Gemini Core] Retry attempt ${attempt}/${retries} in ${delay}ms...`);
      await wait(delay);
    }
  }
};

/**
 * LEGACY COMPATIBILITY HELPER
 * Tries to find a single working key for simple calls (non-streaming)
 */
export const getEffectiveKey = (config: AppConfig, overrideProvider?: 'studio' | 'vertex') => {
    // Determine which provider type to look for
    // If 'studio' is requested (or default), map it to 'google' for getActiveConnections
    const requestedProvider = overrideProvider || config.activeProvider;
    const providerToCheck = requestedProvider === 'vertex' ? 'vertex' : 'google';

    const connections = getActiveConnections(providerToCheck);
    
    if (connections.length > 0) {
        const conn = connections[0];
        if (conn.provider === 'vertex') {
            // For Vertex, we ideally need token, but might fallback to API Key if set
            return conn.vertexAccessToken || conn.apiKey || "";
        }
        return conn.apiKey || "";
    }

    // Fallback to legacy settings if migration failed
    const settings = settingsService.getSettings();
    if (providerToCheck === 'vertex') return settings.vertexConfig?.apiKey || "";
    return settings.globalApiKey || process.env.API_KEY || "";
};

// Core Streaming Helper that accepts a specific API Key
export const internalGenerateStream = async (
  key: string,
  model: string,
  contents: any[],
  generationConfig: any,
  onChunk: (text: string, metadata?: any, thoughtSignature?: string) => void
) => {
    if (!key) throw new Error("API Key is missing for this connection.");
    
    const ai = new GoogleGenAI({ apiKey: key });
    const payload = { model, contents, config: generationConfig };
    
    await withRetry(async () => {
      const responseStream = await ai.models.generateContentStream(payload);

      for await (const chunk of responseStream) {
        const c = chunk as GenerateContentResponse;
        const text = c.text || "";
        
        const metadata = c.candidates?.[0]?.groundingMetadata;

        let thoughtSignature: string | undefined;
        const parts = c.candidates?.[0]?.content?.parts;
        if (parts) {
            for (const part of parts) {
                if ((part as any).thoughtSignature) {
                    thoughtSignature = (part as any).thoughtSignature;
                }
            }
        }

        if (text || metadata || thoughtSignature) {
            onChunk(text, metadata, thoughtSignature);
        }
      }
    });
};