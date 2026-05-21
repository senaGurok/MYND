
import { GoogleGenAI, Content } from "@google/genai";
import { AppConfig, Language } from "../../types";
import { getEffectiveKey, wait } from "./core";
import { settingsService } from "../settingsService";

/**
 * DEEP THINKING ENGINE (THE CORTEX) - RECURSIVE LOOP v3.0
 */
export const performDeepThinking = async (
    originalPrompt: string,
    researchReport: string | undefined,
    config: AppConfig,
    language: Language,
    onStreamAnswer: (chunk: string) => void,
    onStatusUpdate: (status: string) => void,
    signal?: AbortSignal
) => {
    const key = getEffectiveKey(config);
    const ai = new GoogleGenAI({ apiKey: key });
    
    // LOAD DYNAMIC CONFIG
    const settings = settingsService.getSettings();
    const deepConfig = settings.reasoningOverrides.thinking;
    const modelId = deepConfig.model || 'gemini-3-pro-preview';
    const isTr = language === 'tr';

    const checkSignal = () => { 
        if (signal?.aborted) {
            throw new Error("ABORT_SIGNAL"); 
        }
    };

    // --- PHASE HEADERS ---
    const HEADERS = {
        PLAN: isTr ? "FAZ 1: STRATEJİK PLANLAMA" : "PHASE 1: STRATEGIC PLANNING",
        DRAFT: isTr ? "FAZ 2: TASLAK OLUŞTURMA" : "PHASE 2: DRAFTING",
        CRITIQUE: isTr ? "FAZ 3: MANTIK DENETİMİ (ELEŞTİREL MOD)" : "PHASE 3: ADVERSARIAL CRITIQUE",
        SYNTHESIS: isTr ? "FAZ 4: NİHAİ SENTEZ" : "PHASE 4: FINAL SYNTHESIS"
    };

    const streamLog = (header: string, content: string) => {
        checkSignal(); 
        onStatusUpdate(`\n> **${header}**\n${content}`);
    };

    try {
        checkSignal();
        
        const researchContext = researchReport 
            ? `[AVAILABLE INTELLIGENCE REPORT]:\n${researchReport.slice(0, 100000)}\n\n` 
            : "";

        let history: Content[] = [];
        
        const systemInstruction = `
        ${deepConfig.prompts.systemIdentity || "You are an advanced reasoning engine."}
        LANGUAGE: ${isTr ? 'TURKISH' : 'ENGLISH'}.
        GOAL: Provide a flawless, deeply reasoned answer.
        PROTOCOL: You will be guided through a recursive reasoning process. Do not output the final answer until the final phase.
        `;

        // === PHASE 1: BLUEPRINT (PLANNING) ===
        onStatusUpdate(`\n> **${HEADERS.PLAN}**\n${isTr ? 'Problem uzayı analiz ediliyor...' : 'Analyzing problem space...'}`); 
        await wait(800); 
        
        const planPrompt = `
        ${researchContext}
        USER REQUEST: "${originalPrompt}"
        TASK: Perform a structural analysis of the request.
        1. Identify core intent and edge cases.
        2. Outline the logical steps required to solve it.
        3. List necessary domain knowledge.
        OUTPUT: A step-by-step Execution Plan. (Do not solve it yet).
        `;

        const planResp = await ai.models.generateContent({
            model: modelId,
            contents: [...history, { role: 'user', parts: [{ text: planPrompt }] }],
            config: { systemInstruction, temperature: deepConfig.params.planTemp }
        });
        checkSignal();
        
        const planText = planResp.text || "Plan generated.";
        streamLog(HEADERS.PLAN, planText);
        
        history.push({ role: 'user', parts: [{ text: planPrompt }] });
        history.push({ role: 'model', parts: [{ text: planText }] });

        // === PHASE 2: DRAFTING ===
        await wait(1000); 
        streamLog(HEADERS.DRAFT, isTr ? "Hafızada taslak oluşturuluyor..." : "Generating initial draft in memory...");

        const draftPrompt = "TASK: Execute the plan. Write a comprehensive FIRST DRAFT. Prioritize completeness. Cover all angles. Do not worry about length.";
        
        const draftResp = await ai.models.generateContent({
            model: modelId,
            contents: [...history, { role: 'user', parts: [{ text: draftPrompt }] }],
            config: { systemInstruction, temperature: deepConfig.params.draftTemp }
        });
        checkSignal();

        const draftText = draftResp.text || "Draft generated.";
        streamLog(HEADERS.DRAFT, `Draft generated (${draftText.length} chars). Holding in memory for review.`);
        
        history.push({ role: 'user', parts: [{ text: draftPrompt }] });
        history.push({ role: 'model', parts: [{ text: draftText }] });

        // === PHASE 3: CRITIQUE (LOOP) ===
        // We can do multiple rounds here if configured, for now single powerful round
        await wait(1000);
        streamLog(HEADERS.CRITIQUE, isTr ? "Taslak taranıyor (Hata Ayıklama)..." : "Scanning draft for logical fallacies...");

        const critiquePrompt = `
        TASK: Switch to ADVERSARIAL MODE. 
        Critique the Draft above. 
        - Find logical gaps, hallucinations, or stylistic errors.
        - Be harsh. Do not compliment. 
        - Identify at least 3 potential improvements or "None" if perfect.
        `;
        
        const critiqueResp = await ai.models.generateContent({
            model: modelId,
            contents: [...history, { role: 'user', parts: [{ text: critiquePrompt }] }],
            config: { systemInstruction, temperature: deepConfig.params.critiqueTemp }
        });
        checkSignal();

        const critiqueText = critiqueResp.text || "No major issues found.";
        streamLog(HEADERS.CRITIQUE, critiqueText);
        
        history.push({ role: 'user', parts: [{ text: critiquePrompt }] });
        history.push({ role: 'model', parts: [{ text: critiqueText }] });

        // === PHASE 4: FINAL SYNTHESIS ===
        await wait(1200);
        streamLog(HEADERS.SYNTHESIS, isTr ? "Nihai yanıt sentezleniyor..." : "Reconstructing final output...");

        const finalPrompt = `
        TASK: Rewrite the response incorporating the critique fixes. 
        - This is the FINAL output for the user.
        - Ensure perfect formatting (Markdown).
        - Tone: Professional, authoritative, and helpful.
        `;
        
        const finalStream = await ai.models.generateContentStream({
            model: modelId,
            contents: [...history, { role: 'user', parts: [{ text: finalPrompt }] }],
            config: { 
                systemInstruction, 
                temperature: deepConfig.params.synthesisTemp,
                maxOutputTokens: 65536 
            }
        });

        for await (const chunk of finalStream) {
            checkSignal();
            if (chunk.text) onStreamAnswer(chunk.text);
        }

    } catch (e: any) {
        if (e.message === "ABORT_SIGNAL") {
            onStatusUpdate("\n[ABORTED]");
        } else {
            console.error("Deep Thinking Crash:", e);
            onStatusUpdate(`\n[SYSTEM ERROR]: ${e.message}`);
            onStreamAnswer(`\n> ⚠️ **CORTEX FAILURE**: ${e.message}`);
        }
    }
};
