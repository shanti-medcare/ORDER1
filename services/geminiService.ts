
import { GoogleGenAI, Type } from "@google/genai";
import { MedicineItem } from "../types";

export const parseMedicineList = async (text: string): Promise<MedicineItem[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `You are a pharmacist assistant. Convert this Bengali medicine list into a structured JSON array.
  - Name should be the medicine name (translated to English or kept in Bengali if more accurate).
  - Quantity should include units (e.g., '৫টা', '10 pieces', '1 bottle').
  - EstimatedPrice should be a realistic BDT value for the quantity. If unknown, use 10.
  
  Input: "${text}"`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Name of the medicine" },
              quantity: { type: Type.STRING, description: "Quantity requested" },
              estimatedPrice: { type: Type.NUMBER, description: "Estimated price in BDT" },
            },
            required: ["name", "quantity", "estimatedPrice"],
          },
        },
      },
    });

    const parsed = JSON.parse(response.text);
    return parsed.map((item: any, index: number) => ({
      ...item,
      id: `ai-${Date.now()}-${index}`
    }));
  } catch (error) {
    console.error("Gemini Error:", error);
    throw new Error("ওষুধের তালিকা প্রসেস করতে সমস্যা হয়েছে। দয়া করে আবার চেষ্টা করুন বা পরিষ্কারভাবে লিখুন।");
  }
};
