import { logger } from '../../utils/logger';

interface FinancialEntity {
  amount: number;
  currency: string;
  description: string;
  date?: string;
  context: string;
  position: number;
  confidence: number;
}

export async function extractFinancialEntities(text: string): Promise<FinancialEntity[]> {
  const entities: FinancialEntity[] = [];
  
  // Regex patterns for financial data extraction
  const patterns = {
    // Matches $1,234.56 or USD 1,234.56
    usd: /(?:\$|USD\s*)\s*([\d,]+(?:\.\d{2})?)/gi,
    // Matches €1,234.56 or EUR 1,234.56
    eur: /(?:€|EUR\s*)\s*([\d,]+(?:\.\d{2})?)/gi,
    // Matches dates in various formats
    date: /(?:(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})|(\d{4}[-/]\d{1,2}[-/]\d{1,2}))/g,
    // Matches percentage values
    percentage: /([\d.]+)\s*%/g,
  };
  
  // Extract USD amounts
  let match;
  while ((match = patterns.usd.exec(text)) !== null) {
    const amount = parseFloat(match[1].replace(/,/g, ''));
    const context = extractContext(text, match.index, 50);
    
    entities.push({
      amount,
      currency: 'USD',
      description: `USD amount: $${match[1]}`,
      context,
      position: match.index,
      confidence: 0.9,
    });
  }
  
  // Extract EUR amounts
  while ((match = patterns.eur.exec(text)) !== null) {
    const amount = parseFloat(match[1].replace(/,/g, ''));
    const context = extractContext(text, match.index, 50);
    
    entities.push({
      amount,
      currency: 'EUR',
      description: `EUR amount: €${match[1]}`,
      context,
      position: match.index,
      confidence: 0.9,
    });
  }
  
  // TODO: Add more sophisticated entity extraction
  // - Company names
  // - Financial metrics (revenue, expenses, etc.)
  // - Formulas and calculations
  // - Related dates for amounts
  
  return entities;
}

function extractContext(text: string, position: number, contextLength: number): string {
  const start = Math.max(0, position - contextLength);
  const end = Math.min(text.length, position + contextLength);
  return text.slice(start, end).replace(/\s+/g, ' ').trim();
}