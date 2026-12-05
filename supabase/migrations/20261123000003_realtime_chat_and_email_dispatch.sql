-- ZestFlow OS Phase 3 & 4 Migration: Automated Email Dispatch Logs & Realtime Client Chat
-- Zero-Investment Enterprise Architecture (Supabase Free Tier + Resend Free Tier)

-- 0. Security-Definer Helpers (search_path = '' to prevent search_path hijacking & 42P17 recursion)
CREATE OR REPLACE FUNCTION public.is_platform_owner()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (SELECT auth.uid()) IS NOT NULL AND EXISTS (
    SELECT 1
    FROM public.platform_owners po
    WHERE po.user_id = (SELECT auth.uid())
       OR (
         NULLIF(pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(auth.jwt() ->> 'email', ''))), '') IS NOT NULL
         AND pg_catalog.lower(po.email) = pg_catalog.lower(pg_catalog.btrim(auth.jwt() ->> 'email'))
       )
  );
$$;

CREATE OR REPLACE FUNCTION public.get_my_active_org_ids()
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT m.org_id
  FROM public.org_members m
  WHERE m.status = 'active'
    AND (
      m.user_id = (SELECT auth.uid())
      OR (
        NULLIF(pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(auth.jwt() ->> 'email', ''))), '') IS NOT NULL
        AND pg_catalog.lower(m.email) = pg_catalog.lower(pg_catalog.btrim(auth.jwt() ->> 'email'))
      )
    );
$$;

REVOKE ALL ON FUNCTION public.is_platform_owner() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_platform_owner() TO authenticated;

REVOKE ALL ON FUNCTION public.get_my_active_org_ids() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_active_org_ids() TO authenticated;

-- 1. Email Dispatch Logs (Phase 3: Resend Edge Function Append-Only Audit Trail)
CREATE TABLE IF NOT EXISTS public.email_dispatch_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL DEFAULT auth.uid(),
  invoice_number TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  tone TEXT NOT NULL DEFAULT 'polite',
  provider TEXT NOT NULL DEFAULT 'resend-edge',
  status TEXT NOT NULL DEFAULT 'sent',
  provider_message_id TEXT,
  error_detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_email_dispatch_logs_org_created
  ON public.email_dispatch_logs (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_email_dispatch_logs_user_id
  ON public.email_dispatch_logs (user_id);

ALTER TABLE public.email_dispatch_logs ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.email_dispatch_logs FROM PUBLIC, anon;
GRANT SELECT, INSERT ON TABLE public.email_dispatch_logs TO authenticated;
REVOKE UPDATE, DELETE, TRUNCATE ON TABLE public.email_dispatch_logs FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS email_dispatch_logs_self_and_owner ON public.email_dispatch_logs;
DROP POLICY IF EXISTS email_dispatch_logs_select ON public.email_dispatch_logs;
DROP POLICY IF EXISTS email_dispatch_logs_insert ON public.email_dispatch_logs;

CREATE POLICY email_dispatch_logs_select ON public.email_dispatch_logs
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR public.is_platform_owner()
    OR (org_id IS NOT NULL AND org_id IN (SELECT public.get_my_active_org_ids()))
  );

CREATE POLICY email_dispatch_logs_insert ON public.email_dispatch_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
      org_id IS NULL
      OR org_id IN (SELECT public.get_my_active_org_ids())
      OR public.is_platform_owner()
    )
  );

-- 2. Realtime Client Live Chat Messages (Phase 4)
CREATE TABLE IF NOT EXISTS public.client_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id UUID REFERENCES public.organizations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL DEFAULT auth.uid(),
  client_key TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_email TEXT,
  message_text TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'cloud-realtime',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_client_chat_client_key
  ON public.client_chat_messages (client_key, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_client_chat_org_created
  ON public.client_chat_messages (org_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_client_chat_user_id
  ON public.client_chat_messages (user_id);

ALTER TABLE public.client_chat_messages ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.client_chat_messages FROM PUBLIC, anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.client_chat_messages TO authenticated;

DROP POLICY IF EXISTS client_chat_messages_policy ON public.client_chat_messages;
DROP POLICY IF EXISTS client_chat_messages_select ON public.client_chat_messages;
DROP POLICY IF EXISTS client_chat_messages_insert ON public.client_chat_messages;
DROP POLICY IF EXISTS client_chat_messages_update ON public.client_chat_messages;
DROP POLICY IF EXISTS client_chat_messages_delete ON public.client_chat_messages;

CREATE POLICY client_chat_messages_select ON public.client_chat_messages
  FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR public.is_platform_owner()
    OR (org_id IS NOT NULL AND org_id IN (SELECT public.get_my_active_org_ids()))
  );

CREATE POLICY client_chat_messages_insert ON public.client_chat_messages
  FOR INSERT TO authenticated
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
      org_id IS NULL
      OR org_id IN (SELECT public.get_my_active_org_ids())
      OR public.is_platform_owner()
    )
  );

CREATE POLICY client_chat_messages_update ON public.client_chat_messages
  FOR UPDATE TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR public.is_platform_owner()
  )
  WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
      org_id IS NULL
      OR org_id IN (SELECT public.get_my_active_org_ids())
      OR public.is_platform_owner()
    )
  );

CREATE POLICY client_chat_messages_delete ON public.client_chat_messages
  FOR DELETE TO authenticated
  USING (
    user_id = (SELECT auth.uid()) OR public.is_platform_owner()
  );

-- Enable Supabase Realtime replication for client_chat_messages (safe idempotent block)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables
    WHERE pubname = 'supabase_realtime'
      AND schemaname = 'public'
      AND tablename = 'client_chat_messages'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.client_chat_messages;
  END IF;
EXCEPTION WHEN OTHERS THEN
  NULL;
END $$;
