import { Response } from 'express';
import { AuthRequest } from '../types';
import { AIService } from '../services/ai.service';
import { extractTextFromPDF } from '../utils/pdfService';

export class TaxController {
  static async analyze(req: AuthRequest, res: Response): Promise<void> {
    try {
      let text = '';
      const manualIncome = req.body?.manualIncome;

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

      const result = await AIService.analyzeTax(req.user!, text, manualIncome);
      res.status(200).json(result);
    } catch (error: any) {
      console.error('[TaxController] Error:', error);
      res.status(500).json({ error: error.message || 'Failed to process tax analysis' });
    }
  }
}
