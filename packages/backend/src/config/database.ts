import { Pool } from 'pg';
import Redis from 'ioredis';
import neo4j from 'neo4j-driver';
import { MeiliSearch } from 'meilisearch';
import * as Minio from 'minio';
import { logger } from '../utils/logger';

export let pgPool: Pool;
export let redis: Redis;
export let memgraph: neo4j.Driver;
export let meilisearch: MeiliSearch;
export let minioClient: Minio.Client;

export async function connectDatabases() {
  try {
    // PostgreSQL
    pgPool = new Pool({
      connectionString: process.env.DATABASE_URL,
    });
    await pgPool.query('SELECT 1');
    logger.info('PostgreSQL connected');

    // Redis
    redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
    await redis.ping();
    logger.info('Redis connected');

    // Memgraph (uses Neo4j driver)
    memgraph = neo4j.driver(
      `bolt://${process.env.MEMGRAPH_HOST || 'localhost'}:${process.env.MEMGRAPH_PORT || '7687'}`,
      neo4j.auth.basic(
        process.env.MEMGRAPH_USER || '',
        process.env.MEMGRAPH_PASSWORD || ''
      )
    );
    await memgraph.verifyConnectivity();
    logger.info('Memgraph connected');

    // Meilisearch
    meilisearch = new MeiliSearch({
      host: process.env.MEILISEARCH_HOST || 'http://localhost:7700',
      apiKey: process.env.MEILISEARCH_API_KEY,
    });
    await meilisearch.health();
    logger.info('Meilisearch connected');

    // MinIO
    minioClient = new Minio.Client({
      endPoint: process.env.MINIO_ENDPOINT || 'localhost',
      port: parseInt(process.env.MINIO_PORT || '9000'),
      useSSL: process.env.MINIO_USE_SSL === 'true',
      accessKey: process.env.MINIO_ACCESS_KEY || 'minioadmin',
      secretKey: process.env.MINIO_SECRET_KEY || 'minioadmin',
    });
    
    // Create buckets if they don't exist
    const buckets = ['documents', 'processed', 'embeddings'];
    for (const bucket of buckets) {
      const exists = await minioClient.bucketExists(bucket);
      if (!exists) {
        await minioClient.makeBucket(bucket);
        logger.info(`MinIO bucket '${bucket}' created`);
      }
    }
    logger.info('MinIO connected');

  } catch (error) {
    logger.error('Database connection failed:', error);
    throw error;
  }
}

export async function closeDatabases() {
  if (pgPool) await pgPool.end();
  if (redis) redis.disconnect();
  if (memgraph) await memgraph.close();
}