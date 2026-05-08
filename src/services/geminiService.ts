import { GoogleGenAI, Type } from "@google/genai";
import { WordInfo, CEFRLevel, ExerciseSet } from "../types.ts";

const ai = new GoogleGenAI({
  apiKey: import.meta.env.VITE_GEMINI_API_KEY
});

export const geminiService = {
  async lookupWord(word: string, level: CEFRLevel): Promise<WordInfo> {
    const prompt = `你是一個專業的法文老師。請針對單字 "${word}" 提供詳細的學習內容，適合程度為 ${level} 的學習者。 
    請用繁體中文回答，口吻友善、鼓勵。
    必須包含：中文意思、詞性、發音提示、CEFR等級、兩個法文例句與中文翻譯，以及一個與該單字相關的小測驗。`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            meaning: { type: Type.STRING },
            partOfSpeech: { type: Type.STRING },
            pronunciation: { type: Type.STRING },
            level: { type: Type.STRING },
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  french: { type: Type.STRING },
                  chinese: { type: Type.STRING }
                }
              }
            },
            miniQuiz: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                options: { type: Type.ARRAY, items: { type: Type.STRING } },
                answer: { type: Type.STRING },
                explanation: { type: Type.STRING },
                type: { type: Type.STRING }
              },
              required: ["question", "answer", "explanation", "type"]
            }
          },
          required: ["word", "meaning", "partOfSpeech", "pronunciation", "level", "examples", "miniQuiz"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  },

  async generateExercises(level: CEFRLevel): Promise<ExerciseSet> {
    const prompt = `請為程度為 ${level} 的學習者產生一組法文練習題。
    包含 4 題，題型分別為：選擇題、填空題、翻譯題、動詞變位題。
    請用繁體中文提供題目描述與解析。內容要有趣且實用。`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: { type: Type.ARRAY, items: { type: Type.STRING } },
                  answer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  type: { type: Type.STRING }
                },
                required: ["question", "answer", "explanation", "type"]
              }
            }
          },
          required: ["title", "questions"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  },

  async chatWithTutor(message: string, history: { role: 'user' | 'model', content: string }[], level: CEFRLevel): Promise<string> {
    const chat = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: [
        { role: 'user', parts: [{ text: `你是一位親切的法文老師。學生目前的程度是 ${level}。請用繁體中文回應，並適時給予鼓勵。` }] },
        ...history.map(h => ({ role: h.role, parts: [{ text: h.content }] })),
        { role: 'user', parts: [{ text: message }] }
      ]
    });

    let fullText = "";
    for await (const chunk of chat) {
      fullText += chunk.text;
    }
    return fullText;
  }
};
