
import { GoogleGenAI } from "@google/genai";

// API Key is handled by the environment
const API_KEY = process.env.API_KEY || "";

export const getAITutorResponse = async (prompt: string, context: string = "") => {
  if (!API_KEY) {
    throw new Error("API Key not configured");
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });
  
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Context: You are a friendly school tutor. Use simple language. Context: ${context}. Question: ${prompt}`,
      config: {
        systemInstruction: "You are EduNexus AI, a local educational tutor. Your goal is to help students understand concepts, solve homework problems step-by-step, and generate practice questions. Stay strictly within educational topics.",
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: 1024,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini AI Error:", error);
    return "I'm having trouble connecting to my knowledge base right now. Please check the server connection.";
  }
};
