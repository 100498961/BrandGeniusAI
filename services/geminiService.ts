import { GoogleGenAI, Type } from "@google/genai";
import { BrandAnalysis, AdCopy } from "../types";

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove data url prefix (e.g. "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please check your environment configuration.");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * Step 1: Analyze the logo to understand the brand.
 * Using gemini-2.5-flash-image for vision capabilities.
 */
export const analyzeLogo = async (base64Image: string, mimeType: string): Promise<BrandAnalysis> => {
  const ai = getAiClient();
  
  const prompt = `
    Actúa como un experto consultor de marca. Analiza esta imagen de logo.
    Identifica lo siguiente y devuelve SOLO un objeto JSON válido (sin markdown):
    {
      "brandName": "Nombre estimado de la marca (si hay texto)",
      "industry": "Industria probable (e.g. Tech, Comida, Moda)",
      "colors": ["Hex code 1", "Hex code 2"],
      "vibe": "Personalidad de la marca (e.g. Minimalista, Lujoso, Divertido)",
      "targetAudience": "Público objetivo estimado"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { mimeType, data: base64Image } },
          { text: prompt }
        ]
      }
    });

    const text = response.text || "{}";
    // Sanitize markdown if present
    const jsonString = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(jsonString) as BrandAnalysis;
  } catch (error) {
    console.error("Error analyzing logo:", error);
    throw new Error("No pudimos analizar el logo. Inténtalo de nuevo.");
  }
};

/**
 * Step 2: Generate Ad Copy based on the analysis.
 * Using gemini-3-flash-preview with JSON schema.
 */
export const generateAdCopy = async (analysis: BrandAnalysis): Promise<AdCopy> => {
  const ai = getAiClient();

  const prompt = `
    Crea un anuncio de Facebook/Instagram atractivo para esta marca:
    Nombre: ${analysis.brandName}
    Industria: ${analysis.industry}
    Vibe: ${analysis.vibe}
    Audiencia: ${analysis.targetAudience}

    El anuncio debe ser persuasivo y moderno.
    Además, escribe un 'imagePrompt' en INGLÉS para generar una imagen de fondo fotográfica de alta calidad donde podamos superponer este logo. La imagen NO debe tener texto, solo escenario o contexto lifestyle.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            headline: { type: Type.STRING },
            tagline: { type: Type.STRING },
            body: { type: Type.STRING },
            hashtags: { type: Type.ARRAY, items: { type: Type.STRING } },
            imagePrompt: { type: Type.STRING, description: "Detailed prompt for an AI image generator describing a background scene fitting the brand." }
          },
          required: ["headline", "tagline", "body", "hashtags", "imagePrompt"]
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as AdCopy;
    }
    throw new Error("Empty response from AI");
  } catch (error) {
    console.error("Error generating copy:", error);
    throw new Error("Error generando el texto del anuncio.");
  }
};

/**
 * Step 3: Generate the visual background.
 * Using gemini-2.5-flash-image for generation.
 */
export const generateAdVisual = async (imagePrompt: string): Promise<string> => {
  const ai = getAiClient();

  try {
    const finalPrompt = `${imagePrompt}, cinematic lighting, 4k resolution, high quality advertisement background, photorealistic, blurred background, no text`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [{ text: finalPrompt }]
      },
      config: {
        imageConfig: {
            aspectRatio: "1:1" // Perfect for Instagram/Social
        }
      }
    });

    // Extract image
    let base64Image = "";
    if (response.candidates && response.candidates[0].content.parts) {
       for (const part of response.candidates[0].content.parts) {
         if (part.inlineData) {
            base64Image = part.inlineData.data;
            break;
         }
       }
    }

    if (!base64Image) {
        throw new Error("No image generated");
    }

    return `data:image/png;base64,${base64Image}`;
  } catch (error) {
    console.error("Error generating visual:", error);
    // Return a fallback or rethrow. We'll throw to handle in UI.
    throw new Error("Error generando la imagen publicitaria.");
  }
};
