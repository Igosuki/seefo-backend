import { Job } from 'bull';
import { logger } from '../../../utils/logger';
import { generateEmbeddings } from '../../ml/embeddings';
import { meilisearch, minioClient } from '../../../config/database';

interface EmbeddingJob {
  documentId: string;
  text: string;
  metadata: Record<string, any>;
}

export async function embeddingProcessor(job: Job<EmbeddingJob>) {
  const { documentId, text, metadata } = job.data;
  
  try {
    logger.info(`Generating embeddings for document: ${documentId}`);
    
    // Split text into chunks for embedding
    const chunks = splitTextIntoChunks(text, 1000);
    const embeddingsData = [];
    
    for (let i = 0; i < chunks.length; i++) {
      const chunk = chunks[i];
      const embedding = await generateEmbeddings(chunk.text);
      
      embeddingsData.push({
        chunkId: `${documentId}_chunk_${i}`,
        documentId,
        text: chunk.text,
        embedding: embedding,
        metadata: {
          ...metadata,
          chunkIndex: i,
          totalChunks: chunks.length,
          startChar: chunk.start,
          endChar: chunk.end,
        },
      });
    }
    
    // Store embeddings in MinIO
    await minioClient.putObject(
      'embeddings',
      `${documentId}_embeddings.json`,
      JSON.stringify(embeddingsData),
      {
        'Content-Type': 'application/json',
      }
    );
    
    // Index in Meilisearch for semantic search
    const documentsIndex = meilisearch.index('documents');
    await documentsIndex.updateDocuments([{
      id: documentId,
      title: metadata.title || `Document ${documentId}`,
      content: text.substring(0, 5000), // First 5000 chars for search
      extractedText: text,
      type: metadata.classification?.type || 'unknown',
      source: metadata.source,
      createdAt: metadata.uploadedAt,
      tags: metadata.classification?.tags || [],
      embeddingsGenerated: true,
      chunksCount: chunks.length,
    }]);
    
    logger.info(`Embeddings generated for document ${documentId}: ${chunks.length} chunks`);
    
    return { documentId, chunksCount: chunks.length };
    
  } catch (error) {
    logger.error(`Failed to generate embeddings for ${documentId}:`, error);
    throw error;
  }
}

function splitTextIntoChunks(text: string, chunkSize: number): Array<{text: string; start: number; end: number}> {
  const chunks = [];
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  
  let currentChunk = '';
  let currentStart = 0;
  let currentPosition = 0;
  
  for (const sentence of sentences) {
    if (currentChunk.length + sentence.length > chunkSize && currentChunk.length > 0) {
      chunks.push({
        text: currentChunk.trim(),
        start: currentStart,
        end: currentPosition,
      });
      currentChunk = sentence;
      currentStart = currentPosition;
    } else {
      currentChunk += ' ' + sentence;
    }
    currentPosition += sentence.length;
  }
  
  if (currentChunk.trim().length > 0) {
    chunks.push({
      text: currentChunk.trim(),
      start: currentStart,
      end: currentPosition,
    });
  }
  
  return chunks;
}