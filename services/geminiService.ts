import { GoogleGenAI } from "@google/genai";
import { CelestialBody } from "../types";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

export const generateStarDescription = async (star: CelestialBody): Promise<string> => {
  if (!apiKey) {
    return "API Key 缺失，无法连接星际数据库。";
  }

  try {
    const prompt = `
      角色: 你是未来飞船“星际探索者”号上的高级天文AI数据库。
      任务: 为一颗名为 "${star.name}" 的恒星提供一段简明、科学但又引人入胜的介绍。
      
      恒星参数:
      - 光谱类型: ${star.type} 型
      - 表面温度: ${star.temperature} 开尔文
      
      输出要求:
      - **必须完全使用中文回复**。
      - 字数限制在 150 字以内。
      - 如果是真实的恒星（如天狼星、参宿四等），请提供其真实的科学事实（距离、演化阶段等）。
      - 如果是生成的虚拟恒星（如编号名称），请根据其光谱类型编造合理的科幻背景（例如是否有行星、是否适合生命）。
      - 语气: 科技感、史诗感、博学。
      - 格式: 纯文本段落，不要使用 Markdown 标题。
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }, 
        systemInstruction: "你是一个负责科普银河系知识的AI助手，用中文回答所有问题。",
      }
    });

    return response.text || "数据传输中断，无法获取该天体信息。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "通信中继离线。无法连接到银河系数据库。";
  }
};

export const generateGalaxyIntro = async (): Promise<string> => {
  if (!apiKey) return "欢迎来到银河系全景星图。";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "请用中文写一段简短的（2句话）开场白，欢迎用户进入“银河系全景探索系统”。语气要充满未来科技感。",
    });
    return response.text || "欢迎来到银河系全景探索系统，系统已就绪。";
  } catch (e) {
    return "欢迎来到银河系全景探索系统。";
  }
};