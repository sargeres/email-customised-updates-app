import { Response } from 'express';
import { validationResult } from 'express-validator';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.middleware';

const prisma = new PrismaClient();

export class InterestController {
  async getInterests(req: AuthRequest, res: Response) {
    try {
      const interests = await prisma.interest.findMany({
        where: { userId: req.userId! },
        orderBy: { createdAt: 'desc' },
      });

      res.json({ interests });
    } catch (error) {
      console.error('Get interests error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async createInterest(req: AuthRequest, res: Response) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { topic, subtopic, keywords } = req.body;

      const interest = await prisma.interest.create({
        data: {
          userId: req.userId!,
          topic,
          subtopic,
          keywords,
        },
      });

      res.status(201).json({
        message: 'Interest created successfully',
        interest,
      });
    } catch (error) {
      console.error('Create interest error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async updateInterest(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      // Check if interest belongs to user
      const existingInterest = await prisma.interest.findFirst({
        where: {
          id,
          userId: req.userId!,
        },
      });

      if (!existingInterest) {
        return res.status(404).json({ error: 'Interest not found' });
      }

      const interest = await prisma.interest.update({
        where: { id },
        data: req.body,
      });

      res.json({
        message: 'Interest updated successfully',
        interest,
      });
    } catch (error) {
      console.error('Update interest error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }

  async deleteInterest(req: AuthRequest, res: Response) {
    try {
      const { id } = req.params;

      // Check if interest belongs to user
      const existingInterest = await prisma.interest.findFirst({
        where: {
          id,
          userId: req.userId!,
        },
      });

      if (!existingInterest) {
        return res.status(404).json({ error: 'Interest not found' });
      }

      await prisma.interest.delete({
        where: { id },
      });

      res.json({ message: 'Interest deleted successfully' });
    } catch (error) {
      console.error('Delete interest error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
