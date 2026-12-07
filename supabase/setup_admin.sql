-- =====================================================================
-- setup_admin.sql — Grant administrator rights to ONE existing user.
--
-- 1. Supabase Dashboard → Authentication → Users → "Add user"
--    → "Create new user", enter your email + a strong password,
--    tick "Auto Confirm User".
-- 2. Replace the email below with that email address.
-- 3. Run this script in Supabase Dashboard → SQL Editor.
--
-- No credentials are stored in the codebase. Public sign-ups must be
-- disabled (Authentication → Providers → Email → "Allow new users to sign up" = OFF).
-- Even if someone did manage to sign up, they would NOT be in public.admins
-- and every write would be rejected by Row Level Security.
-- =====================================================================

insert into public.admins (user_id)
select id from auth.users where lower(email) = lower('YOUR-EMAIL@example.com')
on conflict (user_id) do nothing;

-- Verify: should return exactly one row with your email.
select u.email, a.created_at
from public.admins a
join auth.users u on u.id = a.user_id;
