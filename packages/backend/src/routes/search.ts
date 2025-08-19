import { Router } from 'express';
import { meilisearch } from '../config/database';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Search documents
router.post('/documents', async (req, res, next) => {
  try {
    const { query, filters, limit = 20, offset = 0 } = req.body;
    
    const index = meilisearch.index('documents');
    const searchResults = await index.search(query, {
      limit,
      offset,
      filter: filters,
      attributesToHighlight: ['content', 'title'],
    });
    
    res.json(searchResults);
    
  } catch (error) {
    next(error);
  }
});

// Search financial entities
router.post('/entities', async (req, res, next) => {
  try {
    const { query, filters, limit = 20, offset = 0 } = req.body;
    
    const index = meilisearch.index('financial_entities');
    const searchResults = await index.search(query, {
      limit,
      offset,
      filter: filters,
    });
    
    res.json(searchResults);
    
  } catch (error) {
    next(error);
  }
});

// Search companies
router.post('/companies', async (req, res, next) => {
  try {
    const { query, filters, limit = 20, offset = 0 } = req.body;
    
    const index = meilisearch.index('companies');
    const searchResults = await index.search(query, {
      limit,
      offset,
      filter: filters,
    });
    
    res.json(searchResults);
    
  } catch (error) {
    next(error);
  }
});

// Get search facets
router.get('/facets/:indexName', async (req, res, next) => {
  try {
    const { indexName } = req.params;
    const validIndexes = ['documents', 'financial_entities', 'companies'];
    
    if (!validIndexes.includes(indexName)) {
      throw new AppError(400, 'Invalid index name');
    }
    
    const index = meilisearch.index(indexName);
    const settings = await index.getSettings();
    
    res.json({
      filterableAttributes: settings.filterableAttributes,
      sortableAttributes: settings.sortableAttributes,
    });
    
  } catch (error) {
    next(error);
  }
});

export default router;