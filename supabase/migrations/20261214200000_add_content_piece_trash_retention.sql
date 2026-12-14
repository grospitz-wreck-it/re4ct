alter table public.content_pieces add column if not exists deleted_at timestamptz;
create index if not exists content_pieces_trash_cleanup_idx on public.content_pieces (deleted_at) where deleted_at is not null;
