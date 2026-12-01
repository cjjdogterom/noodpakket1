-- Chat live: "aan het typen…" en "kijkt nu mee".
-- Draai dit NA 20261201000006_chat.sql. Veilig om vaker te draaien.
alter table public.chat_conversations add column if not exists owner_typing_at timestamptz;
alter table public.chat_conversations add column if not exists visitor_typing_at timestamptz;
alter table public.chat_conversations add column if not exists visitor_seen_at timestamptz;
