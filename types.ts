
export type AnalysisResult = {
  aiPercentage: number;
  humanPercentage: number;
  perplexity: 'Low' | 'Medium' | 'High';
  burstiness: 'Very Low' | 'Low' | 'Medium' | 'High';
  readability: 'Poor' | 'Fair' | 'Good' | 'Excellent';
  verdict: string;
  highlights: string[];
};

export type HumanizeResult = {
  humanizedText: string;
  score: number;
  improvements: {
    title: string;
    description: string;
    icon: string;
  }[];
};

export enum AppScreen {
  ANALYZE = 'analyze',
  RESULTS = 'results'
}

export enum Tone {
  CASUAL = 'casual',
  PROFESSIONAL = 'professional',
  ACADEMIC = 'academic'
}
