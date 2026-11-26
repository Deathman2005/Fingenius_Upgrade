import { AIAdvice, IAIAdvice } from '../models/AIAdvice';

export class AIAdviceService {
  static async getAdviceHistory(userId: string): Promise<IAIAdvice[]> {
    return AIAdvice.find({ userId }).sort({ createdAt: -1 }).limit(20);
  }

  static async saveAdvice(
    userId: string,
    data: { prompt?: string; response?: string; content?: string; event?: string; type?: string }
  ): Promise<IAIAdvice> {
    const responseText = data.response || data.content || '';
    return AIAdvice.create({
      userId,
      prompt: data.prompt || '',
      response: responseText,
      content: responseText,
      event: data.event,
      type: data.type || 'coach',
    });
  }
}
