CREATE TABLE public.idea_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  path text NOT NULL,
  name text NOT NULL,
  kind text NOT NULL CHECK (kind IN ('image','video')),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, DELETE ON public.idea_media TO authenticated;
GRANT ALL ON public.idea_media TO service_role;
ALTER TABLE public.idea_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own media read" ON public.idea_media FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own media insert" ON public.idea_media FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id AND split_part(path,'/',1) = auth.uid()::text);
CREATE POLICY "Own media delete" ON public.idea_media FOR DELETE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Own idea files read" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'idea-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Own idea files insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'idea-media' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Own idea files delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'idea-media' AND (storage.foldername(name))[1] = auth.uid()::text);