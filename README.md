# 🌏 ASEAN Travel Hub

A full-stack web application for managing ASEAN travel destinations with AI-powered review summarization.

**Stack:** React + Vite · Tailwind CSS · Supabase (PostgreSQL, Storage, Edge Functions) · OpenRouter AI · Vitest

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
```bash
cp .env.example .env.local
```
Open `.env.local` and fill in:
| Variable | Where to find it |
|---|---|
| `VITE_SUPABASE_URL` | Supabase Dashboard → Project Settings → API |
| `VITE_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API → **anon JWT key** (`eyJ...`). Do not use the `sb_publishable_` key — Edge Functions require the JWT. |
| `OPENROUTER_API_KEY` | https://openrouter.ai/keys (for Edge Function only) |

### 3. Set up the Supabase database
1. Go to your [Supabase project](https://app.supabase.com) → SQL Editor.
2. Paste and run the **entire** contents of `supabase/schema.sql` (tables, RLS, and storage bucket/policies).

### 4. Deploy the Edge Function
```bash
# Install Supabase CLI if not already: https://supabase.com/docs/guides/cli
supabase login
supabase link --project-ref YOUR_PROJECT_REF   # ref = part before .supabase.co in your Project URL

# Set secrets (OpenRouter key is server-side only)
supabase secrets set OPENROUTER_API_KEY=your_key_here
supabase secrets set OPENROUTER_MODEL=google/gemini-2.5-flash

# Deploy the function
supabase functions deploy summarize-review
```

### 5. Run the development server
```bash
npm run dev
```

---

## 📁 Project Structure

```
AseanTravelHub/
├── .env.example                         # Template — safe to commit
├── .env.local                           # Your secrets — NEVER commit
├── index.html
├── vite.config.js                       # Vite + Vitest config
├── tailwind.config.js
├── supabase/
│   ├── schema.sql                       # Database migration
│   └── functions/
│       └── summarize-review/
│           └── index.ts                 # AI Edge Function (Deno)
├── src/
│   ├── assets/index.css                 # Tailwind + global styles
│   ├── lib/supabaseClient.js            # Supabase client init
│   ├── utils/helpers.js                 # Pure formatting & validation utils
│   ├── hooks/
│   │   ├── useDestinations.js           # CRUD hook for destinations
│   │   └── useReviews.js                # Reviews + AI trigger hook
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── LoadingSpinner.jsx
│   │   ├── DestinationCard.jsx          # Card shown on landing page
│   │   ├── DestinationForm.jsx          # Reusable create/edit form
│   │   └── ReviewItem.jsx               # Review with "Generate with AI" button
│   ├── pages/
│   │   ├── HomePage.jsx                 # Destination grid
│   │   ├── DestinationDetailPage.jsx    # Hero + reviews list
│   │   └── AdminPage.jsx                # Full CRUD management UI
│   ├── App.jsx                          # Router
│   └── main.jsx                         # Entry point
└── tests/
    ├── setup.js
    ├── utils.test.js                    # Unit tests for helpers
    └── api.test.js                      # Mocked Edge Function tests
```

---

## 🧪 Testing

```bash
npm test              # Run in watch mode
npm run test:coverage # Coverage report
npm run test:ui       # Vitest browser UI
```

---

## ✨ Features

| Feature | Details |
|---|---|
| Destination CRUD | Create, read, update, delete destinations with image upload to Supabase Storage |
| AI Review Summarization | 1-sentence summary + Positive/Neutral/Negative sentiment via OpenRouter (`gemini-2.5-flash`) |
| Persistent Summaries | Summaries saved to DB; no re-generation on page refresh |
| Loading States | Spinner during AI inference; button disabled to prevent double-calls |
| Error Handling | Toast notifications for API failures; inline form validation |
| Responsive UI | 1–3 column grid with Tailwind breakpoints |

---

## 🗄️ Database Schema

```
destinations          reviews
─────────────         ──────────────────────
id (PK, UUID)  ←──1  id (PK, UUID)
name                  destination_id (FK)
description           comment
image_url             summary (AI output)
created_at            sentiment (AI output)
                      created_at
```

---

## 🔐 Security Notes

- `OPENROUTER_API_KEY` is **only** used inside the Supabase Edge Function (server-side). It is never exposed to the browser.
- For production use, add Supabase Auth and restrict RLS policies to authenticated admin users.
