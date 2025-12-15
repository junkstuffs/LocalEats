import { GoogleGenAI } from "@google/genai";
import { UserPreferences, AnalysisResult, LocationData } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

// Helper to convert grounding chunks from the API response
const extractGrounding = (candidate: any): any[] => {
  return candidate?.groundingMetadata?.groundingChunks || [];
};

export const identifyPlace = async (
  imageBase64: string,
  location: LocationData | null,
  prefs: UserPreferences
): Promise<AnalysisResult> => {
  
  if (!apiKey) {
    throw new Error("API Key is missing.");
  }

  const model = "gemini-2.5-flash"; // Using 2.5 flash as requested for general efficiency/multimodal

  // Construct a prompt that injects user preferences
  const prompt = `
    You are an expert local guide. I am pointing my camera at this establishment or landmark.
    
    My Location: ${location ? `${location.latitude}, ${location.longitude}` : "Unknown"}
    
    My Preferences:
    - Diet: ${prefs.dietaryRestrictions.join(', ') || 'None'}
    - Spice Tolerance: ${prefs.spiceTolerance}
    - Budget: ${prefs.budget}
    - Interests: ${prefs.interests.join(', ') || 'General'}
    - Language: ${prefs.language}

    Please identify this place using Google Maps data. 
    1. Name & Type of place.
    2. "Vibe Check": A quick summary of the atmosphere.
    3. Personal Match: Explain if this fits my preferences (diet, budget, etc).
    4. Highlights: If it's food, list top 2 dishes. If culture, tell me a 1-sentence secret/history.
    
    Keep the response concise and formatted in Markdown. Use bolding for key terms.
  `;

  const parts: any[] = [
    { text: prompt },
    {
      inlineData: {
        mimeType: "image/jpeg",
        data: imageBase64
      }
    }
  ];

  try {
    const config: any = {
      temperature: 0.7,
      tools: [{ googleMaps: {} }], // Enable Maps Grounding
    };

    // If we have location, pass it to the toolConfig for better accuracy
    if (location) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config
    });

    const text = response.text || "I couldn't identify this place. Please try again.";
    const groundingChunks = extractGrounding(response.candidates?.[0]);

    return {
      text,
      groundingChunks
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to analyze the image. Please check your connection.");
  }
};

export const askFollowUp = async (
  historyText: string,
  question: string,
  location: LocationData | null
): Promise<AnalysisResult> => {
   // For a simple follow-up, we treat it as a text-only query but keep context in prompt
   // In a real production app, we would use multi-turn chat sessions.
   // Here we simulate it by passing context.
   
   const prompt = `
     Context: I am at a place you previously described as: "${historyText.substring(0, 300)}...".
     My Question: "${question}"
     
     Answer briefly as a local guide.
   `;

   try {
    const config: any = {
      tools: [{ googleMaps: {} }],
    };

    if (location) {
      config.toolConfig = {
        retrievalConfig: {
          latLng: {
            latitude: location.latitude,
            longitude: location.longitude
          }
        }
      };
    }

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config
    });

     return {
       text: response.text || "I'm not sure.",
       groundingChunks: extractGrounding(response.candidates?.[0])
     };

   } catch (error) {
     console.error("Follow up error:", error);
     throw error;
   }
};
