-- Chat op de site, gekoppeld aan de admin.
-- Een bezoeker wordt herkend aan een willekeurige sleutel in zijn eigen browser; in de database staat
-- alleen een hash daarvan. Alleen de server (service_role) kan bij deze tabellen.

create table if not exists public.chat_conversations (
  id uuid primary key default gen_random_uuid(),
  visitor_key_hash text not null unique,
  name text,
  email text,
  status text not null default 'open' check (status in ('open', 'closed')),
  unread_by_owner integer not null default 0,
  last_message_at timestamptz not null default now(),
  last_owner_notified_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists chat_conversations_last_idx on public.chat_conversations (last_message_at desc);

create table if not exists public.chat_messages (
  id bigint generated always as identity primary key,
  conversation_id uuid not null references public.chat_conversations(id) on delete cascade,
  sender text not null check (sender in ('visitor', 'owner')),
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists chat_messages_conversation_idx on public.chat_messages (conversation_id, id);

alter table public.chat_conversations enable row level security;
alter table public.chat_messages enable row level security;

grant all on public.chat_conversations to service_role;
grant all on public.chat_messages to service_role;
grant usage, select on all sequences in schema public to service_role;
