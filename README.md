# PitchCraft AI

> *"From One Idea to a Powerful Business Plan."*

A full-stack **AI-Powered Startup Idea to Business Plan & 12-Slide Pitch Deck Generator SaaS Platform** built with React (Vite), Tailwind CSS, Recharts, Node.js + Express (ES Modules), Supabase PostgreSQL + Auth (RLS), Zod, and Google Gemini (`@google/genai`).

---

## Architecture Overview

```text
PitchcraftAI/
├── .gitignore
├── README.md
├── supabase/
│   └── migrations/untitled query.sql   # Tables, triggers & strict RLS policies
├── server/                                 # Express API (ES Modules)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── index.js
│       ├── config/        (supabase.js, gemini.js)
│       ├── middleware/    (authMiddleware.js, rateLimiter.js, errorHandler.js)
│       ├── routes/        (healthRoutes.js, planRoutes.js, dashboardRoutes.js, profileRoutes.js)
│       ├── services/      (geminiService.js, promptBuilder.js, demoDataService.js)
│       └── validators/    (planSchemas.js)
└── client/                                 # React + Vite + Tailwind frontend
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx
        ├── index.css                       # Dark navy/purple theme + PDF print stylesheets
        ├── constants/domains.js            # 16 domains, currencies, formatters, Zod schema
        ├── context/AuthContext.jsx
        ├── services/      (supabaseClient.js, apiClient.js)
        ├── pages/         (Landing, Login, Signup, Dashboard, NewPlan, PlansLibrary, PlanDetail, PitchDeck, Settings, NotFound)
        └── components/    (layout/, plans/, common/)
```

---

## Quick Setup Guide

### 1. Prerequisites
- **Node.js** `>= 18.x` (LTS recommended) and `npm`
- A **Supabase** project (free tier works)
- A **Google Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### 2. Configure Supabase Database & Auth
1. Create a new Supabase project.
2. Open **SQL Editor** in Supabase and execute [`supabase/migrations/untitled query.sql`](supabase/migrations/untitled%20query.sql).
   - Creates `profiles`, `startup_plans`, `pitch_decks`, and `generation_logs`.
   - Sets up `updated_at` triggers and `on_auth_user_created` auto-profile trigger.
   - Enables strict **Row Level Security (RLS)** on all 4 tables (`auth.uid() = user_id`).
3. Ensure **Email/Password** provider is enabled under **Authentication → Providers**.

### 3. Configure Environment Variables

Copy both example files and fill in your credentials:

```bash
# Backend
cp server/.env.example server/.env

# Frontend
cp client/.env.example client/.env
```

**`server/.env` variables:**
| Variable | Purpose |
| --- | --- |
| `PORT` | Express API port (default `5000`) |
| `CLIENT_URL` | Allowed CORS origin (default `http://localhost:5173`) |
| `GEMINI_API_KEY` | Server-only Google Gemini API key |
| `GEMINI_MODEL` | Default `gemini-2.5-flash` |
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only service role key (NEVER put in `client/`) |
| `ENABLE_DEMO_MODE` | Set `true` ONLY for clearly labeled sample fallback when `GEMINI_API_KEY` is unset |

**`client/.env` variables:**
| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Backend API URL (`http://localhost:5000/api`) |
| `VITE_SUPABASE_URL` | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Public anon key (safe for browser with RLS enabled) |

### 4. Install Dependencies & Run Locally

```bash
# Terminal 1 — Backend API
cd server
npm install
npm run dev

# Terminal 2 — Frontend Client
cd client
npm install
npm run dev
```

Visit `http://localhost:5173`.

---

## API Routes

All routes except `/api/health` require a valid Supabase Bearer JWT (`Authorization: Bearer <token>`).

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health status & mode (`production` \| `demo`) |
| `GET` | `/api/dashboard/summary` | KPI counts, feasibility breakdown, industry distribution, 5 recent plans |
| `GET` | `/api/plans` | List user's plans (`?search=&industry=&sort=`) |
| `POST` | `/api/plans/generate` | Validate with Zod → Gemini JSON (1 retry) → persist plan + deck + log |
| `GET` | `/api/plans/:id` | Get single plan + 12-slide pitch deck |
| `PATCH` | `/api/plans/:id` | Update mutable plan metadata |
| `DELETE` | `/api/plans/:id` | Delete plan (cascades to pitch deck) |
| `PATCH` | `/api/plans/:id/pitch-deck` | Save inline-edited `deck_title` and 12 slides |
| `POST` | `/api/plans/:id/pitch-deck/regenerate` | Regenerate all 12 pitch deck slides |
| `GET` / `PATCH` | `/api/profile` | Read or update user preferences |

---

## Security & Integrity Highlights

- `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` live exclusively on the Express backend.
- `helmet`, strict `cors({ origin: CLIENT_URL })`, and `express-rate-limit` (10 req / 15 min on AI generation endpoints).
- Strict **Zod** validation on both frontend forms and backend API + Gemini JSON outputs.
- Zero `dangerouslySetInnerHTML`.
- Competitors must be tagged `known_example` or `hypothetical_archetype` — fabricated pricing/stats are forbidden via system instruction.
- Financial & market projections display explicit illustrative disclaimers and default to `INR`.
