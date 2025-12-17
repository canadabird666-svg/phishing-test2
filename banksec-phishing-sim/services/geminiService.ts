import { GoogleGenAI, Type } from "@google/genai";

// Fallback tips if API key is missing or call fails
const FALLBACK_TIPS = [
  "The sender address was slightly misspelled (typosquatting).",
  "The email created a false sense of urgency requiring immediate action.",
  "The link destination did not match the display text."
];

export const generateEducationalTips = async (
  difficultyLevel: number,
  senderDomain: string
): Promise<string[]> => {
  // Access process.env.API_KEY directly as required by guidelines
  const apiKey = process.env.API_KEY;

  if (!apiKey) {
    console.warn("No API Key provided, using fallback tips.");
    return FALLBACK_TIPS;
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    
    // Using flash model for speed
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 3 short, punchy bullet points (max 15 words each) explaining why a user might have fallen for a phishing email. 
      Context: 
      - Sender Domain: ${senderDomain}
      - Difficulty Level: ${difficultyLevel}/5 (1 is obvious spam, 5 is advanced spear phishing).
      
      Focus on the psychological triggers or technical tricks used at this specific level.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const jsonText = response.text;
    if (!jsonText) return FALLBACK_TIPS;
    
    const data = JSON.parse(jsonText);
    return data.tips || FALLBACK_TIPS;

  } catch (error) {
    console.error("Gemini generation error:", error);
    return FALLBACK_TIPS;
  }
};