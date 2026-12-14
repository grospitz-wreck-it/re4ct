create table public.content_pieces (
 id uuid primary key default gen_random_uuid(),
 workspace_id uuid not null references public.workspaces(id) on delete cascade,
 brand_id uuid references public.brands(id) on delete set null,
 created_by uuid not null references auth.users(id) on delete restrict,
 title text not null default 'Neuer Beitrag' check (char_length(title)<=160),
 content_type text not null default 'text_post' check (content_type in ('text_post')),
 hook text not null default '' check (char_length(hook)<=500),
 caption text not null default '' check (char_length(caption)<=10000),
 cta text not null default '' check (char_length(cta)<=500),
 hashtags text[] not null default '{}',
 status text not null default 'draft' check (status in ('draft','in_review','approved','scheduled','publishing','published','failed')),
 scheduled_at timestamptz,published_at timestamptz,created_at timestamptz not null default now(),updated_at timestamptz not null default now()
);
create index content_pieces_workspace_updated_idx on public.content_pieces(workspace_id,updated_at desc);
create index content_pieces_brand_idx on public.content_pieces(brand_id) where brand_id is not null;
create table public.content_piece_targets (
 id uuid primary key default gen_random_uuid(),
 content_piece_id uuid not null references public.content_pieces(id) on delete cascade,
 social_account_id uuid not null references public.social_accounts(id) on delete cascade,
 created_at timestamptz not null default now(),
 unique(content_piece_id,social_account_id)
);
create index content_piece_targets_piece_idx on public.content_piece_targets(content_piece_id);
create index content_piece_targets_account_idx on public.content_piece_targets(social_account_id);
alter table public.content_pieces enable row level security;
alter table public.content_piece_targets enable row level security;
create policy "Workspace members can read content pieces" on public.content_pieces for select to authenticated using (exists(select 1 from public.workspace_memberships wm where wm.workspace_id=content_pieces.workspace_id and wm.user_id=(select auth.uid())));
create policy "Workspace editors can create content pieces" on public.content_pieces for insert to authenticated with check (created_by=(select auth.uid()) and exists(select 1 from public.workspace_memberships wm where wm.workspace_id=content_pieces.workspace_id and wm.user_id=(select auth.uid()) and wm.role in ('owner','admin','editor')) and (brand_id is null or exists(select 1 from public.brands b where b.id=content_pieces.brand_id and b.workspace_id=content_pieces.workspace_id)));
create policy "Workspace editors can update content pieces" on public.content_pieces for update to authenticated using (exists(select 1 from public.workspace_memberships wm where wm.workspace_id=content_pieces.workspace_id and wm.user_id=(select auth.uid()) and wm.role in ('owner','admin','editor'))) with check (exists(select 1 from public.workspace_memberships wm where wm.workspace_id=content_pieces.workspace_id and wm.user_id=(select auth.uid()) and wm.role in ('owner','admin','editor')) and (brand_id is null or exists(select 1 from public.brands b where b.id=content_pieces.brand_id and b.workspace_id=content_pieces.workspace_id)));
create policy "Workspace editors can delete content pieces" on public.content_pieces for delete to authenticated using (exists(select 1 from public.workspace_memberships wm where wm.workspace_id=content_pieces.workspace_id and wm.user_id=(select auth.uid()) and wm.role in ('owner','admin','editor')));
create policy "Workspace members can read content targets" on public.content_piece_targets for select to authenticated using (exists(select 1 from public.content_pieces cp join public.workspace_memberships wm on wm.workspace_id=cp.workspace_id where cp.id=content_piece_targets.content_piece_id and wm.user_id=(select auth.uid())));
create policy "Workspace editors can manage content targets" on public.content_piece_targets for all to authenticated using (exists(select 1 from public.content_pieces cp join public.workspace_memberships wm on wm.workspace_id=cp.workspace_id where cp.id=content_piece_targets.content_piece_id and wm.user_id=(select auth.uid()) and wm.role in ('owner','admin','editor'))) with check (exists(select 1 from public.content_pieces cp join public.workspace_memberships wm on wm.workspace_id=cp.workspace_id join public.social_accounts sa on sa.workspace_id=cp.workspace_id where cp.id=content_piece_targets.content_piece_id and sa.id=content_piece_targets.social_account_id and wm.user_id=(select auth.uid()) and wm.role in ('owner','admin','editor')));
create trigger content_pieces_set_updated_at before update on public.content_pieces for each row execute function public.set_updated_at();
grant select,insert,update,delete on public.content_pieces to authenticated;
grant select,insert,update,delete on public.content_piece_targets to authenticated;
