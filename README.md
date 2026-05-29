# Invoker — AI-Powered Invoice, Reports & Certificates Maker

A complete Progressive Web App (PWA) for creating professional invoices, medical certificates, and business reports with real-time sync, offline support, and multi-payment gateway integration.

## Features

### Core PWA
- Offline-first with IndexedDB (Dexie.js)
- Service Worker with background sync
- Installable on iOS, Android, and Desktop
- Push notifications
- Dark/Light theme with smooth transitions

### Documents
- **Invoices**: 3 templates (Modern, Classic, Minimal), auto-numbering, tax/discount, QR codes
- **Certificates**: Medical, Experience, Completion types with ornate borders and digital signatures
- **Reports**: Executive, Detailed, Compact templates with auto-generated metrics
- **PDF Generation**: Client-side (jsPDF) + Server-side (Puppeteer) with S3 storage

### Payments
- bKash (Bangladesh)
- Nagad (Bangladesh)
- Stripe/Card (International)
- Cash (Offline with change calculation)

### Backend
- NestJS + TypeScript + PostgreSQL + Prisma
- JWT auth with refresh tokens
- Role-based access control (RBAC)
- WebSocket real-time sync
- AWS S3 document storage
- AWS SES email delivery
- Swagger API documentation

## Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 16+
- Docker (optional)

### 1. Clone & Install
```bash
git clone https://github.com/your-org/invoker.git
cd invoker

# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### 2. Environment Setup
```bash
# Backend
cp backend/.env.example backend/.env
# Edit backend/.env with your credentials

# Frontend
cp frontend/.env.example frontend/.env
# Set VITE_API_URL to your backend URL
```

### 3. Database
```bash
cd backend
npx prisma migrate dev
npx prisma db seed
```

### 4. Run Development
```bash
# Terminal 1 - Backend
cd backend
npm run start:dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5. Docker (Production)
```bash
docker-compose up -d
```

## Project Structure

```
invoker/
├── frontend/           # React + Vite + Tailwind + PWA
│   ├── src/
│   │   ├── components/   # UI components (Button, Card, Dialog, etc.)
│   │   ├── pages/        # Dashboard, Invoices, Certificates, Reports, Settings
│   │   ├── lib/          # DB (Dexie), PDF engine, Utils
│   │   ├── store/        # Zustand state management
│   │   └── hooks/        # useTheme, useOnline, useToast
│   └── public/           # Icons, manifest, service worker
├── backend/            # NestJS + Prisma + PostgreSQL
│   ├── src/
│   │   ├── auth/         # JWT auth, guards, strategies
│   │   ├── invoices/     # Invoice CRUD + PDF
│   │   ├── certificates/ # Certificate CRUD + PDF
│   │   ├── reports/      # Report CRUD + PDF
│   │   ├── payments/     # bKash, Nagad, Stripe, Cash
│   │   ├── documents/    # Puppeteer PDF generation
│   │   ├── storage/      # AWS S3 integration
│   │   ├── email/        # AWS SES integration
│   │   ├── websocket/    # Socket.IO real-time sync
│   │   └── sync/         # Conflict resolution
│   └── prisma/           # Database schema
└── database/           # Migrations & seeds
```

## API Documentation

Once running, visit: `http://localhost:3000/api/docs`

### Authentication
```
POST /api/v1/auth/register    # Create company + admin
POST /api/v1/auth/login       # Get access + refresh tokens
POST /api/v1/auth/refresh     # Refresh access token
POST /api/v1/auth/logout      # Invalidate tokens
GET  /api/v1/auth/me          # Current user profile
```

### Invoices
```
GET    /api/v1/invoices           # List (with filters)
GET    /api/v1/invoices/stats     # Revenue statistics
GET    /api/v1/invoices/:id      # Get single
POST   /api/v1/invoices          # Create
PUT    /api/v1/invoices/:id      # Update
DELETE /api/v1/invoices/:id      # Delete
POST   /api/v1/invoices/:id/payments  # Record payment
```

### Certificates
```
GET    /api/v1/certificates
GET    /api/v1/certificates/:id
POST   /api/v1/certificates
PUT    /api/v1/certificates/:id
DELETE /api/v1/certificates/:id
```

### Reports
```
GET    /api/v1/reports
GET    /api/v1/reports/:id
POST   /api/v1/reports
PUT    /api/v1/reports/:id
DELETE /api/v1/reports/:id
POST   /api/v1/reports/generate/financial  # Auto-generate
```

### Payments
```
POST /api/v1/payments/cash       # Record offline cash payment
GET  /api/v1/payments/stats      # Payment statistics
```

### Sync
```
GET  /api/v1/sync/changes?since=2024-01-01T00:00:00Z&types=all
POST /api/v1/sync/resolve
```

### WebSocket
```
ws://localhost:3000/sync
Events: connect, sync, heartbeat, request_sync, entity_updated
```

## Technology Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, Tailwind CSS, Zustand, Dexie.js, jsPDF, Socket.IO-client |
| Backend | NestJS 10, TypeScript, Prisma, PostgreSQL, Puppeteer, Redis |
| Cloud | AWS S3, AWS SES, CloudFront (CDN) |
| Payments | Cash (offline) |
| DevOps | Docker, Docker Compose, Nginx, PM2 |

## License

MIT License — see LICENSE file for details.

## Support

For issues and feature requests, please open a GitHub issue or contact support@invoker.app.
