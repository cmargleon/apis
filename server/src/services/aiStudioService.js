import { GoogleGenAI } from "@google/genai";
import { config, hasAiStudioConfiguration } from "../config.js";

function buildClient() {
  if (!hasAiStudioConfiguration()) {
    throw new Error("Falta GEMINI_API_KEY en las variables de entorno.");
  }

  return new GoogleGenAI({
    apiKey: config.geminiApiKey
  });
}

export async function generateText({ prompt, model }) {
  if (!prompt) {
    throw new Error("El campo 'prompt' es obligatorio.");
  }

  const ai = buildClient();
  const response = await ai.models.generateContent({
    model: model || config.geminiModel,
    contents: prompt
  });

  return {
    model: model || config.geminiModel,
    text: response.text || "",
    raw: response
  };
}

export async function describeImage({ prompt, model, imageBase64, mimeType }) {
  if (!imageBase64) {
    throw new Error("El campo 'imageBase64' es obligatorio.");
  }

  if (!mimeType) {
    throw new Error("El campo 'mimeType' es obligatorio.");
  }

  const ai = buildClient();
  const response = await ai.models.generateContent({
    model: model || config.geminiModel,
    contents: [
      {
        inlineData: {
          mimeType,
          data: imageBase64
        }
      },
      {
        text: prompt || "Describe qué ves en esta imagen."
      }
    ]
  });

  return {
    model: model || config.geminiModel,
    text: response.text || "",
    raw: response
  };
}
