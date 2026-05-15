import { ChatGoogleGenerativeAI, GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { settings } from "../core/settings";
import { TaskType } from "@google/generative-ai";

export const getModel = (modelName: string = "gemini-1.5-flash") => {
  return new ChatGoogleGenerativeAI({
    model: modelName,
    apiKey: settings.GEMINI_API_KEY,
    maxOutputTokens: 2048,
    temperature: 0.1,
  });
};

export const embedText = async (text: string) => {
  const embeddings = new GoogleGenerativeAIEmbeddings({
    apiKey: settings.GEMINI_API_KEY,
    model: "text-embedding-004",
    taskType: TaskType.RETRIEVAL_DOCUMENT,
  });
  return await embeddings.embedQuery(text);
};
