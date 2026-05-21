
import { settingsService } from "./settingsService";
import { debugService } from "./debugService";
import { Message, AppConfig, ApiConnection } from "../types";

export const vertexService = {
  
  /**
   * AUTO-AUTH: Requests a fresh token from the local Node.js server
   */
  getAutoToken: async (serviceAccountJson: string): Promise<string> => {
      try {
          const response = await fetch('http://localhost:3001/api/auth/vertex', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ serviceAccountJson })
          });

          if (!response.ok) {
              throw new Error("Local Auth Server Failed");
          }

          const data = await response.json();
          if (data.access_token) {
              return data.access_token;
          }
          throw new Error("No token returned");
      } catch (e: any) {
          console.error("Vertex Auth Error:", e);
          throw new Error(`Vertex Auth Failed: ${e.message}. Ensure local server is running or enter Access Token manually.`);
      }
  },

  /**
   * Helper to format Model ID for Vertex
   * Gemini 3 Pro Preview might need a specific publisher path
   */
  formatModelId: (modelId: string, projectId: string, location: string): string => {
      // Clean up common aliases
      let cleanId = modelId;
      if (modelId === 'gemini-3-pro-preview') cleanId = 'gemini-3.0-pro-preview-02-05'; // Explicit version often helps on Vertex
      if (modelId === 'gemini-2.5-flash') cleanId = 'gemini-2.0-flash-001'; // Map Flash 2.5 alias to Vertex equivalent

      // Vertex usually expects: `projects/${projectId}/locations/${location}/publishers/google/models/${modelId}`
      return `projects/${projectId}/locations/${location}/publishers/google/models/${cleanId}`;
  },

  /**
   * Universal Vertex AI Generator (Non-Streaming)
   */
  generateContent: async (
    modelId: string,
    prompt: string,
    systemInstruction?: string,
    config?: any
  ): Promise<string> => {
      const settings = settingsService.getSettings();
      let conn = settings.apiConnections.find(c => c.provider === 'vertex' && c.isEnabled);
      
      // Fallback to legacy config if no connection found
      if (!conn) {
          const legacy = settings.vertexConfig;
          if (legacy?.serviceAccountJson) {
              conn = {
                  id: 'temp_vertex',
                  name: 'Vertex Legacy',
                  provider: 'vertex',
                  isEnabled: true,
                  priority: 0,
                  vertexProjectId: legacy.projectId,
                  vertexServiceAccountJson: legacy.serviceAccountJson,
                  vertexAccessToken: legacy.accessToken
              };
          }
      }

      // NO MOCKS: If no connection, fail.
      if (!conn || !conn.vertexProjectId) {
          throw new Error("Vertex Connection Not Configured. Please check Admin Panel.");
      }

      // AUTO-AUTH CHECK
      let accessToken = conn.vertexAccessToken;
      if (!accessToken || accessToken.length < 20) {
          if (conn.vertexServiceAccountJson) {
              accessToken = await vertexService.getAutoToken(conn.vertexServiceAccountJson);
              conn.vertexAccessToken = accessToken;
          } else {
              throw new Error("No Access Token or Service Account JSON provided for Vertex.");
          }
      }

      const projectId = conn.vertexProjectId;
      const location = conn.vertexLocation || "us-central1";
      
      // Use helper for correct endpoint formatting
      // Note: generateContent endpoint on Vertex API
      const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/${modelId}:generateContent`;

      const payload = {
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          systemInstruction: systemInstruction ? { parts: [{ text: systemInstruction }] } : undefined,
          generationConfig: config
      };

      try {
          const response = await fetch(endpoint, {
              method: 'POST',
              headers: { 
                  "Content-Type": "application/json", 
                  "Authorization": `Bearer ${accessToken}`
              },
              body: JSON.stringify(payload)
          });

          if (!response.ok) {
              const err = await response.text();
              throw new Error(`Vertex API Error ${response.status}: ${err}`);
          }

          const data = await response.json();
          return data.candidates?.[0]?.content?.parts?.[0]?.text || "";

      } catch (e: any) {
          console.error("Vertex Generate Error:", e);
          throw e;
      }
  },

  /**
   * ROBUST STREAMING FOR VERTEX AI
   */
  streamGemini: async (
    modelId: string,
    history: Message[],
    systemInstruction: string,
    generationConfig: any,
    onChunk: (text: string) => void,
    signal?: AbortSignal,
    connection?: ApiConnection
  ) => {
      let conn = connection;
      if (!conn) {
          const settings = settingsService.getSettings();
          conn = settings.apiConnections.find(c => c.provider === 'vertex' && c.isEnabled);
      }

      if (!conn || !conn.vertexProjectId) throw new Error("No active Vertex connection found.");

      // AUTO-AUTH CHECK
      let accessToken = conn.vertexAccessToken;
      if (!accessToken || accessToken.length < 20) {
          if (conn.vertexServiceAccountJson) {
              accessToken = await vertexService.getAutoToken(conn.vertexServiceAccountJson);
              conn.vertexAccessToken = accessToken; // Cache it
              console.log("[Vertex] Auto-Auth Successful");
          } else {
              throw new Error("Vertex requires an Access Token or JSON key.");
          }
      }

      const projectId = conn.vertexProjectId;
      const location = conn.vertexLocation || "us-central1";
      
      // Construct Endpoint
      const endpoint = `https://${location}-aiplatform.googleapis.com/v1/projects/${projectId}/locations/${location}/publishers/google/models/${modelId}:streamGenerateContent`;

      const contents = history.map(msg => ({
          role: msg.role === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }]
      }));

      const payload = {
          contents: contents,
          systemInstruction: { parts: [{ text: systemInstruction }] },
          generationConfig: {
              temperature: generationConfig.temperature,
              topP: generationConfig.topP,
              topK: generationConfig.topK,
              maxOutputTokens: generationConfig.maxOutputTokens,
              frequencyPenalty: generationConfig.frequencyPenalty,
              presencePenalty: generationConfig.presencePenalty,
          },
          tools: generationConfig.tools
      };

      debugService.log('REQUEST', `Vertex Gemini Stream (${modelId})`, { endpoint });

      try {
          const response = await fetch(endpoint, {
              method: 'POST',
              headers: {
                  "Content-Type": "application/json",
                  "Authorization": `Bearer ${accessToken}`
              },
              body: JSON.stringify(payload),
              signal
          });

          if (!response.ok) {
              const errText = await response.text();
              throw new Error(`Vertex Error ${response.status}: ${errText}`);
          }

          if (!response.body) throw new Error("No response body");

          const reader = response.body.getReader();
          const decoder = new TextDecoder("utf-8");
          let buffer = "";

          while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              
              const chunk = decoder.decode(value, { stream: true });
              buffer += chunk;

              let boundaryIndex;
              while ((boundaryIndex = findJSONBoundary(buffer)) !== -1) {
                  const jsonStr = buffer.slice(0, boundaryIndex + 1);
                  buffer = buffer.slice(boundaryIndex + 1);
                  
                  const cleanJson = jsonStr.replace(/^[\s,\[]+/, '').trim();
                  
                  if (cleanJson.length > 2) { 
                      try {
                          const json = JSON.parse(cleanJson);
                          const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
                          if (text) onChunk(text);
                      } catch (e) {
                          // Silent fail on partial chunks
                      }
                  }
              }
          }

      } catch (e: any) {
          if (e.name === 'AbortError') {
              console.log("Vertex Stream Aborted");
          } else {
              debugService.log('ERROR', 'Vertex Stream Fail', { msg: e.message });
              throw e;
          }
      }
  }
};

// Helper: Finds the closing brace of the first JSON object in buffer
function findJSONBoundary(str: string): number {
    let depth = 0;
    let inString = false;
    let escape = false;

    for (let i = 0; i < str.length; i++) {
        const char = str[i];
        
        if (escape) {
            escape = false;
            continue;
        }
        
        if (char === '\\') {
            escape = true;
            continue;
        }

        if (char === '"') {
            inString = !inString;
            continue;
        }

        if (!inString) {
            if (char === '{') depth++;
            else if (char === '}') {
                depth--;
                if (depth === 0) return i; // Found closing brace
            }
        }
    }
    return -1;
}
