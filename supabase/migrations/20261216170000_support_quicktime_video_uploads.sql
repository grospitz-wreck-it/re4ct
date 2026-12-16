alter table public.content_media_assets drop constraint if exists content_media_assets_mime_type_check;
alter table public.content_media_assets add constraint content_media_assets_mime_type_check
  check (mime_type = any (array['image/jpeg'::text,'image/png'::text,'image/webp'::text,'image/avif'::text,'video/mp4'::text,'video/quicktime'::text]));
