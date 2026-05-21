
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AppConfig } from "../types";
import { PromptAnalysis, PromptRefinement, EnhancementMode } from "../types/enhance";
import { getEffectiveKey } from "./ai/core";
import { cleanAndParseJSON } from "../utils/common"; 
import { vertexService } from "./vertexService";
import { settingsService } from "./settingsService";

// --- JSON SCHEMAS FOR STRICT TYPING ---

const ANALYSIS_SCHEMA: Schema = {
  type: Type.OBJECT,
  properties: {
    scores: {
      type: Type.OBJECT,
      properties: {
        clarity: { type: Type.NUMBER, description: "Score 0-100" },
        context: { type: Type.NUMBER, description: "Score 0-100" },
        constraints: { type: Type.NUMBER, description: "Score 0-100" },
        feasibility: { type: Type.NUMBER, description: "Score 0-100" },
      },
      required: ["clarity", "context", "constraints", "feasibility"]
    },
    critical_issues: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "List of critical weaknesses in the prompt."
    },
    suggestions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Actionable suggestions for improvement."
    },
    reasoning: {
      type: Type.STRING,
      description: "Brief explanation of the analysis."
    }
  },
  required: ["scores", "critical_issues", "suggestions", "reasoning"]
};

// --- HELPER: FALLBACK GENERATOR ---
const generateWithFallback = async (
    modelId: string, 
    prompt: string, 
    systemPrompt: string, 
    jsonSchema: Schema, 
    config: AppConfig,
    signal?: AbortSignal
): Promise<string> => {
    let rawText = "";
    let errorLog: string[] = [];

    // STRATEGY 1: VERTEX AI (If selected)
    if (config.activeProvider === 'vertex') {
        try {
            console.log("[Enhancer] Attempting Vertex AI...");
            // Check if we have a token, if not try to get one or fail fast to fallback
            const settings = settingsService.getSettings();
            const hasToken = settings.vertexConfig.accessToken || settings.vertexConfig.serviceAccountJson;
            
            if (!hasToken) throw new Error("Vertex Credentials Missing");

            rawText = await vertexService.generateContent(
                modelId,
                prompt,
                systemPrompt,
                {
                    responseMimeType: "application/json",
                    responseSchema: jsonSchema,
                    temperature: 0.7
                }
            );
            return rawText; // Success
        } catch (e: any) {
            console.warn("[Enhancer] Vertex Failed, switching to Fallback (Studio)...", e.message);
            errorLog.push(`Vertex: ${e.message}`);
            // Continue to Strategy 2
        }
    }

    // STRATEGY 2: AI STUDIO (Standard API Key)
    try {
        if (signal?.aborted) throw new Error("ABORT_SIGNAL");
        
        console.log("[Enhancer] Attempting AI Studio (Standard)...");
        // Force 'studio' to get the API Key specifically
        const apiKey = getEffectiveKey(config, 'studio'); 
        
        if (!apiKey) throw new Error("No Fallback API Key found in settings.");

        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
            model: modelId,
            contents: prompt,
            config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                responseSchema: jsonSchema,
                temperature: 0.7
            }
        });
        
        if (response.text) return response.text;
        throw new Error("Empty response from AI Studio");

    } catch (e: any) {
        errorLog.push(`Studio: ${e.message}`);
        if (e.message === "ABORT_SIGNAL") throw e;
        throw new Error(`All Enhancement Strategies Failed.\n${errorLog.join('\n')}`);
    }
};

export const promptEnhancementService = {

  /**
   * STEP 1: ANALYZE
   * Kullanıcının girdiği promptu analiz eder ve puanlar.
   */
  analyze: async (prompt: string, config: AppConfig, signal?: AbortSignal): Promise<PromptAnalysis> => {
    // Model Selection: Upgraded to Pro for deeper reasoning
    const modelId = 'gemini-3-pro-preview'; 

    const systemPrompt = `
    ROLE: Elite Prompt Engineer & Auditor.
    TASK: Analyze the user's prompt based on the PROMPT Framework:
    1. Clarity: Is the intent unambiguous?
    2. Context: Is there enough background info?
    3. Constraints: Are format/length/style limits defined?
    4. Feasibility: Can an LLM realisticly perform this?

    OUTPUT: Strict JSON matching the schema.
    LANGUAGE: Analysis content must be in TURKISH.
    `;

    try {
      const rawText = await generateWithFallback(
          modelId, 
          prompt, 
          systemPrompt, 
          ANALYSIS_SCHEMA, 
          config, 
          signal
      );

      const raw = cleanAndParseJSON(rawText);
      
      // Calculate derived metrics
      const totalScore = Math.round(
        ((raw.scores?.clarity || 0) * 0.4) + 
        ((raw.scores?.context || 0) * 0.3) + 
        ((raw.scores?.constraints || 0) * 0.2) + 
        ((raw.scores?.feasibility || 0) * 0.1)
      );

      let grade: any = 'F';
      if (totalScore >= 95) grade = 'S';
      else if (totalScore >= 85) grade = 'A';
      else if (totalScore >= 70) grade = 'B';
      else if (totalScore >= 50) grade = 'C';
      else if (totalScore >= 30) grade = 'D';

      return {
        scores: raw.scores || { clarity: 0, context: 0, constraints: 0, feasibility: 0 },
        critical_issues: raw.critical_issues || [],
        suggestions: raw.suggestions || [],
        reasoning: raw.reasoning || "Analiz tamamlandı.",
        totalScore,
        grade
      };

    } catch (error: any) {
      if (error.message === "ABORT_SIGNAL") throw error;
      console.error("Prompt Analysis Critical Failure:", error);
      throw error;
    }
  },

  /**
   * STEP 2: ENHANCE (REWRITE)
   * Analiz sonuçlarına ve seçilen moda göre promptu yeniden yazar.
   */
  enhance: async (
    originalPrompt: string, 
    analysis: PromptAnalysis, 
    mode: EnhancementMode, 
    config: AppConfig,
    signal?: AbortSignal
  ): Promise<PromptRefinement> => {
    // Enhancement requires a smarter model
    const modelId = 'gemini-3-pro-preview';

    // Dynamic instructions based on mode
    let modeInstruction = "";
    switch(mode) {
      case 'deep_research':
        modeInstruction = "FOCUS: Deep Dive, Fact-Checking, Academic Rigor. Add requirements for citations and multi-step reasoning.";
        break;
      case 'deep_thinking':
        modeInstruction = "FOCUS: Logic, Step-by-Step Chain of Thought, Edge Case Analysis. Force the model to think before answering.";
        break;
      case 'coder':
        modeInstruction = "FOCUS: Clean Architecture, Type Safety, Error Handling, Modern Best Practices. Request full code blocks.";
        break;
      case 'creative':
        modeInstruction = "FOCUS: Vivid Imagery, Emotional Tone, Narrative Arc, Unconventional Angles.";
        break;
      case 'standard':
      default:
        modeInstruction = "FOCUS: Clarity, Conciseness, Actionability. Standard optimization.";
    }

    const systemPrompt = `
    ROLE: Master Prompt Architect.
    TASK: Rewrite the user's prompt to maximize LLM performance (Gemini 3 Pro).
    
    INPUT CONTEXT:
    - User's Original Prompt: "${originalPrompt}"
    - Issues Identified: ${analysis.critical_issues.join(", ")}
    - Suggestions: ${analysis.suggestions.join(", ")}
    
    MODE DIRECTIVE: ${modeInstruction}
    
    REQUIREMENTS:
    1. Apply advanced prompting techniques (Chain-of-Thought, Few-Shot, Persona Injection) where appropriate.
    2. Output strictly JSON.
    3. LANGUAGE: The enhanced prompt must be in the SAME LANGUAGE as the original (mostly Turkish).
    `;

    // Schema for Refinement
    const REFINEMENT_SCHEMA: Schema = {
      type: Type.OBJECT,
      properties: {
        enhancedPrompt: { type: Type.STRING },
        changelog: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "List of specific improvements made."
        }
      },
      required: ["enhancedPrompt", "changelog"]
    };

    try {
      const rawText = await generateWithFallback(
          modelId, 
          "Enhance this prompt now.", 
          systemPrompt, 
          REFINEMENT_SCHEMA, 
          config, 
          signal
      );

      const raw = cleanAndParseJSON(rawText);

      return {
        originalPrompt,
        enhancedPrompt: raw.enhancedPrompt || originalPrompt,
        changelog: raw.changelog || ["Optimization applied."],
        mode
      };

    } catch (error: any) {
      if (error.message === "ABORT_SIGNAL") throw error;
      console.error("Prompt Enhancement Critical Failure:", error);
      throw error;
    }
  }
};
