DROP POLICY IF EXISTS "Public community profiles" ON public.profiles;
CREATE POLICY "Read public or own profile" ON public.profiles FOR SELECT TO anon, authenticated USING (is_public OR auth.uid() = id);
DROP POLICY IF EXISTS "Read public profile avatars" ON storage.objects;
DROP POLICY IF EXISTS "Read published community photos or own drafts" ON storage.objects;
CREATE POLICY "Read own community photos" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'community-photos' AND (storage.foldername(name))[1] = (auth.uid())::text);