
// FACADE FILE - Re-exports modular engines
// This ensures backward compatibility with existing imports.

import { Message, AppConfig, ModelInfo } from "../types";
import { streamGeminiResponse as originalStream } from "./ai/chatEngine";
import { getEffectiveKey } from "./ai/core";
import { GoogleGenAI } from "@google/genai";
import { settingsService } from "./settingsService"; // Added

// 1. Shared Utils
export { estimateTokens, calculateCost, calculateCostTRY } from "../utils/common";

// 2. Core Types & Helpers
export * from "./ai/core";

// 3. Modular Engines
export * from "./ai/chatEngine";
export * from "./ai/researchEngine";
export * from "./ai/thinkingEngine";
export * from "./ai/imageEngine";
export { promptEnhancementService } from "./promptEnhancementService"; // NEW

// 4. Registry
export { modelRegistryService } from "./modelRegistryService";

// Helper override for App.tsx compatibility if needed, though useChatLogic calls directly.
export const streamGeminiResponse = async (
  history: Message[],
  currentPrompt: string,
  currentAttachments: { mimeType: string, data: string }[] | undefined,
  config: AppConfig,
  onChunk: (text: string, groundingMetadata?: any, thoughtSignature?: string, debugInfo?: any) => void,
  isAutoLoop: boolean = false,
  onMetadata?: (info: ModelInfo) => void,
  signal?: AbortSignal
) => {
    return originalStream(history, currentPrompt, currentAttachments, config, onChunk, isAutoLoop, onMetadata, signal);
}

// --- PROMPT OPTIMIZER V2 (GAME ENHANCED) ---
export const optimizePrompt = async (rawPrompt: string, config: AppConfig): Promise<string> => {
  try {
    const key = getEffectiveKey(config);
    const ai = new GoogleGenAI({ apiKey: key });
    
    // Get dynamic instruction from settings
    const settings = settingsService.getSettings();
    const enhancerPrompt = settings.promptEnhancerSystemPrompt;

    // We use Flash for optimization as it's fast and cheap
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: rawPrompt,
      config: {
        systemInstruction: enhancerPrompt,
        temperature: 0.7,
      }
    });
    return response.text || rawPrompt;
  } catch (e) {
    console.warn("Prompt Optimization Failed:", e);
    return rawPrompt; 
  }
};
