import { logger } from '../../utils/logger';

interface Classification {
  type: string;
  confidence: number;
  tags: string[];
  financialRelevance: number;
}

export async function classifyDocument(text: string): Promise<Classification> {
  // Simple rule-based classifier for now
  // TODO: Replace with ML model or OpenAI API
  
  const textLower = text.toLowerCase();
  const classifications: Array<{type: string; keywords: string[]; tags: string[]}> = [
    {
      type: 'contract',
      keywords: ['agreement', 'contract', 'terms and conditions', 'hereby', 'party', 'parties'],
      tags: ['legal', 'agreement'],
    },
    {
      type: 'invoice',
      keywords: ['invoice', 'bill', 'payment due', 'invoice number', 'total amount'],
      tags: ['financial', 'payable'],
    },
    {
      type: 'financial_statement',
      keywords: ['balance sheet', 'income statement', 'cash flow', 'assets', 'liabilities', 'equity'],
      tags: ['financial', 'accounting'],
    },
    {
      type: 'business_plan',
      keywords: ['executive summary', 'market analysis', 'revenue projections', 'business model'],
      tags: ['strategic', 'planning'],
    },
    {
      type: 'bank_statement',
      keywords: ['account number', 'transaction', 'balance', 'deposit', 'withdrawal'],
      tags: ['financial', 'banking'],
    },
  ];
  
  let bestMatch = {
    type: 'unknown',
    score: 0,
    tags: ['unclassified'],
  };
  
  for (const classification of classifications) {
    const score = classification.keywords.reduce((acc, keyword) => {
      return acc + (textLower.includes(keyword) ? 1 : 0);
    }, 0);
    
    if (score > bestMatch.score) {
      bestMatch = {
        type: classification.type,
        score,
        tags: classification.tags,
      };
    }
  }
  
  // Calculate financial relevance
  const financialKeywords = ['$', 'usd', 'eur', 'amount', 'payment', 'revenue', 'cost', 'expense', 'profit'];
  const financialRelevance = financialKeywords.reduce((acc, keyword) => {
    return acc + (textLower.includes(keyword) ? 0.125 : 0);
  }, 0);
  
  return {
    type: bestMatch.type,
    confidence: Math.min(bestMatch.score / 3, 1), // Normalize confidence
    tags: bestMatch.tags,
    financialRelevance: Math.min(financialRelevance, 1),
  };
}