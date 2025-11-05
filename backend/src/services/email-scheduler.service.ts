import cron from 'node-cron';
import { PrismaClient } from '@prisma/client';
import { EmailService } from './email.service';
import { ContentService } from './content.service';

const prisma = new PrismaClient();
const emailService = new EmailService();
const contentService = new ContentService();

class EmailScheduler {
  private cronJob: cron.ScheduledTask | null = null;

  async sendWeeklyEmails() {
    console.log('📧 Starting weekly email job...');

    try {
      const users = await prisma.user.findMany({
        where: {
          isActive: true,
          emailVerified: true,
        },
        include: {
          interests: {
            where: { isActive: true },
          },
        },
      });

      console.log(`Found ${users.length} active users`);

      for (const user of users) {
        if (user.interests.length === 0) {
          console.log(`User ${user.email} has no active interests, skipping`);
          continue;
        }

        try {
          console.log(`Processing user ${user.email}...`);
          const content = await contentService.getContentForUser(user.id);
          await emailService.sendWeeklyUpdate(user.id, content);
        } catch (error) {
          console.error(`Error processing user ${user.email}:`, error);
        }
      }

      console.log('✅ Weekly email job completed');
    } catch (error) {
      console.error('❌ Weekly email job failed:', error);
    }
  }

  start() {
    // Schedule for every Monday at 9:00 AM
    // Format: second minute hour day-of-month month day-of-week
    this.cronJob = cron.schedule('0 9 * * 1', () => {
      this.sendWeeklyEmails();
    });

    console.log('📅 Email scheduler started (Every Monday at 9:00 AM)');

    // For testing: also run immediately if in development
    if (process.env.NODE_ENV === 'development') {
      console.log('🔧 Development mode: You can trigger emails manually via API');
    }
  }

  stop() {
    if (this.cronJob) {
      this.cronJob.stop();
      console.log('📅 Email scheduler stopped');
    }
  }

  // Manual trigger for testing
  async triggerManually() {
    console.log('🔧 Manually triggering weekly emails...');
    await this.sendWeeklyEmails();
  }
}

export const emailScheduler = new EmailScheduler();
