import { GoogleGenAI, Type } from "@google/genai";
import { Lesson, Difficulty } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// --- Lesson Generation ---

export const generateLessonPlan = async (topic: string, difficulty: Difficulty): Promise<Lesson> => {
  const prompt = `Create a short, interactive English lesson about "${topic}" for a ${difficulty} level student. 
  Include key vocabulary, a short reading or explanation, and 3 quiz questions.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          topic: { type: Type.STRING },
          content: { type: Type.STRING, description: "The main lesson content in Markdown format. Keep it concise (under 200 words)." },
          keyVocabulary: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          quiz: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                correctAnswerIndex: { type: Type.INTEGER },
                explanation: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  if (!response.text) {
    throw new Error("Failed to generate lesson content");
  }

  const data = JSON.parse(response.text);
  return {
    id: Date.now().toString(),
    ...data
  };
};

// --- Chat Interaction ---

export const sendChatMessage = async (history: {role: string, parts: {text: string}[]}[], newMessage: string): Promise<string> => {
  const chat = ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: "You are a helpful, encouraging English language tutor. Keep your responses concise and correct the user's grammar gently if they make a mistake. Ask follow-up questions to keep the conversation going.",
    },
    history: history
  });

  const result = await chat.sendMessage({ message: newMessage });
  return result.text || "I couldn't understand that, could you try again?";
};

// --- Pronunciation/Audio Analysis ---

export const analyzeAudio = async (base64Audio: string): Promise<string> => {
  // We use the multimodal capabilities to analyze the audio directly
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: "audio/wav", // Assuming the recorder output is wav/webm, Gemini is flexible but strict on declaration
            data: base64Audio
          }
        },
        {
          text: "Please transcribe what I said, and then give me feedback on my pronunciation and grammar. Be brief."
        }
      ]
    }
  });

  return response.text || "Could not analyze audio.";
};