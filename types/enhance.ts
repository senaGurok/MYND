
export type EnhancementMode = 'standard' | 'deep_research' | 'deep_thinking' | 'creative' | 'coder';

export interface RubricScores {
  clarity: number;      // Ne kadar net?
  context: number;      // Bağlam yeterli mi?
  constraints: number;  // Sınırlar çizilmiş mi?
  feasibility: number;  // Modelin yapabilirliği.
}

// Analiz Adımı Çıktısı (LLM'den gelen ham veri)
export interface PromptAnalysisRaw {
  scores: RubricScores;
  critical_issues: string[];
  suggestions: string[];
  reasoning: string;
}

// UI için işlenmiş Analiz Verisi
export interface PromptAnalysis extends PromptAnalysisRaw {
  totalScore: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
}

// İyileştirme Adımı Çıktısı
export interface PromptRefinement {
  originalPrompt: string;
  enhancedPrompt: string;
  changelog: string[];      // Yapılan değişikliklerin listesi
  mode: EnhancementMode;
  thinkingProcess?: string; // Modelin iyileştirme yaparkenki düşünce zinciri
}

export interface EnhancerState {
  step: 'idle' | 'analyzing' | 'review' | 'enhancing' | 'complete' | 'error';
  originalText: string;
  analysis: PromptAnalysis | null;
  refinement: PromptRefinement | null;
  error?: string;
}
