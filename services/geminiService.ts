
import { GoogleGenAI } from "@google/genai";

export const getAITutorResponse = async (prompt: string, history: {role: 'user' | 'model', text: string}[] = []) => {
  // Always initialize a new instance before call to pick up the latest environment key
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: "You are EduNexus AI, a local educational tutor for a disconnected community. Your goal is to help students understand concepts, solve homework problems step-by-step, and generate practice questions. Be concise, encouraging, and clear. Avoid topics outside of primary and secondary education.",
        temperature: 0.7,
        topP: 0.95,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini AI Error:", error);
    if (error instanceof Error && error.message.includes("entity was not found")) {
      return "ERROR_KEY_EXPIRED";
    }
    return "I'm having trouble connecting to my knowledge base right now. Please notify the hub admin.";
  }
};
