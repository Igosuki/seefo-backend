import { Job } from 'bull';
import { logger } from '../../../utils/logger';
import { minioClient } from '../../../config/database';
import { extractText } from '../../document/extractor';
import { classifyDocument } from '../../document/classifier';
import { embeddingQueue, graphQueue } from '../index';

interface DocumentJob {
  documentId: string;
  bucket: string;
  objectName: string;
  metadata: {
    source: string;
    uploadedAt: Date;
    userId?: string;
  };
}

export async function documentProcessor(job: Job<DocumentJob>) {
  const { documentId, bucket, objectName, metadata } = job.data;
  
  try {
    logger.info(`Processing document: ${documentId}`);
    
    // Download document from MinIO
    const stream = await minioClient.getObject(bucket, objectName);
    const chunks: Buffer[] = [];
    
    for await (const chunk of stream) {
      chunks.push(chunk);
    }
    
    const buffer = Buffer.concat(chunks);
    
    // Extract text based on file type
    const extractedData = await extractText(buffer, objectName);
    
    // Classify document
    const classification = await classifyDocument(extractedData.text);
    
    // Store processed data
    const processedData = {
      documentId,
      originalFile: objectName,
      extractedText: extractedData.text,
      metadata: {
        ...metadata,
        ...extractedData.metadata,
        classification,
        processedAt: new Date(),
      },
    };
    
    // Save to processed bucket
    await minioClient.putObject(
      'processed',
      `${documentId}.json`,
      JSON.stringify(processedData),
      {
        'Content-Type': 'application/json',
      }
    );
    
    // Queue for embedding generation
    await embeddingQueue.add({
      documentId,
      text: extractedData.text,
      metadata: processedData.metadata,
    });
    
    // Queue for graph updates
    await graphQueue.add({
      type: 'document',
      documentId,
      data: processedData,
    });
    
    logger.info(`Document ${documentId} processed successfully`);
    
    return processedData;
    
  } catch (error) {
    logger.error(`Failed to process document ${documentId}:`, error);
    throw error;
  }
}