import { Router } from 'express';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { z } from 'zod';
import { ContactModel } from '../models/ContactSubmission';
import { logger } from '../utils/logger';

const ContactBodySchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  category: z.enum(['support', 'enterprise', 'bug', 'feedback']),
  message: z.string().trim().min(10).max(4000),
});

export function createContactRouter(): Router {
  const router = Router();

  router.post('/', async (req, res) => {
    const parsed = ContactBodySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Please provide a valid name, email, category, and message (min 10 chars).',
        },
      });
      return;
    }

    const referenceId = `GS-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;

    if (mongoose.connection.readyState === 1) {
      await ContactModel.create(parsed.data);
    }

    logger.info('Contact submission received', {
      referenceId,
      category: parsed.data.category,
    });

    res.status(201).json({
      status: 'received',
      referenceId,
    });
  });

  return router;
}
