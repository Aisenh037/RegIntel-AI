import { GoogleGenAI, Type } from "@google/genai";

let genAI: GoogleGenAI | null = null;

export function getAI() {
  if (!genAI) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment.");
    }
    genAI = new GoogleGenAI({ apiKey });
  }
  return genAI;
}

export async function embedText(text: string) {
  const ai = getAI();
  const result = await ai.models.embedContent({
    model: 'gemini-embedding-2-preview',
    contents: [text],
  });
  return result.embeddings?.[0]?.values;
}

export async function analyzeRegulation(context: string) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze the following regulatory text and extract Measurable Action Points (MAPs). 
    Return as a JSON array of objects. Each object should have:
    - title: short heading
    - description: detailed obligation
    - department: responsible unit (e.g., IT, Compliance, Finance)
    - priority: High, Medium, Low
    - deadline: Estimated timeframe (e.g., 30 days, Immediate)
    - evidenceRequired: What to submit as proof
    
    REGULATORY TEXT:
    ${context}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            department: { type: Type.STRING },
            priority: { type: Type.STRING },
            deadline: { type: Type.STRING },
            evidenceRequired: { type: Type.STRING },
          },
          required: ["title", "description", "department", "priority", "deadline", "evidenceRequired"]
        }
      }
    }
  });

  return JSON.parse(response.text);
}

export async function assessRisk(maps: any[]) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Assess the compliance risk for the following action items.
    Return a summarized risk report in JSON format with:
    - overallScore: 0-100
    - topRisks: array of strings
    - mitigationStrategy: string
    
    ACTION ITEMS:
    ${JSON.stringify(maps)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          overallScore: { type: Type.NUMBER },
          topRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
          mitigationStrategy: { type: Type.STRING },
        },
        required: ["overallScore", "topRisks", "mitigationStrategy"]
      }
    }
  });

  return JSON.parse(response.text);
}
