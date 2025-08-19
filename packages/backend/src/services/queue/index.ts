import Queue from 'bull';
import { redis } from '../../config/database';
import { logger } from '../../utils/logger';
import { documentProcessor } from './processors/documentProcessor';
import { embeddingProcessor } from './processors/embeddingProcessor';
import { graphProcessor } from './processors/graphProcessor';

export let documentQueue: Queue.Queue;
export let embeddingQueue: Queue.Queue;
export let graphQueue: Queue.Queue;

export async function initializeQueues() {
  const defaultJobOptions = {
    removeOnComplete: true,
    removeOnFail: false,
  };

  // Document processing queue
  documentQueue = new Queue('document-processing', {
    redis: {
      port: parseInt(process.env.REDIS_PORT || '6379'),
      host: process.env.REDIS_HOST || 'localhost',
    },
    defaultJobOptions,
  });

  // Embedding generation queue
  embeddingQueue = new Queue('embedding-generation', {
    redis: {
      port: parseInt(process.env.REDIS_PORT || '6379'),
      host: process.env.REDIS_HOST || 'localhost',
    },
    defaultJobOptions,
  });

  // Graph update queue
  graphQueue = new Queue('graph-updates', {
    redis: {
      port: parseInt(process.env.REDIS_PORT || '6379'),
      host: process.env.REDIS_HOST || 'localhost',
    },
    defaultJobOptions,
  });

  // Register processors
  documentQueue.process(5, documentProcessor);
  embeddingQueue.process(3, embeddingProcessor);
  graphQueue.process(10, graphProcessor);

  // Error handlers
  const queues = [
    { name: 'document', queue: documentQueue },
    { name: 'embedding', queue: embeddingQueue },
    { name: 'graph', queue: graphQueue },
  ];

  queues.forEach(({ name, queue }) => {
    queue.on('error', (error) => {
      logger.error(`${name} queue error:`, error);
    });

    queue.on('failed', (job, error) => {
      logger.error(`${name} job ${job.id} failed:`, error);
    });
  });

  logger.info('All queues initialized and processors registered');
}