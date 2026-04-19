-- Community insights platform for Hyderabad real estate
-- Run this in your Supabase SQL editor

create table submissions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('rental', 'project_rating', 'location_rating', 'development')),
  locality_name text not null,
  project_name text,
  description text not null,
  bhk text,
  rent integer,
  deposit integer,
  furnishing text,
  upvotes integer not null default 0,
  created_at timestamptz not null default now()
);

-- Upvote dedup: one vote per submission per anonymous user (keyed by browser-local ID)
create table upvote_logs (
  submission_id uuid not null references submissions(id) on delete cascade,
  voter_hash text not null,
  created_at timestamptz not null default now(),
  primary key (submission_id, voter_hash)
);

-- RPC to safely increment upvotes
create or replace function increment_upvote(submission_id uuid)
returns void language sql security definer as $$
  update submissions set upvotes = upvotes + 1 where id = submission_id;
$$;

-- Indexes
create index on submissions (locality_name);
create index on submissions (created_at desc);
create index on submissions (type, locality_name);

-- Row Level Security
alter table submissions enable row level security;
alter table upvote_logs enable row level security;

-- Public read
create policy "Public read submissions" on submissions for select using (true);
create policy "Public read upvote_logs" on upvote_logs for select using (true);

-- Public insert (anonymous)
create policy "Public insert submissions" on submissions for insert with check (true);
create policy "Public insert upvote_logs" on upvote_logs for insert with check (true);
