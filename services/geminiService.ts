import { GoogleGenAI, Type, Schema } from "@google/genai";
import { EEGDataPoint, GeminiAnalysisResult, CognitiveLoadLevel } from "../types";

// Initialize Gemini Client
// CRITICAL: process.env.API_KEY is injected by the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    cognitiveLoad: {
      type: Type.STRING,
      enum: [CognitiveLoadLevel.LOW, CognitiveLoadLevel.MEDIUM, CognitiveLoadLevel.HIGH],
      description: "The assessed cognitive load based on EEG wave balance.",
    },
    reasoning: {
      type: Type.STRING,
      description: "A brief, one-sentence explanation of the user's mental state.",
    },
    suggestedUI: {
      type: Type.OBJECT,
      properties: {
        themeMode: {
          type: Type.STRING,
          enum: ["calm", "focus", "alert"],
          description: "The UI theme mode: 'calm' for high load, 'focus' for medium, 'alert' for low/under-stimulated."
        },
        primaryColorHex: {
          type: Type.STRING,
          description: "A valid Hex color code suggested for the UI accent to help the user."
        }
      },
      required: ["themeMode", "primaryColorHex"]
    }
  },
  required: ["cognitiveLoad", "reasoning", "suggestedUI"],
};

export const analyzeEEGData = async (
  recentData: EEGDataPoint[],
  currentStressLevel: number
): Promise<GeminiAnalysisResult> => {
  try {
    // Calculate averages for the snapshot
    const avg = recentData.reduce(
      (acc, curr) => ({
        alpha: acc.alpha + curr.alpha,
        beta: acc.beta + curr.beta,
        theta: acc.theta + curr.theta,
        delta: acc.delta + curr.delta,
      }),
      { alpha: 0, beta: 0, theta: 0, delta: 0 }
    );
    
    const count = recentData.length || 1;
    const summary = {
      alpha: Math.round(avg.alpha / count),
      beta: Math.round(avg.beta / count),
      theta: Math.round(avg.theta / count),
      delta: Math.round(avg.delta / count),
    };

    const prompt = `
      Analyze the following EEG wave snapshot and simulated stress level (0-100).
      
      Current Data:
      - Alpha (Relaxation): ${summary.alpha} uV
      - Beta (Active/Stress): ${summary.beta} uV
      - Theta (Drowsy/Deep Calm): ${summary.theta} uV
      - Simulated Stress Input: ${currentStressLevel}

      Rules:
      1. High Beta + High Stress Input = High Cognitive Load (Needs 'calm' UI).
      2. High Alpha + Low Stress Input = Low Cognitive Load (Needs 'alert' or 'focus' UI).
      3. Balanced waves = Medium Cognitive Load (Needs 'focus' UI).
      
      Return a JSON object determining the cognitive load and suggesting UI adjustments.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.7,
      },
    });

    if (response.text) {
      return JSON.parse(response.text) as GeminiAnalysisResult;
    }
    
    throw new Error("Empty response from Gemini");

  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    // Fallback safe result
    return {
      cognitiveLoad: CognitiveLoadLevel.MEDIUM,
      reasoning: "Analysis unavailable. Maintaining neutral state.",
      suggestedUI: { themeMode: 'focus', primaryColorHex: '#38bdf8' }
    };
  }
};
