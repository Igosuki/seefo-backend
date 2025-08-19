import { Router } from 'express';
import multer from 'multer';
import { v4 as uuidv4 } from 'uuid';
import { minioClient } from '../config/database';
import { documentQueue } from '../services/queue';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../utils/logger';

const router = Router();
const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit
  },
});

// Upload a document
router.post('/upload', upload.single('document'), async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError(400, 'No file uploaded');
    }

    const documentId = uuidv4();
    const objectName = `${documentId}_${req.file.originalname}`;
    
    // Upload to MinIO
    await minioClient.putObject(
      'documents',
      objectName,
      req.file.buffer,
      req.file.size,
      {
        'Content-Type': req.file.mimetype,
        'X-Document-Id': documentId,
      }
    );
    
    // Queue for processing
    await documentQueue.add({
      documentId,
      bucket: 'documents',
      objectName,
      metadata: {
        source: req.body.source || 'manual_upload',
        uploadedAt: new Date(),
        userId: req.body.userId,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
      },
    });
    
    res.json({
      documentId,
      status: 'queued',
      message: 'Document uploaded and queued for processing',
    });
    
  } catch (error) {
    next(error);
  }
});

// Get document status
router.get('/:documentId/status', async (req, res, next) => {
  try {
    const { documentId } = req.params;
    
    // Check if processed file exists
    try {
      await minioClient.statObject('processed', `${documentId}.json`);
      
      // Get processed data
      const stream = await minioClient.getObject('processed', `${documentId}.json`);
      const chunks: Buffer[] = [];
      for await (const chunk of stream) {
        chunks.push(chunk);
      }
      const processedData = JSON.parse(Buffer.concat(chunks).toString());
      
      res.json({
        documentId,
        status: 'completed',
        data: processedData,
      });
    } catch (error) {
      // Document not yet processed
      res.json({
        documentId,
        status: 'processing',
      });
    }
    
  } catch (error) {
    next(error);
  }
});

// List documents
router.get('/', async (req, res, next) => {
  try {
    const stream = minioClient.listObjects('documents', '', true);
    const documents = [];
    
    for await (const obj of stream) {
      documents.push({
        name: obj.name,
        size: obj.size,
        lastModified: obj.lastModified,
      });
    }
    
    res.json({ documents });
    
  } catch (error) {
    next(error);
  }
});

export default router;