import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';

export class DocumentProcessor implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Document Processor',
    name: 'documentProcessor',
    icon: 'fa:file-alt',
    group: ['financial'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Process financial documents for text extraction and analysis',
    defaults: {
      name: 'Document Processor',
    },
    inputs: ['main'],
    outputs: ['main'],
    properties: [
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'Extract Text',
            value: 'extractText',
            description: 'Extract text from documents',
          },
          {
            name: 'Classify Document',
            value: 'classify',
            description: 'Classify document type',
          },
          {
            name: 'Extract Entities',
            value: 'extractEntities',
            description: 'Extract financial entities',
          },
          {
            name: 'Generate Embeddings',
            value: 'generateEmbeddings',
            description: 'Generate vector embeddings',
          },
        ],
        default: 'extractText',
      },
      {
        displayName: 'Backend URL',
        name: 'backendUrl',
        type: 'string',
        default: 'http://host.docker.internal:3001',
        description: 'URL of the financial graph backend',
      },
      {
        displayName: 'Options',
        name: 'options',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        options: [
          {
            displayName: 'Include Metadata',
            name: 'includeMetadata',
            type: 'boolean',
            default: true,
            description: 'Whether to include document metadata',
          },
          {
            displayName: 'Chunk Size',
            name: 'chunkSize',
            type: 'number',
            default: 1000,
            description: 'Size of text chunks for embedding generation',
            displayOptions: {
              show: {
                '/operation': ['generateEmbeddings'],
              },
            },
          },
          {
            displayName: 'Entity Types',
            name: 'entityTypes',
            type: 'multiOptions',
            options: [
              {
                name: 'Amounts',
                value: 'amounts',
              },
              {
                name: 'Dates',
                value: 'dates',
              },
              {
                name: 'Companies',
                value: 'companies',
              },
              {
                name: 'Percentages',
                value: 'percentages',
              },
            ],
            default: ['amounts', 'companies'],
            description: 'Types of entities to extract',
            displayOptions: {
              show: {
                '/operation': ['extractEntities'],
              },
            },
          },
        ],
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const operation = this.getNodeParameter('operation', 0) as string;
    const backendUrl = this.getNodeParameter('backendUrl', 0) as string;

    for (let i = 0; i < items.length; i++) {
      try {
        const item = items[i];
        const options = this.getNodeParameter('options', i) as any;

        if (operation === 'extractText') {
          // Check if binary data exists
          if (!item.binary || !Object.keys(item.binary).length) {
            throw new Error('No binary data found');
          }

          const binaryPropertyName = Object.keys(item.binary)[0];
          const binaryData = item.binary[binaryPropertyName];

          // Mock text extraction (in production, call backend API)
          const extractedData = {
            text: `Extracted text from ${binaryData.fileName}:\n\nThis is a financial document containing important information about revenue, expenses, and profit margins.`,
            metadata: {
              fileName: binaryData.fileName,
              fileType: binaryData.mimeType,
              pageCount: 5,
              wordCount: 1500,
              extractedAt: new Date().toISOString(),
            },
          };

          returnData.push({
            json: extractedData,
            binary: options.includeMetadata ? item.binary : undefined,
          });
        } else if (operation === 'classify') {
          const text = item.json.text || item.json.content || '';
          
          // Mock classification (in production, call backend API)
          const classification = {
            type: 'financial_statement',
            confidence: 0.92,
            tags: ['quarterly', 'revenue', 'official'],
            financialRelevance: 0.95,
            suggestedCategories: ['accounting', 'reports', 'Q4-2023'],
          };

          returnData.push({
            json: {
              ...item.json,
              classification,
            },
          });
        } else if (operation === 'extractEntities') {
          const text = item.json.text || item.json.content || '';
          const entityTypes = options.entityTypes || ['amounts', 'companies'];
          
          // Mock entity extraction
          const entities = {
            amounts: [
              {
                value: 1500000,
                currency: 'USD',
                context: 'Total revenue for Q4 2023',
                confidence: 0.95,
              },
              {
                value: 500000,
                currency: 'USD',
                context: 'Operating expenses',
                confidence: 0.90,
              },
            ],
            companies: [
              {
                name: 'ABC Corporation',
                type: 'customer',
                mentions: 3,
              },
              {
                name: 'XYZ Ltd',
                type: 'vendor',
                mentions: 2,
              },
            ],
            dates: [
              {
                date: '2023-12-31',
                context: 'Period ending',
                format: 'YYYY-MM-DD',
              },
            ],
          };

          const filteredEntities = Object.keys(entities)
            .filter(key => entityTypes.includes(key))
            .reduce((obj, key) => {
              obj[key] = entities[key];
              return obj;
            }, {} as any);

          returnData.push({
            json: {
              ...item.json,
              entities: filteredEntities,
            },
          });
        } else if (operation === 'generateEmbeddings') {
          const text = item.json.text || item.json.content || '';
          const chunkSize = options.chunkSize || 1000;
          
          // Mock embedding generation
          const embeddings = {
            documentId: item.json.documentId || `doc_${Date.now()}`,
            chunks: [
              {
                text: text.substring(0, chunkSize),
                embedding: Array(1536).fill(0).map(() => Math.random()),
                chunkIndex: 0,
              },
            ],
            model: 'text-embedding-ada-002',
            totalChunks: Math.ceil(text.length / chunkSize),
          };

          returnData.push({
            json: {
              ...item.json,
              embeddings,
            },
          });
        }
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ 
            json: { 
              error: error.message,
              operation,
              itemIndex: i,
            } 
          });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error);
      }
    }

    return [returnData];
  }
}