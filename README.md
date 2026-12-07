# RUNNER'S CLUB

**RUN MORE. WIN MORE.**

A mobile-first React + Vite + TypeScript running competition platform backed by Supabase Auth and PostgreSQL with Row Level Security (RLS).

## Features

- Weekly and monthly running competitions with rules, milestones, and active date windows
- Supabase email/password authentication (Sign In, Create Account, Sign Out, email confirmation handling)
- Runner Dashboard with distance/time charts, weekly/monthly goal progress rings, and activity log
- Running activity submission form with live pace/speed calculation
- Live public leaderboard (filtered by competition, timeframe, division, and search)
- Reactive badges and achievements
- Runner profile & goal settings
- Role-protected Admin Dashboard (activity review, competition creation/status management, member directory, contact inbox)
- Contact, Privacy Policy, and Terms of Participation pages

> **Note:** Running activities are honor-system self-reported logs reviewed manually by club administrators. No payment processing or automated GPS fraud detection is enabled.

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and set your public Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
   ```
   Never place your Supabase `service_role` or secret key in `.env.local` or any frontend `VITE_*` variable.

3. Apply the database schema in your **Supabase Dashboard -> SQL Editor**:
   - Run the complete `supabase/schema.sql` script (safely re-runnable).

4. Create your first admin account securely:
   - Sign up in the app at `/register` (new accounts start with the `runner` role).
   - Confirm your email if email confirmation is enabled in Supabase Auth.
   - In the **Supabase Dashboard -> SQL Editor**, run:
     ```sql
     select public.bootstrap_first_admin('your-admin-email@example.com');
     ```

5. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts

- `npm run dev` — Start Vite development server on port 3000
- `npm run build` — Build production bundle into `dist/`
- `npm run preview` — Preview production build locally
- `npm run lint` — Run TypeScript type checking (`tsc --noEmit`)
