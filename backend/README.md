# Flutify Backend

Backend API for Flutify — an Indian Classical Music Practice Platform.

Built with **Node.js + Express + TypeScript + Prisma + Supabase**.

---

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/           # Environment validation, Supabase clients
│   ├── controllers/      # Request handlers (thin — delegates to services)
│   ├── database/         # Prisma client singleton
│   ├── middleware/       # Auth, error handling, validation, 404
│   ├── routes/           # API route definitions (versioned under /api/v1)
│   │   └── v1/
│   ├── services/         # Business logic layer
│   ├── types/            # Shared TypeScript types & Express augmentation
│   ├── utils/            # Reusable utilities (AppError, response helpers)
│   ├── validators/       # Zod request validation schemas
│   └── server.ts         # Express bootstrap + graceful shutdown
├── prisma/
│   └── schema.prisma     # Database schema (4 models)
├── .env.example          # Environment variable template
├── package.json
├── tsconfig.json
└── README.md             # You are here
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** >= 9
- A **Supabase** project ([supabase.com](https://supabase.com))

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

| Variable | Where to Find |
|---|---|
| `DATABASE_URL` | Supabase → Settings → Database → Connection string (Transaction/Pooler) |
| `DIRECT_URL` | Supabase → Settings → Database → Connection string (Session/Direct) |
| `SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Supabase → Settings → API → `anon` `public` key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → `service_role` key |

### 3. Generate Prisma Client & Push Schema

```bash
npx prisma generate
npx prisma db push
```

### 4. Start Development Server

```bash
npm run dev
```

Server starts at `http://localhost:4000`.

---

## 📡 API Endpoints

All endpoints are under `/api/v1/`.

### Public

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/health` | Health check + DB ping |
| `GET` | `/api/v1/practice/exercises` | List exercises (paginated) |
| `GET` | `/api/v1/practice/exercises/:id` | Get exercise detail |

### Protected (Bearer Token Required)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/auth/me` | Get/create authenticated user profile |
| `GET` | `/api/v1/auth/profile` | Get stored user profile |
| `GET` | `/api/v1/users/profile` | Get user profile |
| `PATCH` | `/api/v1/users/profile` | Update user profile |
| `POST` | `/api/v1/practice/sessions` | Start a practice session |
| `GET` | `/api/v1/practice/sessions/:id` | Get session detail |
| `GET` | `/api/v1/progress/stats` | Get practice statistics |
| `GET` | `/api/v1/progress/history` | Get practice history |

### Response Format

All endpoints return consistent JSON:

```json
// Success
{
  "success": true,
  "data": { ... },
  "message": "Optional message"
}

// Error
{
  "success": false,
  "error": {
    "message": "What went wrong",
    "code": "ERROR_CODE",
    "statusCode": 400
  }
}

// Paginated
{
  "success": true,
  "data": [ ... ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5
  }
}
```

---

## 🗄️ Database Models

| Model | Description |
|-------|-------------|
| **User** | User profile (maps to Supabase Auth UID) |
| **Exercise** | Musical exercises (basic notes, sargams, alankars) |
| **PracticeSession** | Records of practice sessions |
| **PracticeResult** | Scores and results from completed sessions |

View the full schema: `prisma/schema.prisma`

Open Prisma Studio: `npm run prisma:studio`

---

## 🛠️ Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server with hot-reload (nodemon) |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Run production build |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Auto-fix ESLint issues |
| `npm run format` | Format code with Prettier |
| `npm run prisma:generate` | Generate Prisma client |
| `npm run prisma:push` | Push schema to database |
| `npm run prisma:studio` | Open Prisma Studio GUI |
| `npm run prisma:migrate` | Create and run migrations |

---

## 🏗️ Architecture

```
Request → Middleware Stack → Router → Controller → Service → Prisma → PostgreSQL
                                          ↓
                                    Validator (Zod)
```

- **Controllers** are thin — they parse the request and delegate to services
- **Services** contain all business logic and database queries
- **Validators** use Zod schemas for type-safe request validation
- **Middleware** handles auth, error catching, and request logging
- **Config** validates environment variables at startup with Zod

---

## 🔒 Security

- **Helmet** — Sets security HTTP headers
- **CORS** — Configured for frontend origin (localhost:5173 in dev)
- **Supabase Auth** — JWT verification via middleware
- **Zod** — Request validation prevents malformed data
- **Error handling** — Stack traces hidden in production
