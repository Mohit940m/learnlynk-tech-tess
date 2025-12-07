-- LearnLynk Tech Test - Section 1 Schema
-- Complete DB structure for leads, applications, tasks
-- Includes FKs, Indexes & Constraints

create extension if not exists "pgcrypto";

-- -------------------------
-- LEADS TABLE
-- -------------------------
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  owner_id uuid not null,
  email text,
  phone text,
  full_name text,
  stage text not null default 'new',
  source text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for common queries
create index if not exists idx_leads_owner_id on public.leads(owner_id);
create index if not exists idx_leads_stage on public.leads(stage);
create index if not exists idx_leads_created_at on public.leads(created_at);

-- -------------------------
-- APPLICATIONS TABLE
-- -------------------------
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  lead_id uuid not null references public.leads(id) on delete cascade,
  program_id uuid,
  intake_id uuid,
  stage text not null default 'inquiry',
  status text not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Indexes for queries by lead
create index if not exists idx_applications_tenant_id on public.applications(tenant_id);
create index if not exists idx_applications_lead_id on public.applications(lead_id);
create index if not exists idx_applications_stage on public.applications(stage);

-- -------------------------
-- TASKS TABLE
-- -------------------------
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  application_id uuid not null references public.applications(id) on delete cascade,
  title text,
  type text not null,
  status text not null default 'open',
  due_at timestamptz not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Required constraints
  constraint task_type_check check (type in ('call','email','review')),
  constraint task_due_date_check check (due_at >= created_at)
);

-- Indexes for fast task retrieval
create index if not exists idx_tasks_tenant_id on public.tasks(tenant_id);
create index if not exists idx_tasks_due_at on public.tasks(due_at);
create index if not exists idx_tasks_status on public.tasks(status);

-- Teams table
create table if not exists public.teams (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  name text not null
);

-- Mapping between users and teams
create table if not exists public.user_teams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  team_id uuid not null references public.teams(id) on delete cascade,
  tenant_id uuid not null
);