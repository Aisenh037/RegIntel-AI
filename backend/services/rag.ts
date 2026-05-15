import { db } from "../core/db";
import { embedText } from "./ai";

export const cosineSimilarity = (vecA: number[], vecB: number[]) => {
  let dotProduct = 0;
  let mA = 0;
  let mB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    mA += vecA[i] * vecA[i];
    mB += vecB[i] * vecB[i];
  }
  return dotProduct / (Math.sqrt(mA) * Math.sqrt(mB));
};

export const searchChunks = async (regulationId: number, query: string, topK: number = 3) => {
  const queryVector = await embedText(query);
  
  return new Promise<any[]>((resolve, reject) => {
    db.all("SELECT id, content, embedding FROM chunks WHERE regulationId = ? AND embedding IS NOT NULL", 
      [regulationId], 
      (err, rows: any[]) => {
        if (err) return reject(err);
        
        const scored = rows.map(row => ({
          ...row,
          score: cosineSimilarity(queryVector, JSON.parse(row.embedding))
        }));
        
        scored.sort((a, b) => b.score - a.score);
        resolve(scored.slice(0, topK));
      }
    );
  });
};
