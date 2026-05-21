import { GoogleGenAI } from "@google/genai";
import { AppConfig } from "../../types";
import { ImageGenerationConfig, IMAGE_MODELS } from "../../types/image";
import { settingsService } from "../settingsService";
import { getEffectiveKey } from "./core";

export interface ImageGenResult {
    success: boolean;
    data?: string; 
    text?: string; 
    usedModel?: string;
}

// --- VERTEX AI IMAGEN CALLER ---
const generateImageViaVertex = async (prompt: string, modelId: string, imageConfig: ImageGenerationConfig): Promise<ImageGenResult> => {
    const settings = settingsService.getSettings();
    const { projectId, location, accessToken } = settings.vertexConfig;

    if (!accessToken || accessToken.length < 20) {
        throw new Error("Invalid Vertex Access Token. Please check Admin > System > Vertex AI.");
    }

    const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/${modelId}:predict`;

    const payload = {
        instances: [
            { prompt: prompt }
        ],
        parameters: {
            sampleCount: 1,
            aspectRatio: imageConfig.aspectRatio,
            outputOptions: {
                mimeType: imageConfig.outputFormat
            },
            personGeneration: "allow_adult" 
        }
    };

    console.log(`[Vertex Image] Calling ${modelId}...`);

    try {
        const response = await fetch(endpoint, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Vertex API Error (${response.status}): ${errorText}`);
        }

        const data = await response.json();
        const base64Image = data.predictions?.[0]?.bytesBase64Encoded || data.predictions?.[0]?.image?.imageBytes;

        if (base64Image) {
            return { success: true, data: base64Image, usedModel: modelId };
        } else {
            throw new Error("Vertex returned no image data.");
        }

    } catch (e: any) {
        throw e;
    }
};

// --- HIERARCHICAL FALLBACK ENGINE ---
const FALLBACK_CHAIN: string[] = [
    'gemini-3-pro-image-preview',
    'gemini-2.5-flash-image',
    'imagen-3.0-generate-001', 
    'gemini-2.0-pro-exp-02-05',
    'gemini-2.0-flash-exp'
];

export const generateImage = async (prompt: string, config: AppConfig, imageConfig: ImageGenerationConfig): Promise<ImageGenResult> => {
    const settings = settingsService.getSettings();
    
    // Determine starting point
    let startIndex = FALLBACK_CHAIN.indexOf(imageConfig.modelId);
    if (startIndex === -1) startIndex = 0; 

    // Helper: Execute specific model logic
    const attemptGeneration = async (modelId: string): Promise<ImageGenResult> => {
        const modelDef = IMAGE_MODELS.find(m => m.id === modelId) || 
                         IMAGE_MODELS.find(m => m.id === 'gemini-3-pro-image-preview'); 

        const isVertex = modelDef?.provider === 'vertex' || modelId.startsWith('imagen');
        
        console.log(`[Image Engine] Attempting: ${modelId} (Provider: ${isVertex ? 'Vertex' : 'Studio'})`);

        // STRATEGY A: VERTEX AI (Imagen)
        if (isVertex) {
            try {
                return await generateImageViaVertex(prompt, modelId, imageConfig);
            } catch (e: any) {
                if (e.message?.includes('404') || e.message?.includes('429') || e.message?.includes('403') || e.message?.includes('PERMISSION_DENIED')) {
                    throw new Error("FALLBACK_TRIGGER");
                }
                throw e; 
            }
        }

        // STRATEGY B: GEMINI STUDIO (generateContent)
        try {
            const key = getEffectiveKey(config);
            const ai = new GoogleGenAI({ apiKey: key });
            
            // For Gemini 3 Pro Image, we can pass imageConfig directly
            const reqConfig: any = {};
            if (modelId.includes('gemini-3-pro-image')) {
                reqConfig.imageConfig = {
                    aspectRatio: imageConfig.aspectRatio,
                    imageSize: imageConfig.resolution || '1K'
                }
            }

            const response = await ai.models.generateContent({
                model: modelId,
                contents: { parts: [{ text: prompt }] },
                config: reqConfig
            });

            // Extract Inline Data
            if (response.candidates && response.candidates[0]?.content?.parts) {
                for (const part of response.candidates[0].content.parts) {
                    if (part.inlineData && part.inlineData.data) {
                        return { success: true, data: part.inlineData.data, usedModel: modelId };
                    }
                }
            }
            
            // If no image, maybe it refused
            const textPart = response.candidates?.[0]?.content?.parts?.find(p => p.text);
            if (textPart?.text) return { success: false, text: textPart.text, usedModel: modelId };
            
            throw new Error("Gemini returned no visual data.");

        } catch (e: any) {
            if (e.message?.includes('429') || e.message?.includes('404') || e.message?.includes('403') || e.message?.includes('PERMISSION_DENIED')) {
                throw new Error("FALLBACK_TRIGGER");
            }
            throw e;
        }
    };

    // --- RECURSIVE CHAIN EXECUTION ---
    
    // Attempt the selected model first
    try {
        return await attemptGeneration(imageConfig.modelId);
    } catch (e: any) {
        if (e.message === "FALLBACK_TRIGGER" || e.message.includes('API Error')) {
            console.warn(`[Image Engine] ${imageConfig.modelId} failed. Starting Fallback Chain... Error: ${e.message}`);
            
            // Try rest of chain
            for (let i = 0; i < FALLBACK_CHAIN.length; i++) {
                const currentModel = FALLBACK_CHAIN[i];
                if (currentModel === imageConfig.modelId) continue; // Skip what we just tried

                try {
                    return await attemptGeneration(currentModel);
                } catch (fbError: any) {
                    console.warn(`Fallback ${currentModel} failed: ${fbError.message}`);
                    continue;
                }
            }
        }
        return { success: false, text: `Generation Failed: ${e.message}` };
    }

    return { success: false, text: "All visual engines exhausted." };
}