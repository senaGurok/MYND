
// Helper for Token Estimation (Approximate)
export const estimateTokens = (text: string): number => {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
};

export const calculateCost = (inputTokens: number, outputTokens: number, modelId: string): number => {
  const isPro = modelId.includes('pro');
  const inputPrice = isPro ? 1.25 : 0.075; 
  const outputPrice = isPro ? 5.00 : 0.30; 

  const inputCost = (inputTokens / 1_000_000) * inputPrice;
  const outputCost = (outputTokens / 1_000_000) * outputPrice;
  return inputCost + outputCost;
};

export const calculateCostTRY = (costUSD: number): number => {
  return costUSD * 35.5; 
};

// ROBUST JSON PARSER v2.0 (Surgical Extraction)
export const cleanAndParseJSON = (text: string): any => {
    if (!text) return {};
    
    try {
        // 1. Find the absolute outer bounds of the JSON object
        const firstOpen = text.indexOf('{');
        const lastClose = text.lastIndexOf('}');

        if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
            // Extract purely the JSON part, ignoring pre/post text
            let potentialJson = text.substring(firstOpen, lastClose + 1);
            
            // 2. Cleanup common LLM artifacts within the block
            potentialJson = potentialJson
                .replace(/\\n/g, " ")  // Replace escaped newlines
                .replace(/\n/g, " ")   // Replace real newlines
                .replace(/\r/g, "")    // Remove returns
                .replace(/\t/g, " ");  // Remove tabs

            try {
                return JSON.parse(potentialJson);
            } catch (innerError) {
                // If standard parse fails, try a "dirty" eval-like parse (for unquoted keys etc)
                // Note: In strict environments, careful with eval. Here we stick to JSON.parse attempts.
                console.warn("Standard JSON parse failed, attempting strict cleanup...");
            }
        }

        // Fallback: If strict extraction failed, try stripping markdown code blocks
        const codeBlockMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
        if (codeBlockMatch && codeBlockMatch[1]) {
            return JSON.parse(codeBlockMatch[1]);
        }

        return JSON.parse(text);

    } catch (e) {
        console.error("Critical JSON Parse Failure:", e);
        console.log("Raw Text was:", text);
        // Return a safe fallback object to prevent app crash
        return { error: "Failed to parse", raw: text }; 
    }
};

// DEEP MERGE UTILITY
export const deepMerge = (target: any, source: any): any => {
  if (typeof target !== 'object' || target === null) return source;
  if (typeof source !== 'object' || source === null) return target;

  const output = { ...target };
  
  Object.keys(source).forEach(key => {
    const sourceValue = source[key];
    const targetValue = target[key];

    if (Array.isArray(sourceValue)) {
      // Arrays are overwritten, not merged, to prevent duplication logic issues
      output[key] = sourceValue;
    } else if (typeof sourceValue === 'object' && sourceValue !== null && targetValue) {
      output[key] = deepMerge(targetValue, sourceValue);
    } else {
      output[key] = sourceValue;
    }
  });

  return output;
};

// DATA INTEGRITY CHECKSUM (Adler-32 inspired simple hash for speed)
export const generateChecksum = (data: any): string => {
    const str = JSON.stringify(data);
    let a = 1, b = 0, L = str.length, M = 65521;
    for (let i = 0; i < L; i++) {
        let c = str.charCodeAt(i);
        a = (a + c) % M;
        b = (b + a) % M;
    }
    return ((b << 16) | a).toString(16);
};
