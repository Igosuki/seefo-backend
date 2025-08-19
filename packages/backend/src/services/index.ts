import { logger } from '../utils/logger';
import { initializeMemgraphSchema } from './graph/schema';
import { initializeMeilisearchIndexes } from './search/indexes';
import { initializeQueues } from './queue';

export async function initializeServices() {
  try {
    // Initialize Memgraph schema
    await initializeMemgraphSchema();
    logger.info('Memgraph schema initialized');

    // Initialize Meilisearch indexes
    await initializeMeilisearchIndexes();
    logger.info('Meilisearch indexes initialized');

    // Initialize job queues
    await initializeQueues();
    logger.info('Job queues initialized');

  } catch (error) {
    logger.error('Service initialization failed:', error);
    throw error;
  }
}