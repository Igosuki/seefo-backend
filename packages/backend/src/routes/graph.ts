import { Router } from 'express';
import { memgraph } from '../config/database';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Execute Cypher query
router.post('/query', async (req, res, next) => {
  const session = memgraph.session();
  
  try {
    const { query, parameters = {} } = req.body;
    
    if (!query) {
      throw new AppError(400, 'Query is required');
    }
    
    const result = await session.run(query, parameters);
    
    const records = result.records.map(record => {
      const obj: any = {};
      record.keys.forEach((key, i) => {
        obj[key] = record._fields[i];
      });
      return obj;
    });
    
    res.json({
      records,
      summary: {
        query: result.summary.query.text,
        parameters: result.summary.query.parameters,
        counters: result.summary.counters,
      },
    });
    
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
});

// Get node by ID
router.get('/nodes/:nodeType/:nodeId', async (req, res, next) => {
  const session = memgraph.session();
  
  try {
    const { nodeType, nodeId } = req.params;
    
    const result = await session.run(
      `MATCH (n:${nodeType} {id: $nodeId}) RETURN n`,
      { nodeId }
    );
    
    if (result.records.length === 0) {
      throw new AppError(404, 'Node not found');
    }
    
    const node = result.records[0].get('n');
    res.json(node);
    
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
});

// Get node relationships
router.get('/nodes/:nodeType/:nodeId/relationships', async (req, res, next) => {
  const session = memgraph.session();
  
  try {
    const { nodeType, nodeId } = req.params;
    const { direction = 'both', relationshipType, limit = 100 } = req.query;
    
    let query = '';
    if (direction === 'outgoing') {
      query = `MATCH (n:${nodeType} {id: $nodeId})-[r${relationshipType ? ':' + relationshipType : ''}]->(m) RETURN n, r, m LIMIT $limit`;
    } else if (direction === 'incoming') {
      query = `MATCH (n:${nodeType} {id: $nodeId})<-[r${relationshipType ? ':' + relationshipType : ''}]-(m) RETURN n, r, m LIMIT $limit`;
    } else {
      query = `MATCH (n:${nodeType} {id: $nodeId})-[r${relationshipType ? ':' + relationshipType : ''}]-(m) RETURN n, r, m LIMIT $limit`;
    }
    
    const result = await session.run(query, { 
      nodeId, 
      limit: parseInt(limit as string) 
    });
    
    const relationships = result.records.map(record => ({
      source: record.get('n'),
      relationship: record.get('r'),
      target: record.get('m'),
    }));
    
    res.json({ relationships });
    
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
});

// Get graph statistics
router.get('/stats', async (req, res, next) => {
  const session = memgraph.session();
  
  try {
    const queries = {
      documentCount: 'MATCH (n:Document) RETURN count(n) as count',
      entityCount: 'MATCH (n:FinancialEntity) RETURN count(n) as count',
      companyCount: 'MATCH (n:Company) RETURN count(n) as count',
      relationshipCount: 'MATCH ()-[r]->() RETURN count(r) as count',
    };
    
    const stats: any = {};
    
    for (const [key, query] of Object.entries(queries)) {
      const result = await session.run(query);
      stats[key] = result.records[0].get('count').toNumber();
    }
    
    res.json(stats);
    
  } catch (error) {
    next(error);
  } finally {
    await session.close();
  }
});

export default router;