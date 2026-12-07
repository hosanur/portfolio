# Setup & Production Deployment Guide

This guide walks you through connecting **Supabase** (database, authentication, storage) and deploying to **Vercel** so you can manage your entire portfolio from `/admin` without touching code or redeploying.

---

## 1. Create a Free Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Choose a region close to your visitors and save your database password safely.
3. Wait ~1 minute for the project to finish provisioning.

---

## 2. Run the Database & Storage SQL Scripts

Open **Supabase Dashboard → SQL Editor → New query**, and run these files **in exact order** (copy and paste each file's contents and click **Run**):

1. `supabase/migrations/0001_schema.sql` — creates all tables, constraints, indexes, and triggers.
2. `supabase/migrations/0002_rls.sql` — enables Row Level Security on every table so visitors can only read published content and only admins can write.
3. `supabase/migrations/0003_storage.sql` — creates the `media` (public images) and `documents` (private PDFs with signed-URL access) storage buckets and policies.
4. `supabase/migrations/0004_functions.sql` — creates the spam-protected contact form RPC, reordering RPC, CV publishing RPC, and media-reference helpers.
5. `supabase/seed.sql` — seeds your confirmed starter identity plus draft skill categories, project ideas, and learning roadmaps (nothing unconfirmed is published automatically).

---

## 3. Create Your Private Admin Account

1. In Supabase Dashboard, go to **Authentication → Providers → Email**.
2. Turn **OFF** `"Allow new users to sign up"` (prevents public registration). Save.
3. Go to **Authentication → Users → Add user → Create new user**.
4. Enter your admin email and a strong password, check **Auto Confirm User**, and click **Create user**.
5. Open `supabase/setup_admin.sql`, replace `YOUR-EMAIL@example.com` with your admin email, and run it in **SQL Editor**.
   - Verify the query returns 1 row with your email.

---

## 4. Configure Environment Variables

In Supabase Dashboard, go to **Project Settings → API** and copy:
- **Project URL** (`https://<project-ref>.supabase.co`)
- **anon public** key (never copy `service_role` into the frontend!)

### Local Development
1. Copy `.env.example` to `.env.local`.
2. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Run:
   ```powershell
   npm run dev
   ```
4. Open `http://localhost:5173` (public site) and `http://localhost:5173/admin` (Admin CMS).

---

## 5. Deploy to Vercel

1. Push this repository to GitHub (`.env.local` is gitignored).
2. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your repository.
3. Framework Preset is automatically detected as **Vite** (`vercel.json` is already configured for SPA routing and security headers).
4. Under **Environment Variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**.

---

## 6. Configure Supabase Auth Redirect URLs (Required for Password Reset)

1. In Supabase Dashboard, go to **Authentication → URL Configuration**.
2. Set **Site URL** to your live Vercel or custom domain (e.g., `https://yourdomain.com`).
3. Under **Redirect URLs**, add:
   - `https://yourdomain.com/admin/account`
   - `http://localhost:5173/admin/account` (optional for local testing)

---

## 7. Live Update Verification Checklist

After deploying:
1. Visit `https://yourdomain.com/admin` and sign in with your admin account.
2. Go to **Profile, Hero & About** → update your location/email/bio and save → refresh `/` to verify it appears live.
3. Go to **Projects** → edit or add a project, set status to **Published**, save → refresh `/` to verify it appears immediately.
4. Edit the project → verify the change appears live. Set it back to **Draft** or delete it → verify it disappears.
5. Go to **Resume / CV** → upload your PDF CV and click **Set Live** → click **Download CV** on `/` to verify it downloads your PDF via a signed URL.
6. Go to **Certificates** → upload a certificate image/PDF, publish it → verify preview on `/`.
7. Test the public **Contact** form → check **Admin → Contact & Inbox** to confirm the message arrived.

No code changes or redeployments are needed for any future content updates.
