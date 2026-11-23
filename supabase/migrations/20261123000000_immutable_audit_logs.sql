-- ============================================================================
-- ZESTFLOW OS: PHASE 1 ENTERPRISE IMMUTABLE AUDIT LOGS & SHA-512 CHAIN DDL
-- Target Staging & Production Supabase PostgreSQL Schema
-- Author: ZestFlow OS Engineering Team
-- ============================================================================

-- Ensure pgcrypto is available for SHA-512 digest calculation
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- 1. Create Immutable Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  seq BIGINT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  actor TEXT NOT NULL,
  branch TEXT NOT NULL DEFAULT 'HQ - Main Branch',
  action TEXT NOT NULL,
  target TEXT NOT NULL DEFAULT '',
  details TEXT NOT NULL DEFAULT '',
  prev_hash TEXT NOT NULL,
  entry_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT pg_catalog.now(),
  CONSTRAINT audit_logs_user_seq_unique UNIQUE (user_id, seq)
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_user_seq ON public.audit_logs (user_id, seq ASC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_created ON public.audit_logs (user_id, created_at DESC);

-- 2. Row Level Security: Append & Read Only, Strict User Isolation
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'audit_logs' AND policyname = 'Users can view own audit logs'
  ) THEN
    CREATE POLICY "Users can view own audit logs"
      ON public.audit_logs FOR SELECT
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- 3. Tamper-Proof Trigger: Strictly Ban UPDATE and DELETE on audit_logs
CREATE OR REPLACE FUNCTION public.prevent_audit_log_tampering()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are immutable and cryptographically chained. Modification and deletion are strictly prohibited by protocol.'
    USING ERRCODE = 'integrity_constraint_violation';
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;

DROP TRIGGER IF EXISTS trg_prevent_audit_log_tampering ON public.audit_logs;
CREATE TRIGGER trg_prevent_audit_log_tampering
  BEFORE UPDATE OR DELETE ON public.audit_logs
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_audit_log_tampering();

-- 4. Cryptographic Append RPC (Calculates SHA-512 hash chain atomically)
CREATE OR REPLACE FUNCTION public.append_audit_log(
  p_action TEXT,
  p_target TEXT DEFAULT '',
  p_details TEXT DEFAULT '',
  p_actor TEXT DEFAULT NULL,
  p_branch TEXT DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
  v_uid UUID;
  v_last_seq BIGINT;
  v_prev_hash TEXT;
  v_new_seq BIGINT;
  v_actor TEXT;
  v_branch TEXT;
  v_now TIMESTAMPTZ;
  v_payload TEXT;
  v_entry_hash TEXT;
  v_inserted_id UUID;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to append audit log';
  END IF;

  v_now := pg_catalog.now();
  v_actor := COALESCE(NULLIF(p_actor, ''), 'Enterprise User');
  v_branch := COALESCE(NULLIF(p_branch, ''), 'HQ - Main Branch');

  -- Lock latest user row to prevent race conditions on sequence
  SELECT seq, entry_hash INTO v_last_seq, v_prev_hash
  FROM public.audit_logs
  WHERE user_id = v_uid
  ORDER BY seq DESC
  LIMIT 1
  FOR UPDATE;

  IF v_last_seq IS NULL THEN
    v_new_seq := 1;
    v_prev_hash := repeat('0', 128); -- SHA-512 Genesis Block Hash (128 hex zeros)
  ELSE
    v_new_seq := v_last_seq + 1;
  END IF;

  -- Construct deterministic canonical payload for SHA-512
  v_payload := v_uid::TEXT || '|' ||
               v_new_seq::TEXT || '|' ||
               to_char(v_now AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') || '|' ||
               v_actor || '|' ||
               v_branch || '|' ||
               p_action || '|' ||
               COALESCE(p_target, '') || '|' ||
               COALESCE(p_details, '') || '|' ||
               v_prev_hash;

  v_entry_hash := encode(extensions.digest(v_payload, 'sha512'), 'hex');

  INSERT INTO public.audit_logs (
    user_id,
    seq,
    timestamp,
    actor,
    branch,
    action,
    target,
    details,
    prev_hash,
    entry_hash,
    created_at
  ) VALUES (
    v_uid,
    v_new_seq,
    v_now,
    v_actor,
    v_branch,
    p_action,
    COALESCE(p_target, ''),
    COALESCE(p_details, ''),
    v_prev_hash,
    v_entry_hash,
    v_now
  ) RETURNING id INTO v_inserted_id;

  RETURN jsonb_build_object(
    'ok', true,
    'id', v_inserted_id,
    'seq', v_new_seq,
    'prev_hash', v_prev_hash,
    'entry_hash', v_entry_hash,
    'timestamp', v_now
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, pg_temp;

-- 5. Cryptographic Chain Verifier RPC (Walks SHA-512 chain and verifies integrity)
CREATE OR REPLACE FUNCTION public.verify_audit_chain()
RETURNS JSONB AS $$
DECLARE
  v_uid UUID;
  r RECORD;
  v_expected_prev TEXT;
  v_recomputed_hash TEXT;
  v_payload TEXT;
  v_count BIGINT := 0;
BEGIN
  v_uid := auth.uid();
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to verify audit chain';
  END IF;

  v_expected_prev := repeat('0', 128); -- Genesis Expectation

  FOR r IN (
    SELECT *
    FROM public.audit_logs
    WHERE user_id = v_uid
    ORDER BY seq ASC
  ) LOOP
    v_count := v_count + 1;

    -- 1. Check sequence ordering
    IF r.seq <> v_count THEN
      RETURN jsonb_build_object(
        'valid', false,
        'count', v_count,
        'broken_seq', r.seq,
        'error', 'Sequence discontinuity detected at seq ' || r.seq
      );
    END IF;

    -- 2. Check linkage to previous entry
    IF r.prev_hash <> v_expected_prev THEN
      RETURN jsonb_build_object(
        'valid', false,
        'count', v_count,
        'broken_seq', r.seq,
        'error', 'Hash chain linkage broken at seq ' || r.seq
      );
    END IF;

    -- 3. Recompute SHA-512 digest from canonical content
    v_payload := r.user_id::TEXT || '|' ||
                 r.seq::TEXT || '|' ||
                 to_char(r.timestamp AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') || '|' ||
                 r.actor || '|' ||
                 r.branch || '|' ||
                 r.action || '|' ||
                 r.target || '|' ||
                 r.details || '|' ||
                 r.prev_hash;

    v_recomputed_hash := encode(extensions.digest(v_payload, 'sha512'), 'hex');

    IF v_recomputed_hash <> r.entry_hash THEN
      RETURN jsonb_build_object(
        'valid', false,
        'count', v_count,
        'broken_seq', r.seq,
        'error', 'Hash digest mismatch (tampering detected) at seq ' || r.seq
      );
    END IF;

    v_expected_prev := r.entry_hash;
  END LOOP;

  RETURN jsonb_build_object(
    'valid', true,
    'count', v_count,
    'broken_seq', NULL,
    'error', NULL
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, extensions, pg_temp;

-- Permissions
REVOKE EXECUTE ON FUNCTION public.append_audit_log FROM public;
GRANT EXECUTE ON FUNCTION public.append_audit_log TO authenticated;

REVOKE EXECUTE ON FUNCTION public.verify_audit_chain FROM public;
GRANT EXECUTE ON FUNCTION public.verify_audit_chain TO authenticated;
