import { PDFParse } from 'pdf-parse';
import path from 'path';
import { pathToFileURL } from 'url';

// Set worker source for pdfjs-dist
try {
  const workerPath = path.resolve(process.cwd(), 'node_modules/pdfjs-dist/legacy/build/pdf.worker.mjs');
  const workerUrl = pathToFileURL(workerPath).href;
  PDFParse.setWorker(workerUrl);
} catch (e) {
  // Silent fallback if worker not explicitly required
}

export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  let parser: PDFParse | null = null;
  try {
    parser = new PDFParse({ data: buffer });
    const textResult = await parser.getText();
    return textResult.text;
  } catch (err: any) {
    console.error('Detailed PDF Parsing Error:', err);
    throw new Error(`Failed to parse PDF document: ${err.message || String(err)}`);
  } finally {
    if (parser) {
      await parser.destroy();
    }
  }
}
