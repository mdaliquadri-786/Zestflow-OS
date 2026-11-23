-- ==============================================================================
-- Migration: 20261123000002_platform_control_plane.sql
-- Description: Tier 0 Platform Control Plane, Kill-Switch Lockout & Organization Governance
--              Includes Genesis Platform Owner seed, kill-switch status, org deletion backups,
--              and 7 server-authoritative platform management RPCs.
-- ==============================================================================

-- 1. Platform Owners Table (Tier 0 Master Authority)
CREATE TABLE IF NOT EXISTS public.platform_owners (
    email TEXT PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.platform_owners ENABLE ROW LEVEL SECURITY;

-- Seed Genesis Platform Owner
INSERT INTO public.platform_owners (email, notes)
VALUES ('superduperadmin.zestflowos@gmail.com', 'Genesis Tier 0 Platform Super-Admin')
ON CONFLICT (email) DO UPDATE SET notes = EXCLUDED.notes;

-- 2. Enhance Organizations with Kill-Switch & Governance Columns
ALTER TABLE public.organizations 
    ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'warning', 'suspended')),
    ADD COLUMN IF NOT EXISTS warning_message TEXT,
    ADD COLUMN IF NOT EXISTS suspended_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS plan_tier TEXT NOT NULL DEFAULT 'enterprise',
    ADD COLUMN IF NOT EXISTS owner_email TEXT,
    ADD COLUMN IF NOT EXISTS last_backup_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_organizations_status ON public.organizations(status);

-- 3. Org Deletion Backups Table (Safety Vault for Decommissioned Workspaces)
CREATE TABLE IF NOT EXISTS public.org_deletion_backups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL,
    org_name TEXT NOT NULL,
    owner_email TEXT,
    backup_data JSONB NOT NULL,
    deleted_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.org_deletion_backups ENABLE ROW LEVEL SECURITY;

-- RLS: Platform Owners can read and manage platform control plane
CREATE POLICY "Platform owners view platform_owners"
    ON public.platform_owners FOR SELECT
    TO authenticated
    USING (
        email = lower(auth.jwt() ->> 'email')
        OR user_id = auth.uid()
    );

CREATE POLICY "Platform owners view deletion backups"
    ON public.org_deletion_backups FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM public.platform_owners 
            WHERE email = lower(auth.jwt() ->> 'email') OR user_id = auth.uid()
        )
    );

-- ==============================================================================
-- 7 PLATFORM CONTROL PLANE RPCs
-- ==============================================================================

-- RPC 1: platform_get_my_access_context()
-- Authoritative, non-forgeable role & kill-switch status resolution
CREATE OR REPLACE FUNCTION public.platform_get_my_access_context()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_user_id UUID;
    v_user_email TEXT;
    v_is_platform_owner BOOLEAN := false;
    v_server_role TEXT := 'staff';
    v_role_tier INTEGER := 3;
    v_org RECORD;
    v_member RECORD;
BEGIN
    v_user_id := auth.uid();
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    v_user_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));

    -- 1. Check if user is a Tier 0 Platform Owner
    IF EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_user_email OR user_id = v_user_id
    ) THEN
        v_is_platform_owner := true;
        v_server_role := 'super_admin';
        v_role_tier := 0;

        -- Update user_id linkage if missing
        UPDATE public.platform_owners 
        SET user_id = v_user_id 
        WHERE lower(email) = v_user_email AND (user_id IS NULL OR user_id != v_user_id);
    END IF;

    -- 2. Look up user's active organization membership
    SELECT m.*, o.name AS org_name, o.status AS org_status, o.warning_message, 
           o.suspended_at, o.plan_tier, o.owner_email
    INTO v_member
    FROM public.org_members m
    JOIN public.organizations o ON o.id = m.org_id
    WHERE (m.user_id = v_user_id OR (v_user_email != '' AND lower(m.email) = v_user_email))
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

        RETURN jsonb_build_object(
            'success', true,
            'email', v_user_email,
            'is_platform_owner', v_is_platform_owner,
            'server_role', v_server_role,
            'role_tier', v_role_tier,
            'org_id', v_member.org_id,
            'org_name', coalesce(v_member.org_name, 'ZestFlow Enterprise'),
            'org_status', coalesce(v_member.org_status, 'active'),
            'warning_message', v_member.warning_message,
            'suspended_at', v_member.suspended_at,
            'plan_tier', coalesce(v_member.plan_tier, 'enterprise'),
            'assigned_branch_id', coalesce(v_member.assigned_branch_id, 'all')
        );
    ELSE
        -- Fallback for unlinked platform owner or initial creator
        RETURN jsonb_build_object(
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

-- RPC 2: platform_set_org_status(p_org_id, p_status, p_warning_message)
-- Tier 0 kill-switch: activate, warn, or suspend a tenant organization
CREATE OR REPLACE FUNCTION public.platform_set_org_status(
    p_org_id UUID,
    p_status TEXT,
    p_warning_message TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_email TEXT;
BEGIN
    v_caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
    IF NOT EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_caller_email OR user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required';
    END IF;

    IF p_status NOT IN ('active', 'warning', 'suspended') THEN
        RAISE EXCEPTION 'Invalid status. Must be active, warning, or suspended';
    END IF;

    UPDATE public.organizations
    SET status = p_status,
        warning_message = p_warning_message,
        suspended_at = (CASE WHEN p_status = 'suspended' THEN timezone('utc'::text, now()) ELSE NULL END)
    WHERE id = p_org_id;

    RETURN jsonb_build_object(
        'success', true,
        'org_id', p_org_id,
        'status', p_status,
        'warning_message', p_warning_message
    );
END;
$$;

-- RPC 3: platform_list_organizations()
-- Tier 0 tenant directory oversight
CREATE OR REPLACE FUNCTION public.platform_list_organizations()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_email TEXT;
    v_orgs JSONB;
BEGIN
    v_caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
    IF NOT EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_caller_email OR user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required';
    END IF;

    SELECT jsonb_agg(
        jsonb_build_object(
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

    RETURN coalesce(v_orgs, '[]'::jsonb);
END;
$$;

-- RPC 4: platform_export_org_backup(p_org_id)
-- Deterministic full export of organization data before deletion or for auditing
CREATE OR REPLACE FUNCTION public.platform_export_org_backup(
    p_org_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_email TEXT;
    v_is_platform_owner BOOLEAN;
    v_is_org_admin BOOLEAN;
    v_backup JSONB;
    v_org RECORD;
BEGIN
    v_caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
    
    v_is_platform_owner := EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_caller_email OR user_id = auth.uid()
    );

    v_is_org_admin := EXISTS (
        SELECT 1 FROM public.org_members 
        WHERE org_id = p_org_id AND role_tier = 1 AND (user_id = auth.uid() OR lower(email) = v_caller_email)
    );

    IF NOT (v_is_platform_owner OR v_is_org_admin) THEN
        RAISE EXCEPTION 'Permission denied: Only Platform Owners or Org Admins can export workspace backups';
    END IF;

    SELECT * INTO v_org FROM public.organizations WHERE id = p_org_id;
    IF v_org.id IS NULL THEN
        RAISE EXCEPTION 'Organization not found';
    END IF;

    SELECT jsonb_build_object(
        'organization', to_jsonb(v_org),
        'branches', (SELECT coalesce(jsonb_agg(to_jsonb(b)), '[]'::jsonb) FROM public.branches b WHERE b.org_id = p_org_id),
        'members', (SELECT coalesce(jsonb_agg(to_jsonb(m)), '[]'::jsonb) FROM public.org_members m WHERE m.org_id = p_org_id),
        'exported_at', timezone('utc'::text, now()),
        'exported_by', v_caller_email
    ) INTO v_backup;

    UPDATE public.organizations SET last_backup_at = timezone('utc'::text, now()) WHERE id = p_org_id;

    RETURN v_backup;
END;
$$;

-- RPC 5: platform_delete_organization(p_org_id, p_confirm_name)
-- Tier 0 decommissioning with mandatory snapshot retention
CREATE OR REPLACE FUNCTION public.platform_delete_organization(
    p_org_id UUID,
    p_confirm_name TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_email TEXT;
    v_org RECORD;
    v_backup JSONB;
BEGIN
    v_caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
    IF NOT EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_caller_email OR user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required to delete organizations';
    END IF;

    SELECT * INTO v_org FROM public.organizations WHERE id = p_org_id;
    IF v_org.id IS NULL THEN
        RAISE EXCEPTION 'Organization not found';
    END IF;

    IF trim(lower(v_org.name)) != trim(lower(p_confirm_name)) THEN
        RAISE EXCEPTION 'Confirmation name does not match organization name';
    END IF;

    -- Take atomic backup before deletion
    v_backup := public.platform_export_org_backup(p_org_id);

    INSERT INTO public.org_deletion_backups (org_id, org_name, owner_email, backup_data, deleted_by)
    VALUES (p_org_id, v_org.name, v_org.owner_email, v_backup, auth.uid());

    -- Delete organization (cascades to branches, members)
    DELETE FROM public.organizations WHERE id = p_org_id;

    RETURN jsonb_build_object(
        'success', true,
        'deleted_org_id', p_org_id,
        'deleted_org_name', v_org.name
    );
END;
$$;

-- RPC 6: platform_set_org_plan(p_org_id, p_plan_tier)
-- Tier 0 subscription & plan tier adjustment
CREATE OR REPLACE FUNCTION public.platform_set_org_plan(
    p_org_id UUID,
    p_plan_tier TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_email TEXT;
BEGIN
    v_caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
    IF NOT EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_caller_email OR user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required';
    END IF;

    UPDATE public.organizations
    SET plan_tier = p_plan_tier
    WHERE id = p_org_id;

    RETURN jsonb_build_object(
        'success', true,
        'org_id', p_org_id,
        'plan_tier', p_plan_tier
    );
END;
$$;

-- RPC 7: platform_list_deletion_backups()
-- Tier 0 oversight of decommissioned workspace archives
CREATE OR REPLACE FUNCTION public.platform_list_deletion_backups()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_email TEXT;
    v_backups JSONB;
BEGIN
    v_caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
    IF NOT EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_caller_email OR user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required';
    END IF;

    SELECT jsonb_agg(
        jsonb_build_object(
            'id', b.id,
            'org_id', b.org_id,
            'org_name', b.org_name,
            'owner_email', b.owner_email,
            'deleted_at', b.deleted_at
        ) ORDER BY b.deleted_at DESC
    ) INTO v_backups
    FROM public.org_deletion_backups b;

    RETURN coalesce(v_backups, '[]'::jsonb);
END;
$$;

-- RPC 8: platform_create_organization(p_org_name, p_ceo_email, p_plan_tier)
-- Tier 0 creation of a new client organization with CEO owner
CREATE OR REPLACE FUNCTION public.platform_create_organization(
    p_org_name TEXT,
    p_ceo_email TEXT,
    p_plan_tier TEXT DEFAULT 'enterprise'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_email TEXT;
    v_org_id UUID;
    v_clean_email TEXT;
    v_clean_name TEXT;
    v_branch_id TEXT := 'HO-MAIN';
BEGIN
    v_caller_email := lower(trim(coalesce(auth.jwt() ->> 'email', '')));
    IF NOT EXISTS (
        SELECT 1 FROM public.platform_owners 
        WHERE lower(email) = v_caller_email OR user_id = auth.uid()
    ) THEN
        RAISE EXCEPTION 'Permission denied: Tier 0 Platform Owner authority required to create organizations';
    END IF;

    v_clean_name := trim(p_org_name);
    v_clean_email := lower(trim(p_ceo_email));

    IF v_clean_name = '' THEN
        RAISE EXCEPTION 'Organization name cannot be empty';
    END IF;
    IF v_clean_email = '' OR v_clean_email NOT LIKE '%@%.%' THEN
        RAISE EXCEPTION 'Invalid CEO email address';
    END IF;

    -- Create Organization
    INSERT INTO public.organizations (name, status, plan_tier, owner_email)
    VALUES (v_clean_name, 'active', coalesce(p_plan_tier, 'enterprise'), v_clean_email)
    RETURNING id INTO v_org_id;

    -- Create Default Head Office Branch
    INSERT INTO public.branches (org_id, code, name, city, is_active)
    VALUES (v_org_id, v_branch_id, 'Head Office', 'Primary HQ', true);

    -- Create Org Admin (CEO) Member
    INSERT INTO public.org_members (org_id, email, role_tier, assigned_branch_id, status)
    VALUES (v_org_id, v_clean_email, 1, 'all', 'active');

    RETURN jsonb_build_object(
        'success', true,
        'org_id', v_org_id,
        'org_name', v_clean_name,
        'ceo_email', v_clean_email,
        'plan_tier', coalesce(p_plan_tier, 'enterprise')
    );
END;
$$;

-- Grant execution to authenticated users
GRANT EXECUTE ON FUNCTION public.platform_get_my_access_context() TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_set_org_status(UUID, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_list_organizations() TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_export_org_backup(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_delete_organization(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_set_org_plan(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_list_deletion_backups() TO authenticated;
GRANT EXECUTE ON FUNCTION public.platform_create_organization(TEXT, TEXT, TEXT) TO authenticated;
