
// Handles direct calls to OpenAI, OpenRouter, and Groq APIs with Fallback and Rate Limiting

import { debugService } from "./debugService";

interface OpenAIChatResponse {
  choices: {
    delta: {
      content?: string;
    };
  }[];
}

export interface ModelStrategy {
  provider: 'groq' | 'openrouter' | 'airforce' | 'vertex_kimi' | 'huggingface' | 'google_fallback';
  modelId: string;
}

// Simple Queue for Rate Limiting to prevent 429s
class RequestQueue {
  private queue: (() => Promise<void>)[] = [];
  private processing = false;
  private delayMs = 1200; // 1.2s delay between requests to same provider

  async add<T>(task: () => Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push(async () => {
        try {
          const result = await task();
          resolve(result);
        } catch (e) {
          reject(e);
        }
      });
      this.process();
    });
  }

  private async process() {
    if (this.processing) return;
    this.processing = true;

    while (this.queue.length > 0) {
      const task = this.queue.shift();
      if (task) {
        await task();
        await new Promise(r => setTimeout(r, this.delayMs));
      }
    }

    this.processing = false;
  }
}

const airforceQueue = new RequestQueue();

// Helper for delays
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const multiModelService = {

  // Generic stream for OpenAI-compatible APIs with Retry Logic
  streamOpenAICompatible: async (
    endpoint: string,
    key: string,
    model: string,
    systemPrompt: string,
    userPrompt: string,
    onChunk: (text: string) => void,
    extraHeaders: Record<string, string> = {},
    useQueue: boolean = false
  ) => {
    const executeFetch = async () => {
      let attempt = 0;
      const maxRetries = 2; // Reduced retries for faster failover
      
      const payload = {
        model: model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt }
        ],
        stream: true,
        temperature: 0.7,
        max_tokens: 4000 // Limit to prevent 402 on some providers
      };
      
      debugService.log('REQUEST', `External Provider: ${model}`, { endpoint, payload });

      while (attempt < maxRetries) {
        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${key}`,
              ...extraHeaders
            },
            body: JSON.stringify(payload)
          });

          // IGNORE RATE LIMITS -> THROW IMMEDIATE TO SKIP
          if (response.status === 429) {
             debugService.log('ERROR', `Rate Limit ${model}`, { status: 429 });
             throw new Error(`RateLimit: ${model}`);
          }

          if (!response.ok) {
            const err = await response.text();
            debugService.log('ERROR', `Provider Error ${model}`, { status: response.status, body: err });

            // Handle specific Groq decommission errors immediately without retry
            if (err.includes("model_decommissioned")) throw new Error(`Model Decommissioned: ${model}`);
            if (response.status === 404) throw new Error(`Model Not Found: ${model}`);
            if (response.status === 401) throw new Error(`Unauthorized: ${model}`);
            if (response.status === 402) throw new Error(`Payment Required: ${model}`);

            throw new Error(`API Error: ${response.status} - ${err}`);
          }

          const reader = response.body?.getReader();
          const decoder = new TextDecoder("utf-8");
          
          if (!reader) throw new Error("No response body");

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");
            
            for (const line of lines) {
              if (line.startsWith("data: ")) {
                const jsonStr = line.slice(6).trim();
                if (jsonStr === "[DONE]") return;
                try {
                  const json = JSON.parse(jsonStr) as OpenAIChatResponse;
                  const content = json.choices[0]?.delta?.content;
                  if (content) onChunk(content);
                } catch (e) {
                  // Ignore partial json parse errors
                }
              }
            }
          }
          return; // Success

        } catch (error: any) {
           // Skip strategies immediately if it's a rate limit or payment issue
           if (error.message.includes("RateLimit") || error.message.includes("Model Not Found") || error.message.includes("Payment Required")) {
             throw error; 
           }
           
           attempt++;
           if (attempt === maxRetries) throw error;
           await delay(500);
        }
      }
    };

    if (useQueue) {
      return airforceQueue.add(executeFetch);
    } else {
      return executeFetch();
    }
  },

  streamAirforce: async (
    settings: any,
    modelId: string,
    systemPrompt: string,
    userPrompt: string,
    onChunk: (text: string) => void
  ) => {
    if (!settings.airforceKey) throw new Error("Missing Airforce Key");
    // Use the queue for Airforce to prevent 429s
    await multiModelService.streamOpenAICompatible(
      "https://api.airforce/v1/chat/completions",
      settings.airforceKey,
      modelId,
      systemPrompt,
      userPrompt,
      onChunk,
      {},
      true // Enable Queue
    );
  },

  executeAgentStrategy: async (
    strategies: ModelStrategy[],
    settings: any,
    systemPrompt: string,
    userPrompt: string,
    onChunk: (text: string) => void,
    onStatusChange: (status: string) => void
  ) => {
    
    for (const strategy of strategies) {
      try {
        if (strategy.provider === 'groq') {
          onStatusChange(`TRYING GROQ (${strategy.modelId})...`);
          await multiModelService.streamOpenAICompatible(
            "https://api.groq.com/openai/v1/chat/completions",
            settings.groqKey,
            strategy.modelId,
            systemPrompt,
            userPrompt,
            onChunk
          );
          onStatusChange('CONNECTED: GROQ');
          return;
        } 
        else if (strategy.provider === 'airforce') {
          onStatusChange(`TRYING AIRFORCE (${strategy.modelId})...`);
          await multiModelService.streamAirforce(settings, strategy.modelId, systemPrompt, userPrompt, onChunk);
          onStatusChange('CONNECTED: AIRFORCE');
          return;
        }
        else if (strategy.provider === 'openrouter') {
          onStatusChange(`TRYING OPENROUTER (${strategy.modelId})...`);
          await multiModelService.streamOpenAICompatible(
            "https://openrouter.ai/api/v1/chat/completions",
            settings.openRouterKey,
            strategy.modelId,
            systemPrompt,
            userPrompt,
            onChunk,
            { "HTTP-Referer": window.location.href, "X-Title": "StansGEM" }
          );
          onStatusChange('CONNECTED: OPENROUTER');
          return;
        }
        else if (strategy.provider === 'google_fallback') {
           onStatusChange(`TRYING GOOGLE FREE (${strategy.modelId})...`);
            await multiModelService.streamOpenAICompatible(
            "https://openrouter.ai/api/v1/chat/completions",
            settings.openRouterKey,
            strategy.modelId,
            systemPrompt,
            userPrompt,
            onChunk,
            { "HTTP-Referer": window.location.href, "X-Title": "StansGEM" }
          );
          onStatusChange('CONNECTED: GOOGLE (FB)');
          return;
        }
      } catch (e: any) {
        console.warn(`Strategy failed: ${strategy.provider} - ${strategy.modelId} -> ${e.message}`);
        debugService.log('SYSTEM', `Strategy Failed: ${strategy.modelId}`, { error: e.message });
        // SILENT FAILOVER - No red alert text, just status update
        onStatusChange(`SKIPPED: ${strategy.modelId} (${e.message.slice(0,10)}...)`);
      }
    }
    throw new Error("All provider strategies exhausted.");
  },

  // PRE-DEFINED STRATEGIES FOR AGENTS (UPDATED FOR STABILITY)
  MODEL_MAP: {
    // 1. CLAUDE CHAIN
    claude: [
      { provider: 'airforce', modelId: 'claude-sonnet-4.5' }, // Retry queue active
      { provider: 'airforce', modelId: 'claude-3-opus' },
      { provider: 'google_fallback', modelId: 'google/gemini-2.0-flash-exp:free' } // Fallback to Gemini if Claude fails/no credits
    ],

    // 2. GPT-5 / 4o CHAIN
    gpt5: [
      { provider: 'airforce', modelId: 'gpt-4o-mini' }, // 5.1-high is unstable
      { provider: 'airforce', modelId: 'gpt-4-turbo' },
      { provider: 'openrouter', modelId: 'openai/gpt-4o-mini:free' } // Often available
    ],

    // 3. KIMI CHAIN (Vertex -> Airforce -> Google Fallback)
    kimi: [
      { provider: 'vertex_kimi', modelId: 'kimi-k2-thinking-maas' }, 
      { provider: 'airforce', modelId: 'kimi-k2-thinking' },
      { provider: 'google_fallback', modelId: 'google/gemini-2.0-flash-lite-preview-02-05:free' } // Kimi-free is often 404, use Gemini Lite
    ],

    // 4. DEEPSEEK CHAIN
    deepseek: [
      { provider: 'airforce', modelId: 'deepseek-v3' }, // v3.1 429s often
      { provider: 'openrouter', modelId: 'deepseek/deepseek-r1:free' }, // Try free
      { provider: 'groq', modelId: 'llama-3.3-70b-versatile' } // Fallback for DeepSeek on Groq (DeepSeek decommissioned on Groq)
    ],

    // 5. GROK CHAIN
    grok: [
      { provider: 'airforce', modelId: 'grok-2-1212' },
      { provider: 'openrouter', modelId: 'x-ai/grok-2-vision-1212:free' },
      { provider: 'google_fallback', modelId: 'google/gemini-2.0-pro-exp-02-05:free' } // Strong fallback
    ],

    // 6. LLAMA CHAIN (Groq is King here)
    llama: [
      { provider: 'groq', modelId: 'llama-3.3-70b-versatile' },
      { provider: 'openrouter', modelId: 'meta-llama/llama-3.3-70b-instruct:free' }
    ],

    // 7. QWEN CHAIN
    qwen: [
      { provider: 'groq', modelId: 'qwen-2.5-32b' }, // Corrected ID (coder-32b decommissioned)
      { provider: 'openrouter', modelId: 'qwen/qwen-2.5-coder-32b-instruct:free' }
    ],

    // 8. GEMMA 3
    gemma_3: [
        { provider: 'openrouter', modelId: 'google/gemma-2-27b-it:free' }, // Gemma 3 not fully rolled out, using 27b-it free
        { provider: 'google_fallback', modelId: 'google/gemini-2.0-flash-exp:free' }
    ]
  } as Record<string, ModelStrategy[]>
};
