alter table public.content_pieces add column if not exists archived_at timestamptz;
create index if not exists content_pieces_workspace_drafts_idx on public.content_pieces (workspace_id, updated_at desc) where status = 'draft' and archived_at is null;
