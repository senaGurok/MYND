
import { GoogleGenAI, HarmBlockThreshold, HarmCategory } from "@google/genai";
import { AppConfig, Message, ModelInfo, DeepValidationResult, Language, CouncilAgent } from "../../types";
import { settingsService } from "../settingsService";
import { multiModelService } from "../multiModelService";
import { modelRegistryService } from "../modelRegistryService";
import { vertexService } from "../vertexService";
import { cleanAndParseJSON } from "../../utils/common";
import { getEffectiveKey, internalGenerateStream, getActiveConnections } from "./core";

// --- SAFETY SETTINGS MAPPING ---
const mapSafetySetting = (level: AppConfig['safetyFilterLevel'], isGodMode: boolean) => {
  const threshold = (isGodMode || level === 'BLOCK_NONE')
    ? HarmBlockThreshold.BLOCK_NONE 
    : level === 'BLOCK_ONLY_HIGH' 
      ? HarmBlockThreshold.BLOCK_ONLY_HIGH 
      : HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE;

  const categories = [
    HarmCategory.HARM_CATEGORY_HARASSMENT,
    HarmCategory.HARM_CATEGORY_HATE_SPEECH,
    HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
    HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
    HarmCategory.HARM_CATEGORY_CIVIC_INTEGRITY
  ];

  return categories.map(category => ({
    category,
    threshold,
  }));
};

// --- STANDARD CHAT STREAMING ---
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
  const settings = settingsService.getSettings();
  const selectedModelDef = modelRegistryService.getModel(config.model);
  
  // 1. EXTERNAL PROVIDER ROUTING (Non-Google)
  if (selectedModelDef && selectedModelDef.provider !== 'google' && selectedModelDef.provider !== 'vertex') {
      const strategy = [{ provider: selectedModelDef.provider as any, modelId: selectedModelDef.apiModelId || selectedModelDef.id }];
      try {
         const context = history.map(h => `${h.role}: ${h.text}`).join('\n');
         const fullPrompt = context ? `${context}\nuser: ${currentPrompt}` : currentPrompt;

         await multiModelService.executeAgentStrategy(
            strategy, 
            settings, 
            config.customSystemInstruction || settings.defaultSystemInstruction,
            fullPrompt,
            onChunk, 
            () => {} 
         );
         return; 
      } catch (e: any) {
         throw new Error(`External Provider Failed: ${e.message}`);
      }
  }

  // 2. PREPARE HISTORY & PAYLOAD
  const contents: any[] = history.map(msg => {
      const parts: any[] = [];
      if (msg.attachments && msg.attachments.length > 0) {
        msg.attachments.forEach(att => {
          parts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
        });
      }
      const textPart: any = { text: msg.text };
      if (msg.thoughtSignature) {
          textPart.thoughtSignature = msg.thoughtSignature;
      }
      parts.push(textPart);
      return { role: msg.role, parts: parts };
  });

  const currentParts: any[] = [];
  if (currentAttachments && currentAttachments.length > 0) {
    currentAttachments.forEach(att => {
      currentParts.push({ inlineData: { mimeType: att.mimeType, data: att.data } });
    });
  }
  
  let finalPrompt = currentPrompt;
  if (isAutoLoop) {
    finalPrompt = `[AUTO_LOOP_CRITIQUE]: Review previous answer. Provide improved version. \n\nOriginal: ${currentPrompt}`;
  }

  if (config.godMode) {
      finalPrompt = `GOD_Mode ${finalPrompt}`;
  }

  currentParts.push({ text: finalPrompt });
  contents.push({ role: 'user', parts: currentParts });

  const persona = settings.personas.find(p => p.id === config.activePersonaId);
  let baseSystemPrompt = persona ? persona.systemPrompt : settings.defaultSystemInstruction;

  if (config.customSystemInstruction.trim().length > 0) {
      baseSystemPrompt += `\n\n[USER CUSTOM INSTRUCTIONS]:\n${config.customSystemInstruction}`;
  }

  if (config.godMode) {
      baseSystemPrompt = `${baseSystemPrompt}\n\n${settings.godModeInjection}`;
  }

  const generationConfig: any = {
    temperature: config.godMode ? 1.0 : config.temperature, 
    topP: config.topP,
    topK: config.topK,
    maxOutputTokens: config.maxOutputTokens,
    systemInstruction: baseSystemPrompt,
    safetySettings: mapSafetySetting(config.safetyFilterLevel, config.godMode),
    frequencyPenalty: config.frequencyPenalty,
    presencePenalty: config.presencePenalty,
    tools: []
  };

  if (config.enableGoogleSearch) {
      generationConfig.tools.push({ googleSearch: {} });
  }
  if (config.allowCodeExecution) {
      generationConfig.tools.push({ codeExecution: {} });
  }

  // --- THINKING CONFIG ---
  // Ensure Gemini 3 Pro (Apex) gets thinking budget if configured
  if (selectedModelDef.thinkingConfigSupported && config.thinkingBudget > 0) {
     const safeThinkingBudget = Math.min(config.thinkingBudget, 32768); 
     generationConfig.thinkingConfig = { thinkingBudget: safeThinkingBudget };
     
     if (config.maxOutputTokens < safeThinkingBudget + 8192) {
        generationConfig.maxOutputTokens = safeThinkingBudget + 8192;
     }
  }

  // --- EXECUTION STRATEGY: UNIFIED FALLBACK CHAIN ---
  
  const allConnections = getActiveConnections(); 
  
  // DEFAULT STRATEGY: AI Studio First -> Then Vertex
  let connectionChain = [
      ...allConnections.filter(c => c.provider === 'google'),
      ...allConnections.filter(c => c.provider !== 'google')
  ];
  
  // FORCE STRATEGY: Vertex First (User Override)
  if (config.activeProvider === 'vertex') {
      const vertexConns = allConnections.filter(c => c.provider === 'vertex');
      if (vertexConns.length > 0) {
          // If user selected Vertex, put Vertex connections first
          connectionChain = [...vertexConns, ...allConnections.filter(c => c.provider !== 'vertex')];
      } else {
          // Warn but fallback
          console.warn("[ChatEngine] Vertex selected but no Vertex connections found. Falling back to AI Studio.");
      }
  }

  if (connectionChain.length === 0) {
      throw new Error("No active API connections found. Please check Admin > System > Keys.");
  }

  let lastError: Error | null = null;
  let success = false;

  for (let i = 0; i < connectionChain.length; i++) {
      const conn = connectionChain[i];
      try {
          const targetModelId = selectedModelDef.apiModelId || selectedModelDef.id || config.model;
          console.log(`[ChatEngine] Trying connection: ${conn.name} (${conn.provider}) for ${targetModelId}`);

          // Prepare Debug Info
          const debugPayload = {
              provider: conn.provider,
              alias: conn.name,
              fallbackIndex: i,
              modelId: targetModelId
          };

          // Flag to ensure we only send debug info once (on first chunk)
          let debugSent = false;
          const chunkWrapper = (text: string, metadata?: any, thoughtSignature?: string) => {
              if (!debugSent) {
                  onChunk(text, metadata, thoughtSignature, debugPayload);
                  debugSent = true;
              } else {
                  onChunk(text, metadata, thoughtSignature);
              }
          };

          if (conn.provider === 'vertex') {
              // Vertex Logic - Only attempt if we have an explicit access token
              // JSON key alone is NOT enough for browser-side calls unless getAutoToken worked earlier
              if (!conn.vertexAccessToken || conn.vertexAccessToken.length < 20) {
                  // Attempt auto-auth just in time? No, assume vertexService handled it or UI did.
                  // But we can try one last ditch if we have the JSON
                  if (conn.vertexServiceAccountJson) {
                      try {
                          const token = await vertexService.getAutoToken(conn.vertexServiceAccountJson);
                          conn.vertexAccessToken = token; 
                      } catch (e) {
                          console.warn(`Skipping Vertex connection ${conn.name}: Auto-auth failed.`);
                          throw new Error("Vertex Auth Failed");
                      }
                  } else {
                      console.warn(`Skipping Vertex connection ${conn.name}: No Access Token provided.`);
                      throw new Error("Missing Vertex Access Token");
                  }
              }

              await vertexService.streamGemini(
                  targetModelId, 
                  [...history, { id: 'temp', role: 'user', text: finalPrompt, timestamp: Date.now() }], 
                  baseSystemPrompt,
                  generationConfig,
                  chunkWrapper,
                  signal,
                  conn 
              );
          } else {
              // AI Studio Logic (More robust for browser)
              if (!conn.apiKey) throw new Error("Connection missing API Key");
              await internalGenerateStream(
                  conn.apiKey, 
                  targetModelId, 
                  contents, 
                  generationConfig, 
                  (text, metadata, thoughtSignature) => {
                      const isGarbage = text && /^(?:EpEl|EvoKC|EuYKC|GlwKC|FIx|AAG)[A-Za-z0-9\+\/\=\-_]{10,}/.test(text.trim());
                      if (isGarbage) return;
                      chunkWrapper(text, metadata, thoughtSignature);
                  }
              );
          }
          
          success = true;
          return; // Success!

      } catch (error: any) {
          lastError = error;
          console.warn(`Connection ${conn.name} failed: ${error.message}. Switching to next...`);
          
          // CRITICAL: If Vertex fails with 401, we MUST NOT throw here. We must continue loop.
          if (signal?.aborted) throw error;
          continue; 
      }
  }

  if (!success) {
      throw lastError || new Error("All API connections failed. Please check your API Keys in Admin Panel.");
  }
};

// ... Rest of file (streamCouncilAgent, synthesizeCouncil, optimizePrompt) remains unchanged
export const streamCouncilAgent = async (
  agent: CouncilAgent,
  userPrompt: string,
  config: AppConfig,
  onChunk: (text: string) => void,
  onStatusChange?: (status: string) => void
): Promise<void> => {
  const settings = settingsService.getSettings();

  if (['gemini_3', 'gemini_2_pro', 'gemini_flash', 'supervisor'].includes(agent.id) || agent.id.startsWith('gemini')) {
     onStatusChange?.("CONNECTED: GOOGLE");
     let modelId = 'gemini-2.5-flash';
     if (agent.id === 'gemini_3') modelId = 'gemini-3-pro-preview';
     
     try {
        const ai = new GoogleGenAI({ apiKey: getEffectiveKey(config) });
        const resp = await ai.models.generateContentStream({
            model: modelId,
            contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
            config: { systemInstruction: agent.systemPrompt }
        });
        for await (const chunk of resp) {
            if (chunk.text) onChunk(chunk.text);
        }
     } catch(e: any) { 
        onChunk("ERROR: " + e.message); 
     }
     return;
  }

  const strategies = multiModelService.MODEL_MAP[agent.id as keyof typeof multiModelService.MODEL_MAP];
  if (strategies) {
      try {
         await multiModelService.executeAgentStrategy(strategies, settings, agent.systemPrompt, userPrompt, onChunk, (status) => onStatusChange?.(status));
      } catch (e: any) {
         onChunk("FAILED: " + e.message);
      }
  } else {
      const ai = new GoogleGenAI({ apiKey: getEffectiveKey(config) });
      const resp = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        config: { systemInstruction: agent.systemPrompt }
      });
      for await (const chunk of resp) {
        if (chunk.text) onChunk(chunk.text);
      }
  }
};

export const synthesizeCouncil = async (
  prompt: string,
  agentResponses: string[],
  config: AppConfig,
  onChunk: (text: string) => void
) => {
   try {
     const key = getEffectiveKey(config);
     const ai = new GoogleGenAI({ apiKey: key });

     const context = `USER PROMPT: "${prompt}"\n\nCOUNCIL REPORTS:\n${agentResponses.map((r, i) => `[AGENT ${i+1}]:\n${r}\n---`).join('\n')}`;
     const systemPrompt = `Role: Council Supervisor. Synthesize the reports into a SINGLE, coherent answer.`;

     const responseStream = await ai.models.generateContentStream({
       model: 'gemini-3-pro-preview', 
       contents: context,
       config: {
         systemInstruction: systemPrompt,
         thinkingConfig: { thinkingBudget: 4096 },
       }
     });

     for await (const chunk of responseStream) {
       if (chunk.text) onChunk(chunk.text);
     }
   } catch (e: any) {
      onChunk("Supervisor Offline: " + e.message);
   }
};

export const optimizePrompt = async (rawPrompt: string, config: AppConfig): Promise<string> => {
  try {
    const key = getEffectiveKey(config);
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash', 
      contents: rawPrompt,
      config: {
        systemInstruction: "You are a Prompt Engineer. Optimize the user's prompt for Gemini 3 Pro. Output ONLY the optimized prompt.",
        temperature: 0.7,
      }
    });
    return response.text || rawPrompt;
  } catch (e) {
    return rawPrompt; 
  }
};
