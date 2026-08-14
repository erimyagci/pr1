import { GoogleGenAI } from "@google/genai";

const globalForGenAI = globalThis as unknown as { genAI: GoogleGenAI | undefined };

function createClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not set. Add it to your server-side .env — never expose it to the client.",
    );
  }
  return new GoogleGenAI({ apiKey });
}

export const genAI = globalForGenAI.genAI ?? createClient();
if (process.env.NODE_ENV !== "production") globalForGenAI.genAI = genAI;

export const GEMINI_MODEL = process.env.GEMINI_MODEL || "gemini-flash-latest";
