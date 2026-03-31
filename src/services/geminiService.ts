import { GoogleGenAI, Type } from "@google/genai";
import { WardrobeItem, Occasion, Weather } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export async function suggestOutfit(
  wardrobe: WardrobeItem[],
  occasion: Occasion,
  weather: Weather,
  timeOfDay: string
) {
  const model = "gemini-3-flash-preview";
  
  const wardrobeDescription = wardrobe.map(item => 
    `- ${item.name} (${item.category}, Color: ${item.color}, Material: ${item.material || 'any'})`
  ).join('\n');

  const prompt = `
    You are a professional fashion stylist. 
    Given the following wardrobe items:
    ${wardrobeDescription}

    Suggest the best outfit for a ${occasion} event at ${timeOfDay} when the weather is ${weather}.
    
    Provide your suggestion in JSON format with:
    - items: an array of strings matching the names of the items from the wardrobe.
    - reasoning: a brief explanation of why this outfit works for the occasion and weather.
    - tips: 2-3 styling tips for this specific look.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          items: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          reasoning: { type: Type.STRING },
          tips: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["items", "reasoning", "tips"]
      }
    }
  });

  try {
    return JSON.parse(response.text);
  } catch (e) {
    console.error("Failed to parse AI response", e);
    return null;
  }
}
