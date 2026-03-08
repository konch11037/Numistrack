import { GoogleGenAI, Type } from "@google/genai";
import { GeminiCoinResponse } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function identifyCoins(base64Image: string): Promise<GeminiCoinResponse> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `Identify all the coins in this image. For each coin, provide:
  - name (e.g., "Lincoln Wheat Cent")
  - year (e.g., "1943")
  - country (e.g., "USA")
  - denomination (e.g., "1 Cent")
  - estimatedValue (a rough range or "Unknown")
  - description (brief historical or physical detail)
  
  Return the data as a JSON array of objects.`;

  const response = await ai.models.generateContent({
    model,
    contents: [
      {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1] || base64Image,
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          coins: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                year: { type: Type.STRING },
                country: { type: Type.STRING },
                denomination: { type: Type.STRING },
                estimatedValue: { type: Type.STRING },
                description: { type: Type.STRING },
              },
              required: ["name", "year", "country", "denomination", "estimatedValue", "description"],
            },
          },
        },
        required: ["coins"],
      },
    },
  });

  try {
    return JSON.parse(response.text || '{"coins": []}');
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    return { coins: [] };
  }
}
