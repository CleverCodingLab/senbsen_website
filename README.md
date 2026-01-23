# Senbsen India - Industrial Woodworking Machines

A modern, responsive web application for Senbsen India, showcasing industrial woodworking machinery with lead generation and admin management capabilities.

## 🚀 Features

- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Lead Management**: Contact forms with Google Sheets integration
- **Admin Dashboard**: Secure admin panel for managing leads and content
- **Modern UI**: Built with React, TypeScript, and Tailwind CSS
- **Performance Optimized**: Fast loading with code splitting and lazy loading
- **SEO Friendly**: Proper meta tags and semantic HTML
- **Security**: Rate limiting, CORS, Helmet security headers

## 🛠️ Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Radix UI** for accessible components
- **Framer Motion** for animations
- **React Router** for navigation
- **React Query** for data fetching

### Backend
- **Node.js** with Express
- **TypeScript** for type safety
- **Prisma** with MySQL
- **JWT** for authentication
- **Google APIs** for Sheets integration
- **Rate limiting** and security middleware

## 📋 Prerequisites

- Node.js 18+
- MySQL 8.0+
- Google Cloud Service Account (for Sheets integration)
- PM2 (for production deployment)

## 🚀 Quick Start

### Development

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd senbsen-website
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd senbsen-frontend && npm install
   cd ../senbsen-backend && npm install
   ```

3. **Setup environment variables**
   ```bash
   # Copy and configure environment files
   cp env.production.example .env
   cp senbsen-backend/.env.example senbsen-backend/.env
   ```

4. **Setup database**
   ```bash
   cd senbsen-backend
   npx prisma generate
   npx prisma migrate dev
   ```

5. **Start development servers**
   ```bash
   # Backend (from senbsen-backend directory)
   npm run dev

   # Frontend (from senbsen-frontend directory)
   npm run dev
   ```

## 🏗️ Production Deployment

### Option 1: Docker Deployment

1. **Build and run with Docker Compose**
   ```bash
   docker-compose up -d --build
   ```

2. **Check logs**
   ```bash
   docker-compose logs -f app
   ```

### Option 2: Manual PM2 Deployment

1. **Build the application**
   ```bash
   # Build frontend
   cd senbsen-frontend
   npm run build

   # Build backend
   cd ../senbsen-backend
   npm run build
   ```

2. **Configure environment variables**
   ```bash
   cp env.production.example .env.production
   # Edit .env.production with your actual values
   ```

3. **Run database migrations**
   ```bash
   cd senbsen-backend
   npm run prisma:migrate:prod
   ```

4. **Start with PM2**
   ```bash
   npm run pm2:start
   ```

5. **Check application status**
   ```bash
   pm2 status
   pm2 logs
   ```

## 🔧 Configuration

### Required Environment Variables

```bash
# Database
DATABASE_URL=mysql://username:password@host:port/database

# Authentication
JWT_SECRET=your-super-secure-jwt-secret
ADMIN_SECRET=your-admin-secret-key

# CORS
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### Optional Environment Variables

```bash
# Email notifications
RESEND_API_KEY=your-resend-api-key
ADMIN_EMAIL=admin@yourdomain.com

# WhatsApp integration
WHATSAPP_API_TOKEN=your-whatsapp-token
WHATSAPP_PHONE_NUMBER_ID=your-phone-number-id

# Google Sheets
GOOGLE_SHEET_ID=your-sheet-id
GOOGLE_CLIENT_EMAIL=service-account@project.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"
```

## 🔒 Security Features

- **Rate Limiting**: 100 requests per 15 minutes per IP
- **CORS**: Configurable allowed origins
- **Helmet**: Security headers
- **Input Validation**: Comprehensive validation with express-validator
- **SQL Injection Protection**: Prisma ORM
- **XSS Protection**: React's built-in XSS protection

## 📱 Mobile Optimization

- **Responsive Design**: Works on all screen sizes
- **Touch-Friendly**: 44px minimum touch targets
- **Performance**: Optimized for mobile networks
- **PWA Ready**: Service worker ready structure

## 🧪 Testing

```bash
# Run frontend tests
cd senbsen-frontend
npm test

# Run linting
npm run lint
```

## 📊 Monitoring

- **Health Check**: `/api/health` endpoint
- **PM2 Monitoring**: Built-in process monitoring
- **Error Logging**: Comprehensive error logging
- **Performance**: Lighthouse optimized

## 🚨 Troubleshooting

### Common Issues

1. **Google Sheets Permission Error**
   - Ensure service account has "Editor" access to the Google Sheet
   - Check GOOGLE_SHEET_ID is correct

2. **Database Connection Issues**
   - Verify DATABASE_URL format
   - Check MySQL server is running
   - Run `npx prisma migrate deploy`

3. **Build Failures**
   - Clear node_modules: `rm -rf node_modules && npm install`
   - Check Node.js version: `node --version`

4. **PM2 Issues**
   - Restart PM2: `pm2 restart all`
   - Check logs: `pm2 logs senbsen-backend`

## 📝 API Documentation

### Public Endpoints

- `POST /api/submit-lead` - Submit lead form
- `POST /api/submit-quote` - Submit quote request
- `POST /api/submit-contact` - Submit contact form
- `GET /api/health` - Health check

### Admin Endpoints (Protected)

- `POST /api/auth/login` - Admin login
- `GET /api/admin/leads` - Get all leads
- `GET /api/admin/quotes` - Get all quotes
- `GET /api/admin/contacts` - Get all contacts

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## 📄 License

This project is proprietary software for Senbsen India.

## 📞 Support

For support, contact the development team or create an issue in the repository.