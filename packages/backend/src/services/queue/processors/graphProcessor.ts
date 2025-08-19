import { Job } from 'bull';
import { memgraph } from '../../../config/database';
import { logger } from '../../../utils/logger';
import { extractFinancialEntities } from '../../document/entityExtractor';

interface GraphJob {
  type: 'document' | 'financial_entity' | 'relationship';
  documentId?: string;
  data: any;
}

export async function graphProcessor(job: Job<GraphJob>) {
  const { type, documentId, data } = job.data;
  const session = memgraph.session();
  
  try {
    logger.info(`Processing graph update: ${type} - ${documentId || 'N/A'}`);
    
    switch (type) {
      case 'document':
        await processDocument(session, data);
        break;
      case 'financial_entity':
        await processFinancialEntity(session, data);
        break;
      case 'relationship':
        await processRelationship(session, data);
        break;
    }
    
    logger.info(`Graph update completed: ${type} - ${documentId || 'N/A'}`);
    
  } catch (error) {
    logger.error(`Failed to process graph update:`, error);
    throw error;
  } finally {
    await session.close();
  }
}

async function processDocument(session: any, data: any) {
  const { documentId, extractedText, metadata } = data;
  
  // Create Document node
  await session.run(
    `CREATE (d:Document {
      id: $id,
      type: $type,
      source: $source,
      title: $title,
      createdAt: datetime($createdAt),
      classification: $classification
    })`,
    {
      id: documentId,
      type: metadata.classification?.type || 'unknown',
      source: metadata.source,
      title: metadata.title || `Document ${documentId}`,
      createdAt: metadata.uploadedAt,
      classification: JSON.stringify(metadata.classification),
    }
  );
  
  // Extract and create financial entities
  const entities = await extractFinancialEntities(extractedText);
  
  for (const entity of entities) {
    // Create FinancialEntity node
    const entityResult = await session.run(
      `MERGE (f:FinancialEntity {
        amount: $amount,
        currency: $currency,
        date: date($date)
      })
      ON CREATE SET 
        f.id = randomUUID(),
        f.description = $description,
        f.context = $context
      RETURN f.id as entityId`,
      {
        amount: entity.amount,
        currency: entity.currency,
        date: entity.date || new Date().toISOString().split('T')[0],
        description: entity.description,
        context: entity.context,
      }
    );
    
    // Create relationship between Document and FinancialEntity
    const entityId = entityResult.records[0].get('entityId');
    await session.run(
      `MATCH (d:Document {id: $documentId})
       MATCH (f:FinancialEntity {id: $entityId})
       CREATE (d)-[:MENTIONS {
         confidence: $confidence,
         position: $position
       }]->(f)`,
      {
        documentId,
        entityId,
        confidence: entity.confidence || 1.0,
        position: entity.position || 0,
      }
    );
  }
}

async function processFinancialEntity(session: any, data: any) {
  // Implementation for processing individual financial entities
  logger.info('Processing financial entity:', data);
}

async function processRelationship(session: any, data: any) {
  // Implementation for processing relationships between entities
  logger.info('Processing relationship:', data);
}