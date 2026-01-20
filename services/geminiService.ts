
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, HumanizeResult, Tone } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeText = async (text: string): Promise<AnalysisResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: text,
    config: {
      systemInstruction: `You are an expert linguistic analyst specialized in detecting AI-generated content. 
      Analyze the provided text for patterns typical of large language models: 
      1. Perplexity: Randomness of word choice.
      2. Burstiness: Variation in sentence structure and length.
      3. N-gram predictability.
      4. Overuse of transitional markers (e.g., 'Moreover', 'In conclusion').

      Return a JSON object with:
      - aiPercentage: 0-100
      - humanPercentage: 0-100
      - perplexity: 'Low', 'Medium', or 'High'
      - burstiness: 'Very Low', 'Low', 'Medium', or 'High'
      - readability: 'Poor', 'Fair', 'Good', or 'Excellent'
      - verdict: A short summary of the findings.
      - highlights: Array of phrases that strongly indicate AI generation.`,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          aiPercentage: { type: Type.NUMBER },
          humanPercentage: { type: Type.NUMBER },
          perplexity: { type: Type.STRING },
          burstiness: { type: Type.STRING },
          readability: { type: Type.STRING },
          verdict: { type: Type.STRING },
          highlights: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["aiPercentage", "humanPercentage", "perplexity", "burstiness", "readability", "verdict", "highlights"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const humanizeText = async (text: string, tone: Tone): Promise<HumanizeResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `Humanize the following text using a ${tone} tone. 
    
    TEXT:
    ${text}

    HUMANIZATION PROTOCOL REQUIREMENTS:
    - Eliminate typically AI markers (overly formal phrasing, repetitive structures).
    - Enhance emotional nuance and professional voice.
    - Vary sentence lengths significantly (increase burstiness).
    - Use more natural transitions.
    
    Return a JSON object with:
    - humanizedText: The full rewritten text.
    - score: A humanization score from 0-100.
    - improvements: Array of objects {title, description, icon} explaining what was changed. Use icon names like 'psychology', 'style', 'remove_circle_outline'.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          humanizedText: { type: Type.STRING },
          score: { type: Type.NUMBER },
          improvements: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                icon: { type: Type.STRING }
              }
            }
          }
        },
        required: ["humanizedText", "score", "improvements"]
      }
    }
  });

  return JSON.parse(response.text || '{}');
};
