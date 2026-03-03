import { GoogleGenAI, Type } from "@google/genai";

export interface VideoScript {
  segments: {
    text: string;
    visualPrompt: string;
    durationInSeconds: number;
  }[];
}

export async function generateVideoScript(prompt: string): Promise<VideoScript> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create a very simple, short Islamic video script in Arabic for: "${prompt}".
    
    Structure:
    1. Hook: One short sentence.
    2. Core: One short Dua or reminder.
    3. CTA: One short sentence.

    Requirements:
    - Language: Simple Arabic.
    - NO HTML. NO <br>.
    - Max 3-4 segments total.
    - Max 5 words per segment.
    - Total duration: 10-12 seconds.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          segments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                text: { type: Type.STRING, description: "Simple Arabic text. NO HTML." },
                durationInSeconds: { type: Type.NUMBER, description: "Duration (e.g. 3)" },
              },
              required: ["text", "durationInSeconds"],
            },
          },
        },
        required: ["segments"],
      },
    },
  });

  const text = response.text;
  const cleanText = text.replace(/<br\s*\/?>/gi, '\n');
  return JSON.parse(cleanText);
}

export async function generateBulkVideoScripts(prompt: string, count: number): Promise<VideoScript[]> {
  const promises = Array.from({ length: count }, () => generateVideoScript(prompt));
  return Promise.all(promises);
}
