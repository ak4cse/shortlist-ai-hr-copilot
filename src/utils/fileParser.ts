import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import mammoth from 'mammoth';
import type { RawResume } from '../types';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

/**
 * Extracts plain text from an uploaded PDF, DOCX, TXT, or MD file.
 */
export async function parseResumeFile(file: File): Promise<RawResume> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  let rawText = '';
  let fileType: RawResume['fileType'] = 'txt';

  if (ext === 'pdf') {
    fileType = 'pdf';
    rawText = await extractPdfText(file);
  } else if (ext === 'docx') {
    fileType = 'docx';
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    rawText = result.value;
  } else {
    fileType = ext === 'md' ? 'md' : 'txt';
    rawText = await file.text();
  }

  return {
    id: `res_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    fileName: file.name,
    fileType,
    uploadedAt: new Date().toISOString(),
    rawText: rawText.replace(/\r\n/g, '\n').trim(),
  };
}

async function extractPdfText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const pages: string[] = [];

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((item) => ('str' in item ? item.str : ''))
      .filter(Boolean);
    pages.push(strings.join(' '));
  }

  return pages.join('\n\n');
}
