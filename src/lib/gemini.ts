import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

if (!apiKey) {
  throw new Error("Missing Gemini API Key");
}

const genAI = new GoogleGenerativeAI(apiKey);

// Use a strong model for SygmaID
export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-1.5-flash",
});

// Simple wrapper function
export async function askGemini(prompt: string) {
  const result = await geminiModel.generateContent(prompt);
  const response = await result.response;
  return response.text();
}