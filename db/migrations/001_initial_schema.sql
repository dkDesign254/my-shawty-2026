-- My Shawty 2026 shared memories schema
-- Applied to Neon project jolly-dew-95299057 / branch main on 2026-12-27.
-- Keep this file as the source-controlled record of the initial schema.

CREATE TABLE IF NOT EXISTS public.memory_collections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  timezone text NOT NULL DEFAULT 'Africa/Nairobi',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.memory_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.memory_collections(id) ON DELETE CASCADE,
  auth_user_id text NOT NULL,
  email text NOT NULL,
  display_name text,
  role text NOT NULL DEFAULT 'member' CHECK (role IN ('owner','member')),
  status text NOT NULL DEFAULT 'invited' CHECK (status IN ('invited','active','suspended')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (collection_id, auth_user_id),
  UNIQUE (collection_id, email)
);

CREATE TABLE IF NOT EXISTS public.memory_albums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.memory_collections(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  description text,
  cover_memory_id uuid,
  sort_date date,
  created_by text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (collection_id, slug)
);

CREATE TABLE IF NOT EXISTS public.memories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id uuid NOT NULL REFERENCES public.memory_collections(id) ON DELETE CASCADE,
  album_id uuid REFERENCES public.memory_albums(id) ON DELETE SET NULL,
  uploaded_by text NOT NULL,
  original_filename text NOT NULL,
  storage_bucket text NOT NULL DEFAULT 'shawty-memories-private',
  storage_key text NOT NULL UNIQUE,
  mime_type text NOT NULL,
  byte_size bigint NOT NULL CHECK (byte_size > 0),
  captured_at timestamptz,
  captured_timezone text,
  width integer CHECK (width IS NULL OR width > 0),
  height integer CHECK (height IS NULL OR height > 0),
  exif_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  caption text,
  experience_tags text[] NOT NULL DEFAULT ARRAY[]::text[],
  status text NOT NULL DEFAULT 'ready' CHECK (status IN ('uploading','ready','archived','deleted')),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.memory_activity (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  collection_id uuid NOT NULL REFERENCES public.memory_collections(id) ON DELETE CASCADE,
  memory_id uuid REFERENCES public.memories(id) ON DELETE SET NULL,
  actor_user_id text NOT NULL,
  event_type text NOT NULL CHECK (event_type IN ('upload','caption_update','album_move','archive','restore','delete')),
  event_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS memories_collection_captured_idx
  ON public.memories (collection_id, captured_at DESC NULLS LAST);
CREATE INDEX IF NOT EXISTS memories_album_created_idx
  ON public.memories (album_id, created_at DESC);
CREATE INDEX IF NOT EXISTS memory_activity_collection_created_idx
  ON public.memory_activity (collection_id, created_at DESC);

INSERT INTO public.memory_collections (slug, title, timezone)
VALUES ('my-shawty-2026', 'My Shawty 2026', 'Africa/Nairobi')
ON CONFLICT (slug) DO NOTHING;
