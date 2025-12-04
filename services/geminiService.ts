import { GoogleGenAI } from "@google/genai";
import { Habit, CheckInRecord } from "../types";

const API_KEY = process.env.API_KEY || '';

export const getHabitInsights = async (
  habits: Habit[],
  records: CheckInRecord[],
  userName: string
): Promise<string> => {
  if (!API_KEY) {
    return "请配置 API Key 以启用 AI 智能分析功能。";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // Prepare a summary of data for the AI
    const activeHabits = habits.filter(h => h.status === 'ACTIVE');
    const recentRecords = records.filter(r => {
      const date = new Date(r.timestamp);
      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
      return diffDays <= 7; // Last 7 days
    });

    const summary = {
      user: userName,
      totalActiveHabits: activeHabits.length,
      habits: activeHabits.map(h => h.name),
      recentCheckInsCount: recentRecords.length,
    };

    const prompt = `
      你是一位友善、充满动力的习惯养成教练。
      这是用户过去7天的打卡数据摘要：
      ${JSON.stringify(summary)}

      请提供一段简短的鼓励信息（50字以内），并给出一个具体可行的建议来帮助他们提高坚持度。
      请使用 emoji 表情。语气：热情、专业。
      请直接用中文回复。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "坚持就是胜利！保持好习惯，未来更美好。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "打卡记录很棒！继续加油！";
  }
};