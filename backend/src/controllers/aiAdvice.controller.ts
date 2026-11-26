import { Response } from 'express';
import { AuthRequest } from '../types';
import { AIAdviceService } from '../services/aiAdvice.service';

export class AIAdviceController {
  static async getHistory(req: AuthRequest, res: Response): Promise<void> {
    try {
      const history = await AIAdviceService.getAdviceHistory(req.user!._id.toString());
      res.status(200).json(history);
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Failed to fetch AI advice history' });
    }
  }

  static async saveAdvice(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { prompt, response, content, event, type } = req.body;
      const adviceContent = response || content;
      if (!adviceContent || typeof adviceContent !== 'string' || !adviceContent.trim()) {
        res.status(400).json({ error: 'Valid advice content or response string is required' });
        return;
      }

      const saved = await AIAdviceService.saveAdvice(req.user!._id.toString(), {
        prompt: prompt && typeof prompt === 'string' ? prompt.slice(0, 1000) : '',
        response: adviceContent.slice(0, 10000),
        content: adviceContent.slice(0, 10000),
        event: event && typeof event === 'string' ? event.slice(0, 50) : undefined,
        type: type && typeof type === 'string' ? type.slice(0, 50) : 'coach',
      });
      res.status(201).json(saved);
    } catch (error: any) {
      res.status(400).json({ error: error.message || 'Failed to save AI advice' });
    }
  }
}
