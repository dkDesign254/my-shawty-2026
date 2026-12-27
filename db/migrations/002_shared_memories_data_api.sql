-- Shared-memory Data API access controls.
ALTER TABLE public.memory_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_albums ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.memory_activity ENABLE ROW LEVEL SECURITY;
CREATE POLICY memory_members_self_select ON public.memory_members FOR SELECT TO authenticated USING (auth_user_id = auth.user_id() AND status = 'active');
CREATE POLICY memory_collections_member_select ON public.memory_collections FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = id AND m.auth_user_id = auth.user_id() AND m.status = 'active'));
CREATE POLICY memory_albums_member_select ON public.memory_albums FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = memory_albums.collection_id AND m.auth_user_id = auth.user_id() AND m.status = 'active'));
CREATE POLICY memories_member_select ON public.memories FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = memories.collection_id AND m.auth_user_id = auth.user_id() AND m.status = 'active') AND (status IN ('ready','archived') OR (status = 'uploading' AND uploaded_by = auth.user_id())));
CREATE POLICY memories_member_insert ON public.memories FOR INSERT TO authenticated WITH CHECK (uploaded_by = auth.user_id() AND status = 'uploading' AND EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = memories.collection_id AND m.auth_user_id = auth.user_id() AND m.status = 'active'));
CREATE POLICY memories_member_update ON public.memories FOR UPDATE TO authenticated USING (EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = memories.collection_id AND m.auth_user_id = auth.user_id() AND m.status = 'active')) WITH CHECK (EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = memories.collection_id AND m.auth_user_id = auth.user_id() AND m.status = 'active'));
CREATE POLICY memory_activity_member_select ON public.memory_activity FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = memory_activity.collection_id AND m.auth_user_id = auth.user_id() AND m.status = 'active'));
CREATE POLICY memory_activity_member_insert ON public.memory_activity FOR INSERT TO authenticated WITH CHECK (actor_user_id = auth.user_id() AND EXISTS (SELECT 1 FROM public.memory_members m WHERE m.collection_id = memory_activity.collection_id AND m.auth_user_id = auth.user_id() AND m.status = 'active'));
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT ON public.memory_members, public.memory_collections, public.memory_albums, public.memories, public.memory_activity TO authenticated;
GRANT INSERT, UPDATE ON public.memories TO authenticated;
GRANT INSERT ON public.memory_activity TO authenticated;
GRANT USAGE, SELECT ON SEQUENCE public.memory_activity_id_seq TO authenticated;
