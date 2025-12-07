# LearnLynk Technical Test – Full Solution

This repo contains my solution for the LearnLynk technical test, covering:

- Section 1 – Supabase/Postgres schema (`schema.sql`)
- Section 2 – RLS policies for `leads` (`rls_policies.sql`)
- Section 3 – Supabase Edge Function `create-task` (`supabase/functions/create-task/index.ts`)
- Section 4 – Next.js dashboard page for today's tasks (`pages/dashboard/today.tsx`)
- Section 5 – Stripe Checkout flow explanation (`stripe_flow.md`)

## Backend (Supabase)

1. Create a new Supabase project.
2. In SQL Editor, run `schema.sql`.
3. Then run `rls_policies.sql`.
4. Create an Edge Function:

   ```bash
   npx supabase functions deploy create-task --project-ref <project-ref>
