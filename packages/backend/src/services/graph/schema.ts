import { memgraph } from '../../config/database';
import { logger } from '../../utils/logger';

export async function initializeMemgraphSchema() {
  const session = memgraph.session();
  
  try {
    // Create indexes for better performance
    const indexes = [
      'CREATE INDEX ON :Document(id);',
      'CREATE INDEX ON :FinancialEntity(id);',
      'CREATE INDEX ON :Company(identifier);',
      'CREATE INDEX ON :Formula(id);',
      'CREATE INDEX ON :TextChunk(id);',
    ];

    for (const index of indexes) {
      try {
        await session.run(index);
        logger.info(`Index created: ${index}`);
      } catch (error: any) {
        if (!error.message.includes('already exists')) {
          throw error;
        }
      }
    }

    // Create constraints
    const constraints = [
      'CREATE CONSTRAINT ON (d:Document) ASSERT d.id IS UNIQUE;',
      'CREATE CONSTRAINT ON (f:FinancialEntity) ASSERT f.id IS UNIQUE;',
      'CREATE CONSTRAINT ON (c:Company) ASSERT c.identifier IS UNIQUE;',
    ];

    for (const constraint of constraints) {
      try {
        await session.run(constraint);
        logger.info(`Constraint created: ${constraint}`);
      } catch (error: any) {
        if (!error.message.includes('already exists')) {
          throw error;
        }
      }
    }

  } finally {
    await session.close();
  }
}