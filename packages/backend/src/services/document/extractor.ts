import pdfParse from 'pdf-parse';
import * as XLSX from 'xlsx';
import { logger } from '../../utils/logger';

interface ExtractedData {
  text: string;
  metadata: {
    pageCount?: number;
    wordCount?: number;
    fileType: string;
    sheets?: string[];
  };
}

export async function extractText(buffer: Buffer, filename: string): Promise<ExtractedData> {
  const extension = filename.split('.').pop()?.toLowerCase();
  
  switch (extension) {
    case 'pdf':
      return await extractPDF(buffer);
    case 'xlsx':
    case 'xls':
      return extractExcel(buffer);
    case 'txt':
      return extractPlainText(buffer);
    default:
      throw new Error(`Unsupported file type: ${extension}`);
  }
}

async function extractPDF(buffer: Buffer): Promise<ExtractedData> {
  try {
    const data = await pdfParse(buffer);
    return {
      text: data.text,
      metadata: {
        pageCount: data.numpages,
        wordCount: data.text.split(/\s+/).length,
        fileType: 'pdf',
      },
    };
  } catch (error) {
    logger.error('PDF extraction failed:', error);
    throw new Error('Failed to extract PDF content');
  }
}

function extractExcel(buffer: Buffer): ExtractedData {
  try {
    const workbook = XLSX.read(buffer);
    let fullText = '';
    const sheetNames: string[] = [];
    
    workbook.SheetNames.forEach(sheetName => {
      sheetNames.push(sheetName);
      const worksheet = workbook.Sheets[sheetName];
      const sheetText = XLSX.utils.sheet_to_txt(worksheet);
      fullText += `Sheet: ${sheetName}\n${sheetText}\n\n`;
    });
    
    return {
      text: fullText,
      metadata: {
        wordCount: fullText.split(/\s+/).length,
        fileType: 'excel',
        sheets: sheetNames,
      },
    };
  } catch (error) {
    logger.error('Excel extraction failed:', error);
    throw new Error('Failed to extract Excel content');
  }
}

function extractPlainText(buffer: Buffer): ExtractedData {
  const text = buffer.toString('utf-8');
  return {
    text,
    metadata: {
      wordCount: text.split(/\s+/).length,
      fileType: 'text',
    },
  };
}