import { EnrichedModelData, GeminiAPIModel, ModelCapability, RateLimit } from "../types/models";
import { MODEL_DATA_REGISTRY, FALLBACK_MODEL_ID } from "../constants/modelData";
import { settingsService } from "./settingsService";
import { storageService } from "./storageService";

const REGISTRY_CACHE_KEY = 'mynd_model_registry_v2'; 
const CACHE_TTL = 1000 * 60 * 60 * 24; 

interface RegistryCache {
  timestamp: number;
  models: EnrichedModelData[];
}

export const modelRegistryService = {
  
  /**
   * Fetches models from Google API and merges with internal Gold Standard data.
   */
  getModels: async (forceRefresh: boolean = false): Promise<EnrichedModelData[]> => {
    const settings = settingsService.getSettings();
    const creds = settingsService.getCredentials();
    const overrides = settings.models || [];

    const applyOverrides = (models: EnrichedModelData[]): EnrichedModelData[] => {
        return models.map(m => {
            const override = overrides.find(o => o.id === m.id);
            if (override) {
                return {
                    ...m,
                    displayName: override.name || m.displayName,
                    isHidden: override.isHidden || false,
                    defaultParams: override.defaultParams || m.defaultParams 
                };
            }
            return m;
        }).filter(m => !m.isHidden); 
    };

    // 1. Try Cache First
    if (!forceRefresh) {
        const cachedRaw = localStorage.getItem(REGISTRY_CACHE_KEY);
        if (cachedRaw) {
            try {
                const cache: RegistryCache = JSON.parse(cachedRaw);
                if (Date.now() - cache.timestamp < CACHE_TTL) {
                    return applyOverrides(cache.models);
                }
            } catch (e) {
                // Silent fail
            }
        }
    }

    // 2. Define Key Strategy Chain (Updated to include Env Var)
    const keyChain = [
        settings.globalApiKey,       
        creds.STUDIO_MAIN,
        process.env.API_KEY // Added Fallback
    ].filter(k => k && k.length > 10); 

    let fetchedApiModels: GeminiAPIModel[] = [];
    
    // 3. Attempt Fetch with Key Rotation
    if (keyChain.length > 0) {
        for (const apiKey of keyChain) {
            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`);
                
                if (response.ok) {
                    const data = await response.json();
                    fetchedApiModels = data.models || [];
                    break; // Stop if successful
                }
            } catch (e) {
                // Silent catch
            }
        }
    }

    let mergedModels: EnrichedModelData[] = [];

    // Map API results if we have them
    if (fetchedApiModels.length > 0) {
        mergedModels = fetchedApiModels.map(apiModel => {
            const cleanId = apiModel.name.replace('models/', '');
            const goldStandard = MODEL_DATA_REGISTRY[cleanId];

            if (goldStandard) {
                return {
                    ...goldStandard,
                    contextWindow: apiModel.inputTokenLimit || goldStandard.contextWindow,
                    maxOutputTokens: apiModel.outputTokenLimit || goldStandard.maxOutputTokens,
                };
            } else {
                const capabilities: ModelCapability[] = ['text_generation'];
                if (cleanId.includes('vision') || cleanId.includes('pro')) capabilities.push('vision_analysis');
                
                return {
                    id: cleanId,
                    displayName: apiModel.displayName || cleanId,
                    description: apiModel.description || "Newly discovered model.",
                    provider: 'google',
                    releaseStage: cleanId.includes('preview') ? 'preview' : 'stable',
                    contextWindow: apiModel.inputTokenLimit || 32000,
                    maxOutputTokens: apiModel.outputTokenLimit || 8192,
                    capabilities,
                    rateLimit: { rpm: 60, tpm: 100000, rpd: 1000 },
                    icon: 'Box',
                    color: '#94a3b8',
                    recommendedFor: ['General Tasks'],
                    systemInstructionSupported: true,
                    jsonModeSupported: false,
                    thinkingConfigSupported: false,
                    defaultParams: { temperature: 0.7, topP: 0.95, topK: 40 }
                };
            }
        });
    }

    // Inject Missing Gold Standard Models
    Object.values(MODEL_DATA_REGISTRY).forEach(goldModel => {
        if (!mergedModels.find(m => m.id === goldModel.id)) {
            mergedModels.push(goldModel);
        }
    });

    const cachePayload: RegistryCache = {
        timestamp: Date.now(),
        models: mergedModels
    };
    localStorage.setItem(REGISTRY_CACHE_KEY, JSON.stringify(cachePayload));

    return applyOverrides(mergedModels);
  },

  getModel: (id: string): EnrichedModelData => {
      const cachedRaw = localStorage.getItem(REGISTRY_CACHE_KEY);
      let registry = Object.values(MODEL_DATA_REGISTRY);
      if (cachedRaw) {
          try { registry = JSON.parse(cachedRaw).models; } catch(e) {}
      }

      let model = registry.find(m => m.id === id) || MODEL_DATA_REGISTRY[FALLBACK_MODEL_ID] || MODEL_DATA_REGISTRY['gemini-2.5-flash'];

      const settings = settingsService.getSettings();
      const override = settings.models?.find(m => m.id === id);
      
      if (override) {
          model = {
              ...model,
              displayName: override.name || model.displayName,
              isHidden: override.isHidden || false,
              defaultParams: override.defaultParams || model.defaultParams 
          };
      }

      return model;
  }
};