import { Response } from 'express';
import { AuthRequest } from '../types';
import { AIService } from '../services/ai.service';
import { extractTextFromPDF } from '../utils/pdfService';

export class PortfolioController {
  static async analyze(req: AuthRequest, res: Response): Promise<void> {
    try {
      let text = '';

      if (req.file) {
        if (req.file.mimetype === 'application/pdf') {
          text = await extractTextFromPDF(req.file.buffer);
        } else {
          res.status(400).json({ error: 'Unsupported file type. Please upload a PDF or provide OCR text.' });
          return;
        }
      } else if (req.body?.text) {
        text = req.body.text;
      }

      if (!text || text.length < 10) {
        res.status(400).json({
          error: 'Could not extract enough text from the document. Please try a clearer scan or an image.',
        });
        return;
      }

      const result = await AIService.analyzePortfolio(req.user!, text);
      res.status(200).json(result);
    } catch (error: any) {
      console.error('[PortfolioController] Error:', error);
      res.status(500).json({ error: error.message || 'Failed to process portfolio statement' });
    }
  }
}
