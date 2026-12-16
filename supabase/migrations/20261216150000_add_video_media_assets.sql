alter table public.content_media_assets drop constraint if exists content_media_assets_mime_type_check;
alter table public.content_media_assets add constraint content_media_assets_mime_type_check check (mime_type = any (array['image/jpeg'::text,'image/png'::text,'image/webp'::text,'image/avif'::text,'video/mp4'::text]));
alter table public.content_media_assets drop constraint if exists content_media_assets_byte_size_check;
alter table public.content_media_assets add constraint content_media_assets_byte_size_check check (byte_size > 0 and byte_size <= 209715200);
alter table public.content_pieces drop constraint if exists content_pieces_content_type_check;
alter table public.content_pieces add constraint content_pieces_content_type_check check (content_type = any (array['text_post'::text,'image_post'::text,'video_post'::text]));
alter table public.content_media_assets add column if not exists duration_ms integer;
alter table public.content_media_assets add constraint content_media_assets_duration_ms_check check (duration_ms is null or (duration_ms > 0 and duration_ms <= 900000));
