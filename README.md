# School Management System

A production-ready Next.js application for managing students and teachers with role-based access control, email verification, and comprehensive authentication.

## Features

### Authentication & Security
- JWT-based authentication with HTTP-only cookies
- Email verification using OTP (One-Time Password)
- Role-based access control (TEACHER/STUDENT)
- Password hashing with bcrypt
- Secure middleware for route protection

### User Roles

#### Teachers
- Register and verify email accounts
- Create student accounts with auto-generated passwords
- View and manage all students
- Filter students by class
- Send invitation emails to students with login credentials

#### Students
- Login with credentials provided by teachers
- View and edit their own profile information
- Cannot access teacher-only features

### Email Integration
- OTP verification emails for account registration
- Student invitation emails with login credentials
- Powered by Resend for reliable email delivery

### Database
- PostgreSQL with Prisma ORM
- Comprehensive data models for users, student profiles, and OTP codes
- Database migrations and type safety

## Tech Stack

- **Framework**: Next.js 
- **Language**: TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT
- **Email**: Resend
- **UI**: Tailwind CSS
- **Validation**: Zod
- **Forms**: React Hook Form
- **Password Hashing**: bcrypt

## Getting Started

### Prerequisites

- Node.js 
- PostgreSQL database
- Resend API key

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd school-management
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/school_management?schema=public"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-here-make-it-long-and-random"
JWT_EXPIRES_IN="1h"

# Email Service (Resend)
RESEND_API_KEY="re_your_resend_api_key_here"
FROM_EMAIL="noreply@yourdomain.com"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# OTP Configuration
OTP_EXPIRY_MINUTES=10

# Student Auto-verification (true/false)
AUTO_VERIFY_STUDENTS="false"
```

### Database Setup

1. Generate Prisma client:
```bash
npm run db:generate
```

2. Push the schema to your database:
```bash
npm run db:push
```

Or run migrations (for production):
```bash
npm run db:migrate
```

### Development

Start the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Database Management

- **View data**: `npm run db:studio`
- **Generate client**: `npm run db:generate`
- **Push schema**: `npm run db:push`
- **Run migrations**: `npm run db:migrate`

## Project Structure

```
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Authentication pages
│   │   ├── login/
│   │   ├── register/
│   │   └── verify-otp/
│   ├── (dashboard)/              # Protected dashboard pages
│   │   ├── teacher/
│   │   │   └── students/         # Teacher student management
│   │   └── student/
│   │       └── profile/          # Student profile page
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── teacher/              # Teacher-only endpoints
│   │   └── student/              # Student-only endpoints
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/                   # Reusable UI components
│   ├── ui/                       # Basic UI components
│   └── layout/                   # Layout components
├── lib/                          # Utility libraries
│   ├── auth.ts                   # Authentication utilities
│   ├── email.ts                  # Email service
│   ├── prisma.ts                 # Database client
│   ├── validation.ts             # Zod schemas
│   └── api-auth.ts              # API authentication helpers
├── prisma/
│   └── schema.prisma             # Database schema
├── middleware.ts                 # Next.js middleware for route protection
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new teacher
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/verify-otp` - Verify email with OTP
- `POST /api/auth/resend-otp` - Resend OTP code

### Teacher Endpoints
- `POST /api/teacher/students` - Create a new student
- `GET /api/teacher/students` - Get all students (with filtering)

### Student Endpoints
- `GET /api/student/me` - Get student's own profile
- `PATCH /api/student/me` - Update student's own profile

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `DATABASE_URL` | PostgreSQL connection string | Yes |
| `JWT_SECRET` | Secret key for JWT signing | Yes |
| `JWT_EXPIRES_IN` | JWT expiration time | No (default: 1h) |
| `RESEND_API_KEY` | Resend API key for emails | Yes |
| `FROM_EMAIL` | Email address for sending emails | Yes |
| `NEXT_PUBLIC_APP_URL` | Application URL | Yes |
| `OTP_EXPIRY_MINUTES` | OTP expiration time in minutes | No (default: 10) |
| `AUTO_VERIFY_STUDENTS` | Auto-verify student emails | No (default: false) |

## Security Features

- **JWT Authentication**: Secure token-based authentication
- **HTTP-only Cookies**: Prevents XSS attacks
- **Password Hashing**: bcrypt with salt rounds
- **Input Validation**: Zod schema validation on all inputs
- **Role-based Access**: Middleware and API-level role checking
- **Email Verification**: OTP-based email verification
- **Rate Limiting**: OTP request rate limiting

