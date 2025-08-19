import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';

export class GoogleDriveFinancial implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Google Drive Financial',
    name: 'googleDriveFinancial',
    icon: 'file:googledrive.svg',
    group: ['financial'],
    version: 1,
    subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
    description: 'Access and process financial documents from Google Drive',
    defaults: {
      name: 'Google Drive Financial',
    },
    inputs: ['main'],
    outputs: ['main'],
    credentials: [
      {
        name: 'googleDriveFinancialApi',
        required: true,
      },
    ],
    properties: [
      {
        displayName: 'Resource',
        name: 'resource',
        type: 'options',
        noDataExpression: true,
        options: [
          {
            name: 'File',
            value: 'file',
          },
          {
            name: 'Folder',
            value: 'folder',
          },
        ],
        default: 'file',
      },
      {
        displayName: 'Operation',
        name: 'operation',
        type: 'options',
        noDataExpression: true,
        displayOptions: {
          show: {
            resource: ['file'],
          },
        },
        options: [
          {
            name: 'Download',
            value: 'download',
            description: 'Download a file',
          },
          {
            name: 'List',
            value: 'list',
            description: 'List files',
          },
          {
            name: 'Search Financial',
            value: 'searchFinancial',
            description: 'Search for financial documents',
          },
        ],
        default: 'list',
      },
      {
        displayName: 'File ID',
        name: 'fileId',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['file'],
            operation: ['download'],
          },
        },
        default: '',
        required: true,
        description: 'The ID of the file to download',
      },
      {
        displayName: 'Search Query',
        name: 'searchQuery',
        type: 'string',
        displayOptions: {
          show: {
            resource: ['file'],
            operation: ['searchFinancial'],
          },
        },
        default: '',
        placeholder: 'e.g., invoice, contract, financial statement',
        description: 'Search for specific financial document types',
      },
      {
        displayName: 'Additional Fields',
        name: 'additionalFields',
        type: 'collection',
        placeholder: 'Add Field',
        default: {},
        options: [
          {
            displayName: 'Date Range',
            name: 'dateRange',
            type: 'dateRange',
            default: '',
            description: 'Filter by document creation date',
          },
          {
            displayName: 'File Types',
            name: 'fileTypes',
            type: 'multiOptions',
            options: [
              {
                name: 'PDF',
                value: 'pdf',
              },
              {
                name: 'Excel',
                value: 'xlsx',
              },
              {
                name: 'Word',
                value: 'docx',
              },
              {
                name: 'CSV',
                value: 'csv',
              },
            ],
            default: [],
            description: 'Filter by file type',
          },
          {
            displayName: 'Process Immediately',
            name: 'processImmediately',
            type: 'boolean',
            default: false,
            description: 'Whether to immediately process the document for financial data extraction',
          },
        ],
      },
    ],
  };

  async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
    const items = this.getInputData();
    const returnData: INodeExecutionData[] = [];
    const resource = this.getNodeParameter('resource', 0) as string;
    const operation = this.getNodeParameter('operation', 0) as string;

    for (let i = 0; i < items.length; i++) {
      try {
        if (resource === 'file') {
          if (operation === 'download') {
            const fileId = this.getNodeParameter('fileId', i) as string;
            
            // TODO: Implement Google Drive API download
            const fileData = {
              fileId,
              fileName: 'financial_document.pdf',
              mimeType: 'application/pdf',
              size: 1024 * 50, // 50KB mock
              content: Buffer.from('Mock file content'),
              metadata: {
                createdTime: new Date().toISOString(),
                modifiedTime: new Date().toISOString(),
              },
            };

            returnData.push({
              json: fileData,
              binary: {
                data: {
                  data: fileData.content.toString('base64'),
                  mimeType: fileData.mimeType,
                  fileName: fileData.fileName,
                },
              },
            });
          } else if (operation === 'list') {
            // TODO: Implement Google Drive API list
            const mockFiles = [
              {
                id: '1234',
                name: 'Q4_Financial_Statement.pdf',
                mimeType: 'application/pdf',
                size: 1024 * 100,
                createdTime: '2024-01-15T10:00:00Z',
                modifiedTime: '2024-01-15T10:00:00Z',
              },
              {
                id: '5678',
                name: 'Invoice_2024_001.pdf',
                mimeType: 'application/pdf',
                size: 1024 * 50,
                createdTime: '2024-01-10T10:00:00Z',
                modifiedTime: '2024-01-10T10:00:00Z',
              },
            ];

            returnData.push(...mockFiles.map(file => ({ json: file })));
          } else if (operation === 'searchFinancial') {
            const searchQuery = this.getNodeParameter('searchQuery', i) as string;
            const additionalFields = this.getNodeParameter('additionalFields', i) as any;
            
            // TODO: Implement financial document search
            const searchResults = {
              query: searchQuery,
              totalResults: 2,
              files: [
                {
                  id: '9999',
                  name: 'Contract_ABC_Corp.pdf',
                  mimeType: 'application/pdf',
                  relevanceScore: 0.95,
                  financialType: 'contract',
                  extractedData: {
                    parties: ['ABC Corp', 'XYZ Ltd'],
                    amount: '$50,000',
                    date: '2024-01-01',
                  },
                },
              ],
            };

            returnData.push({ json: searchResults });
          }
        }
      } catch (error) {
        if (this.continueOnFail()) {
          returnData.push({ json: { error: error.message } });
          continue;
        }
        throw new NodeOperationError(this.getNode(), error);
      }
    }

    return [returnData];
  }
}