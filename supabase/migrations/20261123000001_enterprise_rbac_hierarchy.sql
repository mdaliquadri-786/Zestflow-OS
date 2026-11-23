-- ==============================================================================
-- Migration: 20261123000001_enterprise_rbac_hierarchy.sql
-- Description: Server-Enforced Multi-User RBAC (Organizations, Branches, Members)
--              Hierarchical access tiers: Tier 1 (Super-Admin), Tier 2 (Manager), Tier 3 (Staff)
-- ==============================================================================

-- 1. Organizations Table
CREATE TABLE IF NOT EXISTS public.organizations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    owner_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;

-- 2. Branches Table
CREATE TABLE IF NOT EXISTS public.branches (
    id TEXT PRIMARY KEY,
    org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    name TEXT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;

-- 3. Organization Members Table
CREATE TABLE IF NOT EXISTS public.org_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    org_id UUID NOT NULL REFERENCES public.organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    email TEXT NOT NULL,
    role_tier INTEGER NOT NULL CHECK (role_tier BETWEEN 1 AND 3),
    assigned_branch_id TEXT DEFAULT 'all',
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'invited', 'revoked')),
    created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL,
    UNIQUE (org_id, email)
);

ALTER TABLE public.org_members ENABLE ROW LEVEL SECURITY;

-- Indexes for lightning fast lookups
CREATE INDEX IF NOT EXISTS idx_org_members_user_id ON public.org_members(user_id);
CREATE INDEX IF NOT EXISTS idx_org_members_email ON public.org_members(email);
CREATE INDEX IF NOT EXISTS idx_org_members_org_id ON public.org_members(org_id);
CREATE INDEX IF NOT EXISTS idx_branches_org_id ON public.branches(org_id);

-- RLS Policies: Members can read their organization's data
CREATE POLICY "Members view organization"
    ON public.organizations FOR SELECT
    TO authenticated
    USING (
        id IN (SELECT org_id FROM public.org_members WHERE user_id = auth.uid() AND status = 'active')
        OR owner_id = auth.uid()
    );

CREATE POLICY "Members view branches"
    ON public.branches FOR SELECT
    TO authenticated
    USING (
        org_id IN (SELECT org_id FROM public.org_members WHERE user_id = auth.uid() AND status = 'active')
    );

CREATE POLICY "Members view team roster"
    ON public.org_members FOR SELECT
    TO authenticated
    USING (
        org_id IN (SELECT org_id FROM public.org_members WHERE user_id = auth.uid() AND status = 'active')
    );

-- 4. RPC: rbac_bootstrap_org
-- Automatically called upon login to get verified server-enforced role & organization context
CREATE OR REPLACE FUNCTION public.rbac_bootstrap_org()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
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
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Extract caller email from JWT claim
    v_user_email := auth.jwt() ->> 'email';

    -- Check if user is already a member of an organization
    SELECT * INTO v_member 
    FROM public.org_members 
    WHERE (user_id = v_user_id OR (v_user_email IS NOT NULL AND lower(email) = lower(v_user_email)))
      AND status = 'active'
    ORDER BY role_tier ASC, created_at ASC
    LIMIT 1;

    IF v_member.id IS NOT NULL THEN
        -- Re-link user_id if previously invited by email
        IF v_member.user_id IS NULL OR v_member.user_id != v_user_id THEN
            UPDATE public.org_members SET user_id = v_user_id, updated_at = now() WHERE id = v_member.id;
        END IF;

        v_org_id := v_member.org_id;
        v_role_tier := v_member.role_tier;
        v_assigned_branch := coalesce(v_member.assigned_branch_id, 'all');

        SELECT name INTO v_org_name FROM public.organizations WHERE id = v_org_id;
    ELSE
        -- Bootstrap a fresh organization for first-time organization creator
        v_org_name := coalesce(nullif(v_user_email, ''), 'My Workspace') || ' Enterprise';
        
        INSERT INTO public.organizations (name, owner_id)
        VALUES (v_org_name, v_user_id)
        RETURNING id INTO v_org_id;

        -- Create standard enterprise branches
        INSERT INTO public.branches (id, org_id, code, name, is_active)
        VALUES 
            ('HO-HYD', v_org_id, 'HO', 'Head Office (Hyderabad)', true),
            ('BR-BLR', v_org_id, 'BLR', 'Tech Hub (Bangalore)', true),
            ('BR-DXB', v_org_id, 'DXB', 'Cross-Border Hub (Dubai)', true)
        ON CONFLICT (id) DO NOTHING;

        -- Create Super-Admin membership (Tier 1)
        INSERT INTO public.org_members (org_id, user_id, email, role_tier, assigned_branch_id, status)
        VALUES (v_org_id, v_user_id, coalesce(v_user_email, 'admin@workspace.internal'), 1, 'all', 'active')
        RETURNING role_tier, assigned_branch_id INTO v_role_tier, v_assigned_branch;
    END IF;

    -- Fetch active organization roster
    SELECT jsonb_agg(
        jsonb_build_object(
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

    RETURN jsonb_build_object(
        'success', true,
        'org_id', v_org_id,
        'org_name', coalesce(v_org_name, 'ZestFlow Enterprise'),
        'role_tier', v_role_tier,
        'assigned_branch_id', v_assigned_branch,
        'members', coalesce(v_members, '[]'::jsonb)
    );
END;
$$;

-- 5. RPC: rbac_invite_member
-- Only Tier 1 Super-Admin can invite or authorize team members
CREATE OR REPLACE FUNCTION public.rbac_invite_member(
    p_email TEXT,
    p_role_tier INTEGER,
    p_assigned_branch_id TEXT DEFAULT 'all'
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_id UUID;
    v_caller_member RECORD;
    v_org_id UUID;
    v_new_member RECORD;
    v_tier INTEGER;
BEGIN
    v_caller_id := auth.uid();
    IF v_caller_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Verify caller is a Tier 1 Super-Admin
    SELECT * INTO v_caller_member
    FROM public.org_members
    WHERE user_id = v_caller_id AND status = 'active';

    IF v_caller_member.id IS NULL OR v_caller_member.role_tier != 1 THEN
        RAISE EXCEPTION 'Permission denied: Only Tier 1 Super-Admin can invite team members';
    END IF;

    v_org_id := v_caller_member.org_id;
    v_tier := least(greatest(coalesce(p_role_tier, 3), 1), 3);

    -- Insert or update invited member
    INSERT INTO public.org_members (org_id, email, role_tier, assigned_branch_id, status, updated_at)
    VALUES (v_org_id, lower(trim(p_email)), v_tier, coalesce(p_assigned_branch_id, 'all'), 'active', now())
    ON CONFLICT (org_id, email) DO UPDATE
    SET role_tier = EXCLUDED.role_tier,
        assigned_branch_id = EXCLUDED.assigned_branch_id,
        status = 'active',
        updated_at = now()
    RETURNING * INTO v_new_member;

    RETURN jsonb_build_object(
        'success', true,
        'member', jsonb_build_object(
            'id', v_new_member.id,
            'email', v_new_member.email,
            'role_tier', v_new_member.role_tier,
            'assigned_branch_id', v_new_member.assigned_branch_id,
            'status', v_new_member.status
        )
    );
END;
$$;

-- 6. RPC: rbac_revoke_member
-- Tier 1 Super-Admin can revoke membership
CREATE OR REPLACE FUNCTION public.rbac_revoke_member(
    p_email TEXT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth, pg_temp
AS $$
DECLARE
    v_caller_id UUID;
    v_caller_member RECORD;
    v_target_email TEXT;
BEGIN
    v_caller_id := auth.uid();
    IF v_caller_id IS NULL THEN
        RAISE EXCEPTION 'Not authenticated';
    END IF;

    -- Verify caller is a Tier 1 Super-Admin
    SELECT * INTO v_caller_member
    FROM public.org_members
    WHERE user_id = v_caller_id AND status = 'active';

    IF v_caller_member.id IS NULL OR v_caller_member.role_tier != 1 THEN
        RAISE EXCEPTION 'Permission denied: Only Tier 1 Super-Admin can revoke members';
    END IF;

    v_target_email := lower(trim(p_email));

    -- Do not allow revoking oneself if owner
    IF v_target_email = lower(trim(v_caller_member.email)) THEN
        RAISE EXCEPTION 'Cannot revoke your own Super-Admin account';
    END IF;

    UPDATE public.org_members
    SET status = 'revoked', updated_at = now()
    WHERE org_id = v_caller_member.org_id AND lower(email) = v_target_email;

    RETURN jsonb_build_object(
        'success', true,
        'email', v_target_email
    );
END;
$$;

GRANT EXECUTE ON FUNCTION public.rbac_bootstrap_org() TO authenticated;
GRANT EXECUTE ON FUNCTION public.rbac_invite_member(TEXT, INTEGER, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.rbac_revoke_member(TEXT) TO authenticated;
