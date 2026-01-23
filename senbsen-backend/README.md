# Senbsen Backend

Node.js backend API for Senbsen India website using Express.js, Prisma ORM, and MySQL.

## Features

- ✅ Form submissions (leads, quotes, contacts) with validation
- ✅ Admin panel with CRUD operations
- ✅ Email notifications via Resend
- ✅ WhatsApp auto-replies
- ✅ Data export functionality
- ✅ Rate limiting and security middleware

## Setup

### Prerequisites

- Node.js 18+
- MySQL 8.0+
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Copy `env.example` to `.env` and update the values:

```bash
cp env.example .env
```

Key environment variables:
- `DATABASE_URL`: MySQL connection string
- `RESEND_API_KEY`: For email notifications
- `ADMIN_EMAIL`: Admin email for notifications
- `WHATSAPP_API_TOKEN`: WhatsApp Business API token
- `ADMIN_SECRET`: Secret for admin API access

3. Set up the database:

Create a MySQL database:
```sql
CREATE DATABASE senbsen_db;
```

Run Prisma migrations:
```bash
npx prisma migrate dev --name init
```

Generate Prisma client:
```bash
npx prisma generate
```

### Running the Application

Development mode:
```bash
npm run dev
```

Production build:
```bash
npm run build
npm start
```

### Setting up Admin User

After setting up the database, create your first admin user:

```bash
# Using default credentials (admin@senbsen.com / admin123)
npm run create-admin

# Or specify custom credentials
npm run create-admin your-email@example.com your-password "Your Name"
```

### Admin Login

- Visit the admin login page in your frontend
- Use the credentials you created above
- Default: `admin@senbsen.com` / `admin123`

### API Endpoints

#### Public Endpoints
- `POST /api/submit-lead` - Submit lead form
- `POST /api/submit-quote` - Submit quote request
- `POST /api/submit-contact` - Submit contact form

#### Admin Endpoints (require authentication)
- `GET /api/admin/leads` - Get leads with filtering
- `PUT /api/admin/leads/:id` - Update lead
- `DELETE /api/admin/leads/:id` - Delete lead
- `GET /api/admin/quotes` - Get quote requests
- `PUT /api/admin/quotes/:id` - Update quote request
- `GET /api/admin/contacts` - Get contact enquiries
- `PUT /api/admin/contacts/:id` - Update contact enquiry
- `GET /api/admin/export-data` - Export all data

## Authentication

Admin endpoints use a simple secret-based authentication via `x-admin-secret` header for development. In production, implement proper JWT authentication.

## Database Schema

The application uses the following main tables:
- `leads` - Lead form submissions
- `quote_requests` - Quote request forms
- `contact_enquiries` - Contact form submissions
- `products` - Product catalog
- `categories` - Product categories
- `faqs` - Frequently asked questions
- `admin_settings` - Admin configuration
- `promotional_content` - Promotional content

## Development

### Prisma Studio
```bash
npx prisma studio
```

### Database Reset
```bash
npx prisma migrate reset
```