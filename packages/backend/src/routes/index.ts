import { Router } from 'express';
import documentsRouter from './documents';
import searchRouter from './search';
import graphRouter from './graph';
import workflowRouter from './workflow';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

router.use('/documents', documentsRouter);
router.use('/search', searchRouter);
router.use('/graph', graphRouter);
router.use('/workflow', workflowRouter);

export default router;