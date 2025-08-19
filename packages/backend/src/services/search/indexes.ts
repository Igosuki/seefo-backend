import { meilisearch } from '../../config/database';
import { logger } from '../../utils/logger';

export async function initializeMeilisearchIndexes() {
  const indexes = [
    {
      uid: 'documents',
      primaryKey: 'id',
      settings: {
        searchableAttributes: ['title', 'content', 'extractedText'],
        filterableAttributes: ['type', 'source', 'createdAt', 'tags'],
        sortableAttributes: ['createdAt', 'updatedAt'],
        rankingRules: [
          'words',
          'typo',
          'proximity',
          'attribute',
          'sort',
          'exactness',
        ],
      },
    },
    {
      uid: 'financial_entities',
      primaryKey: 'id',
      settings: {
        searchableAttributes: ['description', 'companyName', 'category'],
        filterableAttributes: ['amount', 'currency', 'date', 'type', 'companyId'],
        sortableAttributes: ['amount', 'date'],
      },
    },
    {
      uid: 'companies',
      primaryKey: 'identifier',
      settings: {
        searchableAttributes: ['name', 'description', 'industry'],
        filterableAttributes: ['type', 'status', 'createdAt'],
        sortableAttributes: ['name', 'createdAt'],
      },
    },
  ];

  for (const indexConfig of indexes) {
    try {
      // Create or get index
      let index;
      try {
        index = await meilisearch.getIndex(indexConfig.uid);
        logger.info(`Index '${indexConfig.uid}' already exists`);
      } catch {
        const task = await meilisearch.createIndex(indexConfig.uid, {
          primaryKey: indexConfig.primaryKey,
        });
        await meilisearch.waitForTask(task.taskUid);
        index = await meilisearch.getIndex(indexConfig.uid);
        logger.info(`Index '${indexConfig.uid}' created`);
      }

      // Update settings
      const settingsTask = await index.updateSettings(indexConfig.settings);
      await meilisearch.waitForTask(settingsTask.taskUid);
      logger.info(`Index '${indexConfig.uid}' settings updated`);
      
    } catch (error) {
      logger.error(`Failed to initialize index ${indexConfig.uid}:`, error);
      throw error;
    }
  }
}