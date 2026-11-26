import { Response } from 'express';
import { AuthRequest } from '../types';
import { AIService } from '../services/ai.service';

export class OCRController {
  static async scan(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { imageData } = req.body;

      if (!imageData || typeof imageData !== 'string' || !imageData.startsWith('data:image/')) {
        res.status(400).json({
          error: 'Image data is required and must be a valid base64 image data URL (e.g., data:image/jpeg;base64,...)',
        });
        return;
      }

      if (imageData.length > 10 * 1024 * 1024) {
        res.status(400).json({
          error: 'Image data exceeds maximum permissible payload size (10MB)',
        });
        return;
      }

      const result = await AIService.analyzeReceiptOCR(imageData);
      res.status(200).json(result);
    } catch (error: any) {
      console.error('[OCRController] Error:', error);
      res.status(500).json({ error: error.message || 'Failed to analyze receipt image' });
    }
  }
}
