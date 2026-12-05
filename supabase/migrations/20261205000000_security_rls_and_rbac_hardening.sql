-- ==============================================================================
-- Migration: 20261205000000_security_rls_and_rbac_hardening.sql
-- Description: Production Multi-Tenant RLS, Schema, Audit-Chain & RPC Hardening
--   - Breaks 42P17 RLS recursion on org_members via SECURITY DEFINER helper
--   - Optimizes RLS with (SELECT auth.uid()) initPlan caching
--   - Enforces least-privilege table & function REVOKE/GRANT boundaries
--   - Hardens all SECURITY DEFINER RPCs to SET search_path = ''
--   - Fixes branches.city missing column + org-scoped branch PK uniqueness
--   - Fixes revoked-admin backup bypass & adds BEFORE TRUNCATE audit trigger
-- ==============================================================================

-- 1. Ensure branches.city exists (prevents platform_create_organization runtime crash)
ALTER TABLE public.branches
  ADD COLUMN IF NOT EXISTS city TEXT NOT NULL DEFAULT '';

-- Missing FK & RLS performance indexes
CREATE INDEX IF NOT EXISTS idx_organizations_owner_id ON public.organizations(owner_id);
CREATE INDEX IF NOT EXISTS idx_conflict_archive_user_id ON public.conflict_archive(user_id);

-- 2. Authoritative Security-Definer Helpers (search_path = '')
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

-- 3. Least-Privilege Table Grants + Optimized Non-Recursive RLS Policies
REVOKE ALL ON TABLE public.organizations FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.organizations FROM authenticated;
GRANT SELECT ON TABLE public.organizations TO authenticated;

REVOKE ALL ON TABLE public.branches FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.branches FROM authenticated;
GRANT SELECT ON TABLE public.branches TO authenticated;

REVOKE ALL ON TABLE public.org_members FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.org_members FROM authenticated;
GRANT SELECT ON TABLE public.org_members TO authenticated;

REVOKE ALL ON TABLE public.platform_owners FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.platform_owners FROM authenticated;
GRANT SELECT ON TABLE public.platform_owners TO authenticated;

REVOKE ALL ON TABLE public.org_deletion_backups FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.org_deletion_backups FROM authenticated;
GRANT SELECT ON TABLE public.org_deletion_backups TO authenticated;

REVOKE ALL ON TABLE public.audit_logs FROM PUBLIC, anon;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON TABLE public.audit_logs FROM authenticated;
GRANT SELECT ON TABLE public.audit_logs TO authenticated;

-- Non-recursive, initPlan-cached RLS Policies
DROP POLICY IF EXISTS "Members view organization" ON public.organizations;
CREATE POLICY "Members view organization"
  ON public.organizations FOR SELECT TO authenticated
  USING (
    id IN (SELECT public.get_my_active_org_ids())
    OR owner_id = (SELECT auth.uid())
    OR public.is_platform_owner()
  );

DROP POLICY IF EXISTS "Members view branches" ON public.branches;
CREATE POLICY "Members view branches"
  ON public.branches FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.get_my_active_org_ids())
    OR public.is_platform_owner()
  );

DROP POLICY IF EXISTS "Members view team roster" ON public.org_members;
CREATE POLICY "Members view team roster"
  ON public.org_members FOR SELECT TO authenticated
  USING (
    org_id IN (SELECT public.get_my_active_org_ids())
    OR public.is_platform_owner()
  );

DROP POLICY IF EXISTS "Platform owners view platform_owners" ON public.platform_owners;
CREATE POLICY "Platform owners view platform_owners"
  ON public.platform_owners FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (
      NULLIF(pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(auth.jwt() ->> 'email', ''))), '') IS NOT NULL
      AND pg_catalog.lower(email) = pg_catalog.lower(pg_catalog.btrim(auth.jwt() ->> 'email'))
    )
  );

DROP POLICY IF EXISTS "Platform owners view deletion backups" ON public.org_deletion_backups;
CREATE POLICY "Platform owners view deletion backups"
  ON public.org_deletion_backups FOR SELECT TO authenticated
  USING (public.is_platform_owner());

DROP POLICY IF EXISTS "Users can view own audit logs" ON public.audit_logs;
CREATE POLICY "Users can view own audit logs"
  ON public.audit_logs FOR SELECT TO authenticated
  USING ((SELECT auth.uid()) = user_id OR public.is_platform_owner());

-- Optimize initPlan caching on core sync tables
DROP POLICY IF EXISTS "sync_state_select" ON public.account_sync_state;
CREATE POLICY "sync_state_select" ON public.account_sync_state
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "invoice_tombstones_select" ON public.invoice_tombstones;
CREATE POLICY "invoice_tombstones_select" ON public.invoice_tombstones
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "user_profiles_select" ON public.user_profiles;
CREATE POLICY "user_profiles_select" ON public.user_profiles
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "invoices_select" ON public.invoices;
CREATE POLICY "invoices_select" ON public.invoices
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

DROP POLICY IF EXISTS "conflict_archive_select" ON public.conflict_archive;
CREATE POLICY "conflict_archive_select" ON public.conflict_archive
  FOR SELECT TO authenticated USING ((SELECT auth.uid()) = user_id);

-- 4. Tamper-Proof Audit Log Trigger (Includes TRUNCATE) & Advisory-Locked SHA-512 RPCs
CREATE OR REPLACE FUNCTION public.prevent_audit_log_tampering()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are immutable and cryptographically chained. Modification, deletion, and truncation are strictly prohibited by protocol.'
    USING ERRCODE = 'integrity_constraint_violation';
  RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_audit_log_truncate ON public.audit_logs;
CREATE TRIGGER trg_prevent_audit_log_truncate
  BEFORE TRUNCATE ON public.audit_logs
  FOR EACH STATEMENT
  EXECUTE FUNCTION public.prevent_audit_log_tampering();

CREATE OR REPLACE FUNCTION public.append_audit_log(
  p_action TEXT,
  p_target TEXT DEFAULT '',
  p_details TEXT DEFAULT '',
  p_actor TEXT DEFAULT NULL,
  p_branch TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_uid UUID;
  v_lock_key BIGINT;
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
    RAISE EXCEPTION 'Authentication required to append audit log' USING ERRCODE = '42501';
  END IF;

  -- Transaction-scoped advisory lock prevents concurrent seq=1 first-row race
  v_lock_key := ('x' || pg_catalog.substr(pg_catalog.replace(v_uid::text, '-', ''), 1, 16))::bit(64)::bigint;
  PERFORM pg_catalog.pg_advisory_xact_lock(v_lock_key);

  v_now := pg_catalog.now();
  v_actor := pg_catalog.coalesce(NULLIF(p_actor, ''), 'Enterprise User');
  v_branch := pg_catalog.coalesce(NULLIF(p_branch, ''), 'HQ - Main Branch');

  SELECT seq, entry_hash INTO v_last_seq, v_prev_hash
  FROM public.audit_logs
  WHERE user_id = v_uid
  ORDER BY seq DESC
  LIMIT 1
  FOR UPDATE;

  IF v_last_seq IS NULL THEN
    v_new_seq := 1;
    v_prev_hash := pg_catalog.repeat('0', 128);
  ELSE
    v_new_seq := v_last_seq + 1;
  END IF;

  v_payload := v_uid::TEXT || '|' ||
               v_new_seq::TEXT || '|' ||
               pg_catalog.to_char(v_now AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') || '|' ||
               v_actor || '|' ||
               v_branch || '|' ||
               p_action || '|' ||
               pg_catalog.coalesce(p_target, '') || '|' ||
               pg_catalog.coalesce(p_details, '') || '|' ||
               v_prev_hash;

  v_entry_hash := pg_catalog.encode(extensions.digest(v_payload::bytea, 'sha512'), 'hex');

  INSERT INTO public.audit_logs (
    user_id, seq, timestamp, actor, branch, action, target, details, prev_hash, entry_hash, created_at
  ) VALUES (
    v_uid, v_new_seq, v_now, v_actor, v_branch, p_action,
    pg_catalog.coalesce(p_target, ''), pg_catalog.coalesce(p_details, ''),
    v_prev_hash, v_entry_hash, v_now
  ) RETURNING id INTO v_inserted_id;

  RETURN pg_catalog.jsonb_build_object(
    'ok', true,
    'id', v_inserted_id,
    'seq', v_new_seq,
    'prev_hash', v_prev_hash,
    'entry_hash', v_entry_hash,
    'timestamp', v_now
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.verify_audit_chain()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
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
    RAISE EXCEPTION 'Authentication required to verify audit chain' USING ERRCODE = '42501';
  END IF;

  v_expected_prev := pg_catalog.repeat('0', 128);

  FOR r IN (
    SELECT *
    FROM public.audit_logs
    WHERE user_id = v_uid
    ORDER BY seq ASC
  ) LOOP
    v_count := v_count + 1;

    IF r.seq <> v_count THEN
      RETURN pg_catalog.jsonb_build_object(
        'valid', false,
        'count', v_count,
        'broken_seq', r.seq,
        'error', 'Sequence discontinuity detected at seq ' || r.seq
      );
    END IF;

    IF r.prev_hash <> v_expected_prev THEN
      RETURN pg_catalog.jsonb_build_object(
        'valid', false,
        'count', v_count,
        'broken_seq', r.seq,
        'error', 'Hash chain linkage broken at seq ' || r.seq
      );
    END IF;

    v_payload := r.user_id::TEXT || '|' ||
                 r.seq::TEXT || '|' ||
                 pg_catalog.to_char(r.timestamp AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') || '|' ||
                 r.actor || '|' ||
                 r.branch || '|' ||
                 r.action || '|' ||
                 r.target || '|' ||
                 r.details || '|' ||
                 r.prev_hash;

    v_recomputed_hash := pg_catalog.encode(extensions.digest(v_payload::bytea, 'sha512'), 'hex');

    IF v_recomputed_hash <> r.entry_hash THEN
      RETURN pg_catalog.jsonb_build_object(
        'valid', false,
        'count', v_count,
        'broken_seq', r.seq,
        'error', 'Hash digest mismatch (tampering detected) at seq ' || r.seq
      );
    END IF;

    v_expected_prev := r.entry_hash;
  END LOOP;

  RETURN pg_catalog.jsonb_build_object(
    'valid', true,
    'count', v_count,
    'broken_seq', NULL,
    'error', NULL
  );
END;
$$;

-- 5. Hardened RBAC RPCs (SET search_path = '', org-scoped branch IDs, active/non-suspended checks)
CREATE OR REPLACE FUNCTION public.rbac_bootstrap_org()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_member RECORD;
  v_org_id UUID;
  v_org_name TEXT;
  v_role_tier INTEGER;
  v_assigned_branch TEXT;
  v_members JSONB;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  v_user_email := NULLIF(pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(auth.jwt() ->> 'email', ''))), '');

  SELECT * INTO v_member
  FROM public.org_members
  WHERE (user_id = v_user_id OR (v_user_email IS NOT NULL AND pg_catalog.lower(email) = v_user_email))
    AND status = 'active'
  ORDER BY role_tier ASC, created_at ASC
  LIMIT 1;

  IF v_member.id IS NOT NULL THEN
    IF v_member.user_id IS NULL OR v_member.user_id != v_user_id THEN
      UPDATE public.org_members SET user_id = v_user_id, updated_at = pg_catalog.now() WHERE id = v_member.id;
    END IF;
    v_org_id := v_member.org_id;
    v_role_tier := v_member.role_tier;
    v_assigned_branch := pg_catalog.coalesce(v_member.assigned_branch_id, 'all');
    SELECT name INTO v_org_name FROM public.organizations WHERE id = v_org_id;
  ELSE
    v_org_name := pg_catalog.coalesce(v_user_email, 'My Workspace') || ' Enterprise';

    INSERT INTO public.organizations (name, owner_id, owner_email)
    VALUES (v_org_name, v_user_id, v_user_email)
    RETURNING id INTO v_org_id;

    INSERT INTO public.branches (id, org_id, code, name, city, is_active)
    VALUES
      (v_org_id::text || '-HO-HYD', v_org_id, 'HO', 'Head Office (Hyderabad)', 'Hyderabad', true),
      (v_org_id::text || '-BR-BLR', v_org_id, 'BLR', 'Tech Hub (Bangalore)', 'Bangalore', true),
      (v_org_id::text || '-BR-DXB', v_org_id, 'DXB', 'Cross-Border Hub (Dubai)', 'Dubai', true)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO public.org_members (org_id, user_id, email, role_tier, assigned_branch_id, status)
    VALUES (v_org_id, v_user_id, pg_catalog.coalesce(v_user_email, 'admin@workspace.internal'), 1, 'all', 'active')
    RETURNING role_tier, assigned_branch_id INTO v_role_tier, v_assigned_branch;
  END IF;

  SELECT pg_catalog.jsonb_agg(
    pg_catalog.jsonb_build_object(
      'id', id,
      'email', email,
      'role_tier', role_tier,
      'assigned_branch_id', assigned_branch_id,
      'status', status,
      'created_at', created_at
    ) ORDER BY role_tier ASC, created_at ASC
  ) INTO v_members
  FROM public.org_members
  WHERE org_id = v_org_id AND status != 'revoked';

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'org_id', v_org_id,
    'org_name', pg_catalog.coalesce(v_org_name, 'ZestFlow Enterprise'),
    'role_tier', v_role_tier,
    'assigned_branch_id', v_assigned_branch,
    'members', pg_catalog.coalesce(v_members, '[]'::jsonb)
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rbac_invite_member(
  p_email TEXT,
  p_role_tier INTEGER,
  p_assigned_branch_id TEXT DEFAULT 'all'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id UUID;
  v_caller_member RECORD;
  v_org_id UUID;
  v_new_member RECORD;
  v_tier INTEGER;
  v_clean_email TEXT;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT m.*, o.status AS org_status INTO v_caller_member
  FROM public.org_members m
  JOIN public.organizations o ON o.id = m.org_id
  WHERE m.user_id = v_caller_id AND m.status = 'active'
  ORDER BY m.role_tier ASC, m.created_at ASC
  LIMIT 1;

  IF v_caller_member.id IS NULL OR v_caller_member.role_tier != 1 THEN
    RAISE EXCEPTION 'Permission denied: Only Tier 1 Super-Admin can invite team members' USING ERRCODE = '42501';
  END IF;

  IF v_caller_member.org_status = 'suspended' THEN
    RAISE EXCEPTION 'Organization workspace is suspended' USING ERRCODE = '42501';
  END IF;

  v_clean_email := pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(p_email, '')));
  IF v_clean_email = '' OR v_clean_email NOT LIKE '%@%.%' THEN
    RAISE EXCEPTION 'Invalid member email address';
  END IF;

  v_org_id := v_caller_member.org_id;
  v_tier := pg_catalog.least(pg_catalog.greatest(pg_catalog.coalesce(p_role_tier, 3), 1), 3);

  INSERT INTO public.org_members (org_id, email, role_tier, assigned_branch_id, status, updated_at)
  VALUES (v_org_id, v_clean_email, v_tier, pg_catalog.coalesce(p_assigned_branch_id, 'all'), 'active', pg_catalog.now())
  ON CONFLICT (org_id, email) DO UPDATE
  SET role_tier = EXCLUDED.role_tier,
      assigned_branch_id = EXCLUDED.assigned_branch_id,
      status = 'active',
      updated_at = pg_catalog.now()
  RETURNING * INTO v_new_member;

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'member', pg_catalog.jsonb_build_object(
      'id', v_new_member.id,
      'email', v_new_member.email,
      'role_tier', v_new_member.role_tier,
      'assigned_branch_id', v_new_member.assigned_branch_id,
      'status', v_new_member.status
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.rbac_revoke_member(p_email TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_id UUID;
  v_caller_member RECORD;
  v_target_email TEXT;
BEGIN
  v_caller_id := auth.uid();
  IF v_caller_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  SELECT m.*, o.status AS org_status INTO v_caller_member
  FROM public.org_members m
  JOIN public.organizations o ON o.id = m.org_id
  WHERE m.user_id = v_caller_id AND m.status = 'active'
  ORDER BY m.role_tier ASC, m.created_at ASC
  LIMIT 1;

  IF v_caller_member.id IS NULL OR v_caller_member.role_tier != 1 THEN
    RAISE EXCEPTION 'Permission denied: Only Tier 1 Super-Admin can revoke members' USING ERRCODE = '42501';
  END IF;

  IF v_caller_member.org_status = 'suspended' THEN
    RAISE EXCEPTION 'Organization workspace is suspended' USING ERRCODE = '42501';
  END IF;

  v_target_email := pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(p_email, '')));
  IF v_target_email = pg_catalog.lower(pg_catalog.btrim(v_caller_member.email)) THEN
    RAISE EXCEPTION 'Cannot revoke your own Super-Admin account';
  END IF;

  UPDATE public.org_members
  SET status = 'revoked', updated_at = pg_catalog.now()
  WHERE org_id = v_caller_member.org_id AND pg_catalog.lower(email) = v_target_email;

  RETURN pg_catalog.jsonb_build_object('success', true, 'email', v_target_email);
END;
$$;

-- 6. Hardened Tier 0 Platform Control Plane RPCs (SET search_path = '')
CREATE OR REPLACE FUNCTION public.platform_get_my_access_context()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_is_platform_owner BOOLEAN := false;
  v_server_role TEXT := 'staff';
  v_role_tier INTEGER := 3;
  v_member RECORD;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  v_user_email := pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(auth.jwt() ->> 'email', '')));
  v_is_platform_owner := public.is_platform_owner();

  IF v_is_platform_owner THEN
    v_server_role := 'super_admin';
    v_role_tier := 0;
    IF v_user_email != '' THEN
      UPDATE public.platform_owners
      SET user_id = v_user_id
      WHERE pg_catalog.lower(email) = v_user_email AND (user_id IS NULL OR user_id != v_user_id);
    END IF;
  END IF;

  SELECT m.*, o.name AS org_name, o.status AS org_status, o.warning_message,
         o.suspended_at, o.plan_tier, o.owner_email
  INTO v_member
  FROM public.org_members m
  JOIN public.organizations o ON o.id = m.org_id
  WHERE (m.user_id = v_user_id OR (v_user_email != '' AND pg_catalog.lower(m.email) = v_user_email))
    AND m.status = 'active'
  ORDER BY m.role_tier ASC, m.created_at ASC
  LIMIT 1;

  IF v_member.id IS NOT NULL THEN
    IF NOT v_is_platform_owner THEN
      IF v_member.role_tier = 1 THEN
        v_server_role := 'org_admin';
        v_role_tier := 1;
      ELSIF v_member.role_tier = 2 THEN
        v_server_role := 'branch_manager';
        v_role_tier := 2;
      ELSE
        v_server_role := 'staff';
        v_role_tier := 3;
      END IF;
    END IF;

    RETURN pg_catalog.jsonb_build_object(
      'success', true,
      'email', v_user_email,
      'is_platform_owner', v_is_platform_owner,
      'server_role', v_server_role,
      'role_tier', v_role_tier,
      'org_id', v_member.org_id,
      'org_name', pg_catalog.coalesce(v_member.org_name, 'ZestFlow Enterprise'),
      'org_status', pg_catalog.coalesce(v_member.org_status, 'active'),
      'warning_message', v_member.warning_message,
      'suspended_at', v_member.suspended_at,
      'plan_tier', pg_catalog.coalesce(v_member.plan_tier, 'enterprise'),
      'assigned_branch_id', pg_catalog.coalesce(v_member.assigned_branch_id, 'all')
    );
  ELSE
    RETURN pg_catalog.jsonb_build_object(
      'success', true,
      'email', v_user_email,
      'is_platform_owner', v_is_platform_owner,
      'server_role', v_server_role,
      'role_tier', v_role_tier,
      'org_id', NULL,
      'org_name', 'ZestFlow Platform Workspace',
      'org_status', 'active',
      'warning_message', NULL,
      'suspended_at', NULL,
      'plan_tier', 'enterprise',
      'assigned_branch_id', 'all'
    );
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_set_org_status(
  p_org_id UUID,
  p_status TEXT,
  p_warning_message TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_platform_owner() THEN
    RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required' USING ERRCODE = '42501';
  END IF;

  IF p_status NOT IN ('active', 'warning', 'suspended') THEN
    RAISE EXCEPTION 'Invalid status. Must be active, warning, or suspended';
  END IF;

  UPDATE public.organizations
  SET status = p_status,
      warning_message = p_warning_message,
      suspended_at = (CASE WHEN p_status = 'suspended' THEN pg_catalog.timezone('utc', pg_catalog.now()) ELSE NULL END)
  WHERE id = p_org_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization not found';
  END IF;

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'org_id', p_org_id,
    'status', p_status,
    'warning_message', p_warning_message
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_list_organizations()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_orgs JSONB;
BEGIN
  IF NOT public.is_platform_owner() THEN
    RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required' USING ERRCODE = '42501';
  END IF;

  SELECT pg_catalog.jsonb_agg(
    pg_catalog.jsonb_build_object(
      'id', o.id,
      'name', o.name,
      'status', o.status,
      'plan_tier', o.plan_tier,
      'warning_message', o.warning_message,
      'suspended_at', o.suspended_at,
      'owner_email', o.owner_email,
      'created_at', o.created_at,
      'last_backup_at', o.last_backup_at,
      'member_count', (SELECT count(*) FROM public.org_members m WHERE m.org_id = o.id AND m.status != 'revoked'),
      'branch_count', (SELECT count(*) FROM public.branches b WHERE b.org_id = o.id AND b.is_active = true)
    ) ORDER BY o.created_at DESC
  ) INTO v_orgs
  FROM public.organizations o;

  RETURN pg_catalog.coalesce(v_orgs, '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_export_org_backup(p_org_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_caller_email TEXT;
  v_is_platform_owner BOOLEAN;
  v_is_org_admin BOOLEAN;
  v_backup JSONB;
  v_org RECORD;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated' USING ERRCODE = '42501';
  END IF;

  v_caller_email := pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(auth.jwt() ->> 'email', '')));
  v_is_platform_owner := public.is_platform_owner();

  -- Security Fix: strictly require status = 'active' so revoked admins cannot export org backups
  v_is_org_admin := EXISTS (
    SELECT 1 FROM public.org_members
    WHERE org_id = p_org_id
      AND role_tier = 1
      AND status = 'active'
      AND (
        user_id = auth.uid()
        OR (v_caller_email != '' AND pg_catalog.lower(email) = v_caller_email)
      )
  );

  IF NOT (v_is_platform_owner OR v_is_org_admin) THEN
    RAISE EXCEPTION 'Permission denied: Only Platform Owners or active Org Admins can export workspace backups' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_org FROM public.organizations WHERE id = p_org_id;
  IF v_org.id IS NULL THEN
    RAISE EXCEPTION 'Organization not found';
  END IF;

  SELECT pg_catalog.jsonb_build_object(
    'organization', pg_catalog.to_jsonb(v_org),
    'branches', (SELECT pg_catalog.coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(b)), '[]'::jsonb) FROM public.branches b WHERE b.org_id = p_org_id),
    'members', (SELECT pg_catalog.coalesce(pg_catalog.jsonb_agg(pg_catalog.to_jsonb(m)), '[]'::jsonb) FROM public.org_members m WHERE m.org_id = p_org_id),
    'exported_at', pg_catalog.timezone('utc', pg_catalog.now()),
    'exported_by', v_caller_email
  ) INTO v_backup;

  UPDATE public.organizations SET last_backup_at = pg_catalog.timezone('utc', pg_catalog.now()) WHERE id = p_org_id;

  RETURN v_backup;
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_delete_organization(
  p_org_id UUID,
  p_confirm_name TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_org RECORD;
  v_backup JSONB;
BEGIN
  IF NOT public.is_platform_owner() THEN
    RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required to delete organizations' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_org FROM public.organizations WHERE id = p_org_id;
  IF v_org.id IS NULL THEN
    RAISE EXCEPTION 'Organization not found';
  END IF;

  IF pg_catalog.btrim(pg_catalog.lower(v_org.name)) != pg_catalog.btrim(pg_catalog.lower(pg_catalog.coalesce(p_confirm_name, ''))) THEN
    RAISE EXCEPTION 'Confirmation name does not match organization name';
  END IF;

  v_backup := public.platform_export_org_backup(p_org_id);

  INSERT INTO public.org_deletion_backups (org_id, org_name, owner_email, backup_data, deleted_by)
  VALUES (p_org_id, v_org.name, v_org.owner_email, v_backup, auth.uid());

  DELETE FROM public.organizations WHERE id = p_org_id;

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'deleted_org_id', p_org_id,
    'deleted_org_name', v_org.name
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_set_org_plan(
  p_org_id UUID,
  p_plan_tier TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NOT public.is_platform_owner() THEN
    RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required' USING ERRCODE = '42501';
  END IF;

  IF p_plan_tier NOT IN ('starter', 'pro', 'business', 'enterprise') THEN
    RAISE EXCEPTION 'Invalid plan tier. Must be starter, pro, business, or enterprise';
  END IF;

  UPDATE public.organizations
  SET plan_tier = p_plan_tier
  WHERE id = p_org_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Organization not found';
  END IF;

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'org_id', p_org_id,
    'plan_tier', p_plan_tier
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_list_deletion_backups()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_backups JSONB;
BEGIN
  IF NOT public.is_platform_owner() THEN
    RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required' USING ERRCODE = '42501';
  END IF;

  SELECT pg_catalog.jsonb_agg(
    pg_catalog.jsonb_build_object(
      'id', b.id,
      'org_id', b.org_id,
      'org_name', b.org_name,
      'owner_email', b.owner_email,
      'deleted_at', b.deleted_at
    ) ORDER BY b.deleted_at DESC
  ) INTO v_backups
  FROM public.org_deletion_backups b;

  RETURN pg_catalog.coalesce(v_backups, '[]'::jsonb);
END;
$$;

CREATE OR REPLACE FUNCTION public.platform_create_organization(
  p_org_name TEXT,
  p_ceo_email TEXT,
  p_plan_tier TEXT DEFAULT 'enterprise'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_org_id UUID;
  v_clean_email TEXT;
  v_clean_name TEXT;
  v_clean_plan TEXT;
BEGIN
  IF NOT public.is_platform_owner() THEN
    RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required to create organizations' USING ERRCODE = '42501';
  END IF;

  v_clean_name := pg_catalog.btrim(pg_catalog.coalesce(p_org_name, ''));
  v_clean_email := pg_catalog.lower(pg_catalog.btrim(pg_catalog.coalesce(p_ceo_email, '')));
  v_clean_plan := pg_catalog.coalesce(NULLIF(pg_catalog.btrim(p_plan_tier), ''), 'enterprise');

  IF v_clean_name = '' THEN
    RAISE EXCEPTION 'Organization name cannot be empty';
  END IF;
  IF v_clean_email = '' OR v_clean_email NOT LIKE '%@%.%' THEN
    RAISE EXCEPTION 'Invalid CEO email address';
  END IF;
  IF v_clean_plan NOT IN ('starter', 'pro', 'business', 'enterprise') THEN
    RAISE EXCEPTION 'Invalid plan tier';
  END IF;

  INSERT INTO public.organizations (name, status, plan_tier, owner_email)
  VALUES (v_clean_name, 'active', v_clean_plan, v_clean_email)
  RETURNING id INTO v_org_id;

  -- Org-scoped PK id guarantees zero PK collisions across tenants
  INSERT INTO public.branches (id, org_id, code, name, city, is_active)
  VALUES (v_org_id::text || '-HO-MAIN', v_org_id, 'HO-MAIN', 'Head Office', 'Primary HQ', true);

  INSERT INTO public.org_members (org_id, email, role_tier, assigned_branch_id, status)
  VALUES (v_org_id, v_clean_email, 1, 'all', 'active');

  RETURN pg_catalog.jsonb_build_object(
    'success', true,
    'org_id', v_org_id,
    'org_name', v_clean_name,
    'ceo_email', v_clean_email,
    'plan_tier', v_clean_plan
  );
END;
$$;

-- 7. Strict Function Execution Boundaries (REVOKE PUBLIC/anon on ALL SECURITY DEFINER RPCs)
REVOKE ALL ON FUNCTION public.sync_push_invoice_mutation(TEXT, INT, TEXT, JSONB, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_push_invoice_mutation(TEXT, INT, TEXT, JSONB, UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.sync_push_profile_mutation(INT, JSONB, UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_push_profile_mutation(INT, JSONB, UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.sync_pull_changes(BIGINT, INT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.sync_pull_changes(BIGINT, INT) TO authenticated;

REVOKE ALL ON FUNCTION public.export_user_workspace() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.export_user_workspace() TO authenticated;

-- Purge job is strictly backend service_role only (never authenticated client)
REVOKE ALL ON FUNCTION public.purge_expired_tombstones(INT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.purge_expired_tombstones(INT) TO service_role;

REVOKE ALL ON FUNCTION public.append_audit_log(TEXT, TEXT, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.append_audit_log(TEXT, TEXT, TEXT, TEXT, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.verify_audit_chain() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.verify_audit_chain() TO authenticated;

REVOKE ALL ON FUNCTION public.rbac_bootstrap_org() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rbac_bootstrap_org() TO authenticated;

REVOKE ALL ON FUNCTION public.rbac_invite_member(TEXT, INTEGER, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rbac_invite_member(TEXT, INTEGER, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.rbac_revoke_member(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.rbac_revoke_member(TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.platform_get_my_access_context() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_get_my_access_context() TO authenticated;

REVOKE ALL ON FUNCTION public.platform_set_org_status(UUID, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_set_org_status(UUID, TEXT, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.platform_list_organizations() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_list_organizations() TO authenticated;

REVOKE ALL ON FUNCTION public.platform_export_org_backup(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_export_org_backup(UUID) TO authenticated;

REVOKE ALL ON FUNCTION public.platform_delete_organization(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_delete_organization(UUID, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.platform_set_org_plan(UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_set_org_plan(UUID, TEXT) TO authenticated;

REVOKE ALL ON FUNCTION public.platform_list_deletion_backups() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_list_deletion_backups() TO authenticated;

REVOKE ALL ON FUNCTION public.platform_create_organization(TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.platform_create_organization(TEXT, TEXT, TEXT) TO authenticated;
