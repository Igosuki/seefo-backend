import { Router } from 'express';
import axios from 'axios';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();

const n8nApi = axios.create({
  baseURL: process.env.N8N_API_URL || 'http://localhost:5678',
  headers: {
    'X-N8N-API-KEY': process.env.N8N_API_KEY || '',
  },
});

// Get all workflows
router.get('/', async (req, res, next) => {
  try {
    const response = await n8nApi.get('/api/v1/workflows');
    res.json(response.data);
  } catch (error: any) {
    logger.error('Failed to fetch workflows:', error.response?.data || error.message);
    next(new AppError(500, 'Failed to fetch workflows'));
  }
});

// Get workflow by ID
router.get('/:workflowId', async (req, res, next) => {
  try {
    const { workflowId } = req.params;
    const response = await n8nApi.get(`/api/v1/workflows/${workflowId}`);
    res.json(response.data);
  } catch (error: any) {
    if (error.response?.status === 404) {
      next(new AppError(404, 'Workflow not found'));
    } else {
      logger.error('Failed to fetch workflow:', error.response?.data || error.message);
      next(new AppError(500, 'Failed to fetch workflow'));
    }
  }
});

// Execute workflow
router.post('/:workflowId/execute', async (req, res, next) => {
  try {
    const { workflowId } = req.params;
    const { data } = req.body;
    
    const response = await n8nApi.post(`/api/v1/workflows/${workflowId}/execute`, {
      data,
    });
    
    res.json(response.data);
  } catch (error: any) {
    logger.error('Failed to execute workflow:', error.response?.data || error.message);
    next(new AppError(500, 'Failed to execute workflow'));
  }
});

// Get workflow executions
router.get('/:workflowId/executions', async (req, res, next) => {
  try {
    const { workflowId } = req.params;
    const response = await n8nApi.get(`/api/v1/executions`, {
      params: {
        workflowId,
      },
    });
    res.json(response.data);
  } catch (error: any) {
    logger.error('Failed to fetch executions:', error.response?.data || error.message);
    next(new AppError(500, 'Failed to fetch executions'));
  }
});

// Trigger workflow via webhook (for custom nodes)
router.post('/webhook/:webhookId', async (req, res, next) => {
  try {
    const { webhookId } = req.params;
    const webhookUrl = `${process.env.N8N_API_URL}/webhook/${webhookId}`;
    
    const response = await axios.post(webhookUrl, req.body, {
      headers: req.headers as any,
    });
    
    res.json(response.data);
  } catch (error: any) {
    logger.error('Failed to trigger webhook:', error.response?.data || error.message);
    next(new AppError(500, 'Failed to trigger webhook'));
  }
});

export default router;