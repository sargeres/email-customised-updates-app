import { PrismaClient } from '@prisma/client';
import axios from 'axios';

const prisma = new PrismaClient();

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  source: { name: string };
  publishedAt: string;
  urlToImage?: string;
}

export class ContentService {
  async fetchContentFromNewsAPI(query: string): Promise<NewsArticle[]> {
    try {
      if (!process.env.NEWS_API_KEY) {
        console.warn('NEWS_API_KEY not configured');
        return [];
      }

      const response = await axios.get('https://newsapi.org/v2/everything', {
        params: {
          q: query,
          apiKey: process.env.NEWS_API_KEY,
          sortBy: 'publishedAt',
          language: 'en',
          pageSize: 10,
        },
      });

      return response.data.articles || [];
    } catch (error) {
      console.error('NewsAPI fetch error:', error);
      return [];
    }
  }

  async aggregateContent(interests: any[]): Promise<any[]> {
    const contentPromises = interests.map(async (interest) => {
      // Build search query from topic, subtopic, and keywords
      const searchTerms = [
        interest.topic,
        interest.subtopic,
        ...interest.keywords,
      ].filter(Boolean);

      const query = searchTerms.join(' ');

      // Fetch content from News API
      const articles = await this.fetchContentFromNewsAPI(query);

      // Store in database for future reference
      const savedArticles = await Promise.all(
        articles.map(async (article) => {
          try {
            return await prisma.content.upsert({
              where: { url: article.url },
              update: {},
              create: {
                title: article.title,
                description: article.description,
                url: article.url,
                source: article.source.name,
                topics: [interest.topic],
                keywords: interest.keywords,
                publishedAt: new Date(article.publishedAt),
                imageUrl: article.urlToImage,
              },
            });
          } catch (error) {
            console.error('Error saving article:', error);
            return null;
          }
        })
      );

      return {
        interest,
        articles: savedArticles.filter((a) => a !== null),
      };
    });

    return await Promise.all(contentPromises);
  }

  async getContentForUser(userId: string) {
    // Get user's active interests
    const interests = await prisma.interest.findMany({
      where: {
        userId,
        isActive: true,
      },
    });

    if (interests.length === 0) {
      return [];
    }

    // Aggregate content based on interests
    const content = await this.aggregateContent(interests);

    return content;
  }
}
