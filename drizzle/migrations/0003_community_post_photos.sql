ALTER TABLE public.community_posts ADD COLUMN photo_path text;
ALTER TABLE public.community_posts ADD COLUMN photo_alt text NOT NULL DEFAULT '' CHECK (char_length(photo_alt) <= 300);
ALTER TABLE public.community_posts DROP CONSTRAINT community_posts_body_check;
ALTER TABLE public.community_posts ADD CONSTRAINT community_posts_body_check CHECK (char_length(body) <= 3000 AND (char_length(trim(body)) > 0 OR photo_path IS NOT NULL));
ALTER TABLE public.community_posts ADD CONSTRAINT community_posts_photo_owner CHECK (photo_path IS NULL OR split_part(photo_path, '/', 1) = user_id::text);
CREATE POLICY "Upload community photo as owner" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'community-photos' AND (storage.foldername(name))[1] = auth.uid()::text AND lower(storage.extension(name)) IN ('jpg', 'jpeg', 'png', 'webp'));
CREATE POLICY "Read published community photos or own drafts" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id = 'community-photos' AND ((storage.foldername(name))[1] = auth.uid()::text OR EXISTS (SELECT 1 FROM public.community_posts p WHERE p.photo_path = name)));
CREATE POLICY "Delete own community photos" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'community-photos' AND (storage.foldername(name))[1] = auth.uid()::text);