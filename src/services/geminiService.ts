import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface ProjectAnalysis {
  name: string;
  description: string;
  suggestedPages: string[];
  suggestedFeatures: string[];
  estimatedComplexity: "Low" | "Medium" | "High";
  techStack: string[];
}

export async function analyzeWebsite(url: string): Promise<ProjectAnalysis> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this website URL and suggest a project structure for a redesign or similar application: ${url}. 
    Focus on pages, features, and technical requirements.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          description: { type: Type.STRING },
          suggestedPages: { type: Type.ARRAY, items: { type: Type.STRING } },
          suggestedFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
          estimatedComplexity: { type: Type.STRING, enum: ["Low", "Medium", "High"] },
          techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["name", "description", "suggestedPages", "suggestedFeatures", "estimatedComplexity", "techStack"],
      },
    },
  });

  return JSON.parse(response.text);
}

export async function getSmartSuggestions(projectData: any): Promise<string[]> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Based on this project data, provide 3-5 smart upsell or feature suggestions that would add value: ${JSON.stringify(projectData)}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
    },
  });

  return JSON.parse(response.text);
}

export async function getDashboardInsights(projects: any[]): Promise<{ summary: string, details: string[] }> {
  if (!projects || projects.length === 0) {
    return {
      summary: "Start building projects to receive AI-powered business insights.",
      details: ["Add your first client.", "Create a draft proposal.", "Generate your first invoice."]
    };
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this list of recent agency projects and provide a strategic business insight. 
    Projects: ${JSON.stringify(projects.slice(0, 10))}
    
    Provide a short summary (1-2 sentences) and 3 specific bullet points of actionable advice or trends.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          details: { type: Type.ARRAY, items: { type: Type.STRING } },
        },
        required: ["summary", "details"],
      },
    },
  });

  return JSON.parse(response.text);
}
