# 📧 Interest-Based Email Updates Platform

A highly customizable platform where users can select their interests (e.g., "AI updates in relation to 3D rendering") and receive weekly email updates with relevant content and source links.

## ✨ Features

- **User Authentication**: Secure registration and login system
- **Customizable Interests**: Add multiple interests with topics, subtopics, and keywords
- **Content Aggregation**: Automatically fetches relevant content from News API based on interests
- **Weekly Email Updates**: Scheduled emails sent every Monday at 9:00 AM
- **Content Preview**: Dashboard to preview content before emails are sent
- **Beautiful Email Templates**: HTML emails with source links and formatted content
- **Interest Management**: Enable/disable, edit, or delete interests at any time

## 🏗️ Architecture

### Backend (Node.js + Express + TypeScript)
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **Database**: PostgreSQL with Prisma ORM
- **Email Service**: Nodemailer for sending emails
- **Content Aggregation**: News API integration
- **Scheduling**: Node-cron for weekly email automation

### Frontend (React + TypeScript + Vite)
- **UI Framework**: React with React Router for navigation
- **State Management**: Context API for authentication
- **Styling**: Custom CSS with modern design
- **Notifications**: React Toastify for user feedback

## 📋 Prerequisites

Before you begin, ensure you have:

- Node.js (v18 or higher)
- PostgreSQL database
- News API key (get free at https://newsapi.org/)
- Email account for sending emails (Gmail recommended)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd email-customised-updates-app
```

### 2. Install Dependencies

```bash
npm install
```

This will install dependencies for both backend and frontend using workspaces.

### 3. Database Setup

Create a PostgreSQL database:

```bash
createdb email_updates_db
```

### 4. Configure Backend Environment

Create a `.env` file in the `backend` directory:

```bash
cd backend
cp .env.example .env
```

Edit the `.env` file with your configuration:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/email_updates_db?schema=public"

# Server
PORT=5000
NODE_ENV=development

# JWT Secret (generate a secure random string)
JWT_SECRET=your-super-secret-jwt-key-change-this

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password

# News API
NEWS_API_KEY=your-news-api-key-from-newsapi.org

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

#### Setting up Gmail for Emails:

1. Enable 2-factor authentication on your Google account
2. Generate an App Password: https://myaccount.google.com/apppasswords
3. Use the generated password in `EMAIL_PASSWORD`

### 5. Run Database Migrations

```bash
cd backend
npm run prisma:generate
npm run prisma:migrate
```

This will create all necessary database tables.

### 6. Start the Application

From the root directory:

```bash
# Start both backend and frontend in development mode
npm run dev
```

Or start them separately:

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📖 Usage Guide

### 1. Create an Account

1. Navigate to http://localhost:3000
2. Click "Register here"
3. Fill in your details and create an account

### 2. Add Your Interests

1. Navigate to "My Interests" in the navigation bar
2. Click "+ Add New Interest"
3. Fill in:
   - **Main Topic**: e.g., "AI", "3D Rendering", "Machine Learning"
   - **Subtopic** (optional): e.g., "Neural Networks", "Ray Tracing"
   - **Keywords**: Add relevant keywords that will be used to search for content
4. Click "Add Interest"

**Example Interest Configuration:**
- Topic: AI
- Subtopic: 3D Rendering
- Keywords: ["neural rendering", "NeRF", "gaussian splatting", "3D reconstruction"]

### 3. Preview Your Content

1. Go to the "Dashboard"
2. View a preview of content that matches your interests
3. The system fetches the latest articles based on your keywords

### 4. Manage Your Interests

From the "My Interests" page, you can:
- **Enable/Disable**: Toggle interests on/off without deleting them
- **Edit**: Update topics, subtopics, or keywords
- **Delete**: Permanently remove interests

### 5. Receive Weekly Emails

Emails are automatically sent every Monday at 9:00 AM to all users with:
- Active interests
- Verified email addresses (currently auto-verified on registration)

Each email includes:
- Personalized greeting
- Grouped content by interest
- Article titles, descriptions, and source links
- Direct links to read full articles

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Interests (Authenticated)
- `GET /api/interests` - Get user's interests
- `POST /api/interests` - Create new interest
- `PUT /api/interests/:id` - Update interest
- `DELETE /api/interests/:id` - Delete interest

### Content (Authenticated)
- `GET /api/content/preview` - Get content preview for user

### Health Check
- `GET /health` - Server health check

## 🗄️ Database Schema

### Users
- id, email, password, firstName, lastName
- isActive, emailVerified
- createdAt, updatedAt

### Interests
- id, userId, topic, subtopic
- keywords (array), isActive
- createdAt, updatedAt

### Content
- id, title, description, url, source
- topics (array), keywords (array)
- publishedAt, fetchedAt, imageUrl

### EmailLog
- id, userId, subject, content
- status (PENDING/SENT/FAILED)
- sentAt, error, createdAt

## 🎨 Customization

### Changing Email Schedule

Edit `backend/src/services/email-scheduler.service.ts`:

```typescript
// Current: Every Monday at 9:00 AM
this.cronJob = cron.schedule('0 9 * * 1', () => {
  this.sendWeeklyEmails();
});

// Examples:
// Every day at 8:00 AM: '0 8 * * *'
// Every Friday at 5:00 PM: '0 17 * * 5'
// Twice a week (Mon & Thu at 9:00 AM): '0 9 * * 1,4'
```

### Customizing Email Template

Edit `backend/src/services/email.service.ts` in the `generateEmailHTML` method to customize the email design.

### Adding More Content Sources

Extend `backend/src/services/content.service.ts` to add more content sources beyond News API:
- Reddit API
- Twitter API
- RSS feeds
- Custom web scraping

## 📦 Building for Production

### Build Backend

```bash
cd backend
npm run build
```

The compiled JavaScript will be in `backend/dist/`

### Build Frontend

```bash
cd frontend
npm run build
```

The optimized static files will be in `frontend/dist/`

### Deploy

1. Set environment variables on your hosting platform
2. Set `NODE_ENV=production`
3. Run database migrations: `npm run prisma:migrate`
4. Start backend: `npm run start:backend`
5. Serve frontend static files using Nginx or similar

## 🧪 Testing Email Functionality

To manually trigger email sending for testing:

```bash
# In backend directory
npm run dev

# Then make a POST request to trigger emails
curl -X POST http://localhost:5000/api/admin/trigger-emails
```

Note: You'll need to add this endpoint in the backend for testing purposes.

## 🛠️ Technologies Used

### Backend
- **Node.js** - Runtime environment
- **Express** - Web framework
- **TypeScript** - Type safety
- **Prisma** - Database ORM
- **PostgreSQL** - Database
- **JWT** - Authentication
- **Bcrypt** - Password hashing
- **Nodemailer** - Email sending
- **Node-cron** - Job scheduling
- **Axios** - HTTP client

### Frontend
- **React** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool
- **React Router** - Routing
- **Axios** - HTTP client
- **React Toastify** - Notifications

## 📝 Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:pass@localhost:5432/db` |
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` or `production` |
| `JWT_SECRET` | Secret for JWT signing | Random secure string |
| `EMAIL_HOST` | SMTP server host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP server port | `587` |
| `EMAIL_SECURE` | Use TLS | `false` |
| `EMAIL_USER` | Email account username | `your-email@gmail.com` |
| `EMAIL_PASSWORD` | Email account password/app password | App-specific password |
| `NEWS_API_KEY` | News API key | Get from newsapi.org |
| `FRONTEND_URL` | Frontend URL for email links | `http://localhost:3000` |

## 🔐 Security Notes

- Never commit `.env` files to version control
- Use strong JWT secrets in production
- Enable HTTPS in production
- Use app-specific passwords for email accounts
- Implement rate limiting for API endpoints
- Add CSRF protection for production
- Regularly update dependencies

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 🐛 Troubleshooting

### Email not sending
- Check EMAIL_* environment variables
- Verify app-specific password for Gmail
- Check email account security settings
- Look at backend logs for errors

### Database connection issues
- Verify DATABASE_URL is correct
- Ensure PostgreSQL is running
- Check database user permissions
- Run migrations: `npm run prisma:migrate`

### Frontend not loading
- Check if backend is running on port 5000
- Clear browser cache
- Check browser console for errors
- Verify proxy configuration in vite.config.ts

## 📞 Support

For issues, questions, or contributions, please open an issue on the repository.

---

Built with ❤️ using React, Node.js, and TypeScript
