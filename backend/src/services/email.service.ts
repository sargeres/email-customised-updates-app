import nodemailer from 'nodemailer';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || '587'),
      secure: process.env.EMAIL_SECURE === 'true',
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
      },
    });
  }

  generateEmailHTML(userName: string, contentGroups: any[]): string {
    const contentHTML = contentGroups
      .map(
        (group) => `
        <div style="margin-bottom: 30px;">
          <h2 style="color: #2563eb; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">
            ${group.interest.topic}${group.interest.subtopic ? ` - ${group.interest.subtopic}` : ''}
          </h2>
          ${group.articles
            .map(
              (article: any) => `
            <div style="margin: 20px 0; padding: 15px; background-color: #f9fafb; border-left: 4px solid #2563eb;">
              <h3 style="margin-top: 0;">
                <a href="${article.url}" style="color: #1f2937; text-decoration: none;">
                  ${article.title}
                </a>
              </h3>
              <p style="color: #6b7280; font-size: 14px;">
                ${article.description || 'No description available'}
              </p>
              <div style="margin-top: 10px;">
                <span style="color: #9ca3af; font-size: 12px;">
                  Source: ${article.source} |
                  Published: ${new Date(article.publishedAt).toLocaleDateString()}
                </span>
              </div>
              <a href="${article.url}"
                 style="display: inline-block; margin-top: 10px; padding: 8px 16px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 4px; font-size: 14px;">
                Read More
              </a>
            </div>
          `
            )
            .join('')}
        </div>
      `
      )
      .join('');

    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Your Weekly Updates</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px;">
        <div style="background-color: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="margin: 0;">📧 Your Weekly Interest Updates</h1>
        </div>

        <div style="background-color: white; padding: 30px; border: 1px solid #e5e7eb; border-top: none; border-radius: 0 0 8px 8px;">
          <p style="font-size: 16px;">Hi ${userName || 'there'}!</p>
          <p>Here are the latest updates based on your interests:</p>

          ${contentHTML}

          <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">

          <p style="color: #6b7280; font-size: 14px; text-align: center;">
            Want to update your interests?
            <a href="${process.env.FRONTEND_URL}/interests" style="color: #2563eb;">Manage your interests</a>
          </p>

          <p style="color: #9ca3af; font-size: 12px; text-align: center;">
            You're receiving this email because you subscribed to customized updates.
            <br>
            <a href="${process.env.FRONTEND_URL}/unsubscribe" style="color: #9ca3af;">Unsubscribe</a>
          </p>
        </div>
      </body>
      </html>
    `;
  }

  async sendWeeklyUpdate(userId: string, content: any[]) {
    try {
      const user = await prisma.user.findUnique({
        where: { id: userId },
      });

      if (!user || !user.isActive) {
        return;
      }

      const hasContent = content.some((group) => group.articles.length > 0);

      if (!hasContent) {
        console.log(`No content to send for user ${user.email}`);
        return;
      }

      const userName = user.firstName || user.email.split('@')[0];
      const html = this.generateEmailHTML(userName, content);

      const emailLog = await prisma.emailLog.create({
        data: {
          userId,
          subject: '📧 Your Weekly Interest Updates',
          content: html,
          status: 'PENDING',
        },
      });

      await this.transporter.sendMail({
        from: `"Interest Updates" <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: '📧 Your Weekly Interest Updates',
        html,
      });

      await prisma.emailLog.update({
        where: { id: emailLog.id },
        data: {
          status: 'SENT',
          sentAt: new Date(),
        },
      });

      console.log(`✅ Email sent successfully to ${user.email}`);
    } catch (error) {
      console.error('Email send error:', error);

      const existingLog = await prisma.emailLog.findFirst({
        where: {
          userId,
          status: 'PENDING',
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      if (existingLog) {
        await prisma.emailLog.update({
          where: { id: existingLog.id },
          data: {
            status: 'FAILED',
            error: error instanceof Error ? error.message : 'Unknown error',
          },
        });
      }
    }
  }
}
