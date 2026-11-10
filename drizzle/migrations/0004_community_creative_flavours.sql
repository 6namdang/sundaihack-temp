ALTER TABLE public.community_posts ADD COLUMN flavours text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.community_posts ADD COLUMN topic text NOT NULL DEFAULT 'Creative stories' CHECK (topic IN ('Creative stories', 'Creative blocks', 'Works in progress'));
ALTER TABLE public.community_posts ADD COLUMN tip text NOT NULL DEFAULT '' CHECK (char_length(tip) <= 600);
ALTER TABLE public.community_posts ADD CONSTRAINT community_valid_flavours CHECK (flavours <@ ARRAY['tinker','reflect','spark','express']::text[] AND cardinality(flavours) <= 4);