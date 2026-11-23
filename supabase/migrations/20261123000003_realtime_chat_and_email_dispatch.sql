-- ZestFlow OS Phase 3 & 4 Migration: Automated Email Dispatch Logs & Realtime Client Chat
-- Zero-Investment Enterprise Architecture (Supabase Free Tier + Resend Free Tier)

-- 1. Email Dispatch Logs (Phase 3: Resend Edge Function Audit Trail)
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

ALTER TABLE public.email_dispatch_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS email_dispatch_logs_self_and_owner ON public.email_dispatch_logs;
CREATE POLICY email_dispatch_logs_self_and_owner ON public.email_dispatch_logs
  FOR ALL TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_platform_owner()
    OR EXISTS (
      SELECT 1 FROM public.org_members m
      WHERE m.org_id = email_dispatch_logs.org_id
        AND (m.user_id = auth.uid() OR lower(COALESCE(m.email, '')) = lower(COALESCE(auth.jwt() ->> 'email', '')))
        AND COALESCE(m.status, 'active') <> 'revoked'
    )
  )
  WITH CHECK (
    user_id = auth.uid() OR public.is_platform_owner()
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

CREATE INDEX IF NOT EXISTS idx_client_chat_client_key ON public.client_chat_messages (client_key, created_at DESC);

ALTER TABLE public.client_chat_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS client_chat_messages_policy ON public.client_chat_messages;
CREATE POLICY client_chat_messages_policy ON public.client_chat_messages
  FOR ALL TO authenticated
  USING (
    user_id = auth.uid()
    OR public.is_platform_owner()
    OR EXISTS (
      SELECT 1 FROM public.org_members m
      WHERE m.org_id = client_chat_messages.org_id
        AND (m.user_id = auth.uid() OR lower(COALESCE(m.email, '')) = lower(COALESCE(auth.jwt() ->> 'email', '')))
        AND COALESCE(m.status, 'active') <> 'revoked'
    )
  )
  WITH CHECK (
    user_id = auth.uid() OR public.is_platform_owner()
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
