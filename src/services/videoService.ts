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
    contents: `Create a professional, emotional Islamic short video script (9:16) in Arabic based on the following theme: "${prompt}".
    
    The script MUST follow this exact structure:
    1. Hook: A powerful, emotional opening statement in Arabic that captures attention immediately.
    2. Transition: A smooth bridge like "تخيل.. لحظة واحدة قد تغير كل شيء" (Imagine.. one moment might change everything).
    3. Core: A beautiful, short Dua (prayer) or a verse from the Quran/Hadith that fits the theme.
    4. CTA: A gentle reminder to share the video for rewards (Sadaqah Jariyah).

    Requirements:
    - Language: High-quality Modern Standard Arabic (Fusha).
    - Tone: Spiritual, calm, and deeply emotional.
    - Text constraints: Max 5-7 words per segment. Use line breaks (\n) if a segment needs to be split for better visual balance.
    - Total duration: 15-22 seconds.
    - Ensure all Arabic text is grammatically perfect and uses evocative spiritual vocabulary.`,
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
                text: { type: Type.STRING, description: "Arabic text to display on screen" },
                durationInSeconds: { type: Type.NUMBER, description: "Duration of this segment" },
              },
              required: ["text", "durationInSeconds"],
            },
          },
        },
        required: ["segments"],
      },
    },
  });

  return JSON.parse(response.text);
}
