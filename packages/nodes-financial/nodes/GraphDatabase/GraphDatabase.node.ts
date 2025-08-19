import {
  IExecuteFunctions,
  INodeExecutionData,
  INodeType,
  INodeTypeDescription,
  NodeOperationError,
} from 'n8n-workflow';

export class GraphDatabase implements INodeType {
  description: INodeTypeDescription = {
    displayName: 'Graph Database',
    name: 'graphDatabase',
    icon: 'fa:project-diagram',
    group: ['financial'],
    version: 1,
    subtitle: '={{$parameter["operation"]}}',
    description: 'Interact with Memgraph for financial entity relationships',
    defaults: {
      name: 'Graph Database',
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
            name: 'Create Node',
            value: 'createNode',
            description: 'Create a new node',
          },
          {
            name: 'Create Relationship',
            value: 'createRelationship',
            description: 'Create relationship between nodes',
          },
          {
            name: 'Query',
            value: 'query',
            description: 'Execute Cypher query',
          },
          {
            name: 'Find Connections',
            value: 'findConnections',
            description: 'Find connections between entities',
          },
        ],
        default: 'createNode',
      },
      {
        displayName: 'Backend URL',
        name: 'backendUrl',
        type: 'string',
        default: 'http://host.docker.internal:3001',
        description: 'URL of the financial graph backend',
      },
      {
        displayName: 'Node Type',
        name: 'nodeType',
        type: 'options',
        displayOptions: {
          show: {
            operation: ['createNode'],
          },
        },
        options: [
          {
            name: 'Document',
            value: 'Document',
          },
          {
            name: 'Financial Entity',
            value: 'FinancialEntity',
          },
          {
            name: 'Company',
            value: 'Company',
          },
          {
            name: 'Formula',
            value: 'Formula',
          },
        ],
        default: 'Document',
      },
      {
        displayName: 'Node Properties',
        name: 'nodeProperties',
        type: 'json',
        displayOptions: {
          show: {
            operation: ['createNode'],
          },
        },
        default: '{\n  "name": "Example",\n  "type": "document"\n}',
        description: 'Properties for the node',
      },
      {
        displayName: 'Cypher Query',
        name: 'cypherQuery',
        type: 'string',
        typeOptions: {
          rows: 5,
        },
        displayOptions: {
          show: {
            operation: ['query'],
          },
        },
        default: 'MATCH (n) RETURN n LIMIT 10',
        description: 'Cypher query to execute',
      },
      {
        displayName: 'Source Node ID',
        name: 'sourceNodeId',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['createRelationship', 'findConnections'],
          },
        },
        default: '',
        description: 'ID of the source node',
      },
      {
        displayName: 'Target Node ID',
        name: 'targetNodeId',
        type: 'string',
        displayOptions: {
          show: {
            operation: ['createRelationship'],
          },
        },
        default: '',
        description: 'ID of the target node',
      },
      {
        displayName: 'Relationship Type',
        name: 'relationshipType',
        type: 'options',
        displayOptions: {
          show: {
            operation: ['createRelationship'],
          },
        },
        options: [
          {
            name: 'Mentions',
            value: 'MENTIONS',
          },
          {
            name: 'Calculated By',
            value: 'CALCULATED_BY',
          },
          {
            name: 'Referenced In',
            value: 'REFERENCED_IN',
          },
          {
            name: 'Related To',
            value: 'RELATED_TO',
          },
        ],
        default: 'MENTIONS',
      },
      {
        displayName: 'Options',
        name: 'options',
        type: 'collection',
        placeholder: 'Add Option',
        default: {},
        options: [
          {
            displayName: 'Max Depth',
            name: 'maxDepth',
            type: 'number',
            default: 3,
            description: 'Maximum depth for connection search',
            displayOptions: {
              show: {
                '/operation': ['findConnections'],
              },
            },
          },
          {
            displayName: 'Return Format',
            name: 'returnFormat',
            type: 'options',
            options: [
              {
                name: 'Full Graph',
                value: 'fullGraph',
              },
              {
                name: 'Paths Only',
                value: 'paths',
              },
              {
                name: 'Nodes Only',
                value: 'nodes',
              },
            ],
            default: 'fullGraph',
            displayOptions: {
              show: {
                '/operation': ['findConnections'],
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
        
        if (operation === 'createNode') {
          const nodeType = this.getNodeParameter('nodeType', i) as string;
          const nodeProperties = this.getNodeParameter('nodeProperties', i) as string;
          
          // Mock node creation
          const createdNode = {
            id: `${nodeType.toLowerCase()}_${Date.now()}`,
            type: nodeType,
            properties: JSON.parse(nodeProperties),
            createdAt: new Date().toISOString(),
          };

          returnData.push({
            json: {
              ...item.json,
              node: createdNode,
              operation: 'created',
            },
          });
        } else if (operation === 'createRelationship') {
          const sourceNodeId = this.getNodeParameter('sourceNodeId', i) as string;
          const targetNodeId = this.getNodeParameter('targetNodeId', i) as string;
          const relationshipType = this.getNodeParameter('relationshipType', i) as string;
          
          // Mock relationship creation
          const relationship = {
            id: `rel_${Date.now()}`,
            type: relationshipType,
            source: sourceNodeId,
            target: targetNodeId,
            properties: {
              createdAt: new Date().toISOString(),
              confidence: 0.95,
            },
          };

          returnData.push({
            json: {
              ...item.json,
              relationship,
              operation: 'relationship_created',
            },
          });
        } else if (operation === 'query') {
          const cypherQuery = this.getNodeParameter('cypherQuery', i) as string;
          
          // Mock query results
          const queryResults = {
            query: cypherQuery,
            records: [
              {
                n: {
                  id: 'doc_123',
                  type: 'Document',
                  properties: {
                    title: 'Financial Report Q4 2023',
                    source: 'google_drive',
                  },
                },
              },
              {
                n: {
                  id: 'entity_456',
                  type: 'FinancialEntity',
                  properties: {
                    amount: 1500000,
                    currency: 'USD',
                    description: 'Total Revenue',
                  },
                },
              },
            ],
            summary: {
              nodesCreated: 0,
              relationshipsCreated: 0,
              propertiesSet: 0,
              labelsAdded: 0,
            },
          };

          returnData.push({
            json: queryResults,
          });
        } else if (operation === 'findConnections') {
          const sourceNodeId = this.getNodeParameter('sourceNodeId', i) as string;
          const options = this.getNodeParameter('options', i) as any;
          
          // Mock connection finding
          const connections = {
            sourceNode: {
              id: sourceNodeId,
              type: 'Document',
              properties: {
                title: 'Contract ABC',
              },
            },
            connections: [
              {
                path: [sourceNodeId, 'entity_789', 'company_101'],
                nodes: [
                  {
                    id: 'entity_789',
                    type: 'FinancialEntity',
                    properties: {
                      amount: 50000,
                      currency: 'USD',
                    },
                  },
                  {
                    id: 'company_101',
                    type: 'Company',
                    properties: {
                      name: 'ABC Corporation',
                    },
                  },
                ],
                relationships: [
                  {
                    type: 'MENTIONS',
                    properties: {
                      confidence: 0.9,
                    },
                  },
                  {
                    type: 'RELATED_TO',
                    properties: {
                      strength: 0.85,
                    },
                  },
                ],
              },
            ],
            totalConnections: 1,
            maxDepth: options.maxDepth || 3,
          };

          returnData.push({
            json: connections,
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