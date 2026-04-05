# Task Management System

A full-stack task management application built with Node.js, Next.js, TypeScript, and PostgreSQL.

## Tech Stack

### Backend
- Node.js + Express + TypeScript
- PostgreSQL with Prisma ORM
- JWT Authentication (Access + Refresh Tokens)
- bcrypt password hashing
- Zod validation

### Frontend
- Next.js 16 (App Router)
- TypeScript
- Tailwind CSS
- React Hot Toast notifications

## Project Structure

```
├── backend/
│   ├── prisma/              # Database schema
│   └── src/
│       ├── controllers/     # Route handlers
│       ├── middleware/       # Auth middleware
│       ├── routes/          # API routes
│       ├── utils/           # Prisma client, JWT helpers
│       └── app.ts           # Express entry point
├── frontend/
│   └── src/
│       ├── app/             # Next.js pages (login, register, dashboard)
│       ├── components/      # TaskCard, TaskModal
│       ├── lib/             # API client, Auth context
│       └── types/           # TypeScript interfaces
```

## API Endpoints

### Authentication
| Method | Endpoint         | Description                  |
|--------|------------------|------------------------------|
| POST   | /auth/register   | Register a new user          |
| POST   | /auth/login      | Login and receive JWT tokens |
| POST   | /auth/refresh    | Refresh access token         |
| POST   | /auth/logout     | Invalidate refresh token     |

### Tasks (Protected)
| Method | Endpoint          | Description                              |
|--------|-------------------|------------------------------------------|
| GET    | /tasks            | List tasks (pagination, filter, search)  |
| POST   | /tasks            | Create a new task                        |
| GET    | /tasks/:id        | Get a single task                        |
| PATCH  | /tasks/:id        | Update a task                            |
| DELETE | /tasks/:id        | Delete a task                            |
| POST   | /tasks/:id/toggle | Toggle task completion status             |

**Query Parameters for GET /tasks:**
- `page` — Page number (default: 1)
- `limit` — Items per page (default: 10)
- `status` — Filter by status: `PENDING`, `IN_PROGRESS`, `COMPLETED`
- `search` — Search by task title

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL

### Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/GauravSolo/system_mgmt.git
   cd system_mgmt
   ```

2. **Configure the backend**
   ```bash
   cd backend
   npm install
   ```
   Create a `.env` file:
   ```
   DATABASE_URL="postgresql://postgres:your_password@localhost:5432/task_manager?schema=public"
   ACCESS_TOKEN_SECRET="your-access-secret"
   REFRESH_TOKEN_SECRET="your-refresh-secret"
   ACCESS_TOKEN_EXPIRY="15m"
   REFRESH_TOKEN_EXPIRY="7d"
   PORT=4000
   ```

3. **Run database migration**
   ```bash
   npx prisma db push
   ```

4. **Start the backend**
   ```bash
   npm run dev
   ```

5. **Configure the frontend**
   ```bash
   cd ../frontend
   npm install
   ```

6. **Start the frontend**
   ```bash
   npm run dev
   ```

7. Open **http://localhost:3000** in your browser

## Features

- User registration and login with JWT-based authentication
- Automatic token refresh when access token expires
- Create, edit, delete, and toggle tasks
- Search tasks by title
- Filter tasks by status
- Paginated task list
- Responsive design (mobile + desktop)
- Toast notifications for all actions
