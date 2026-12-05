  /* ---------- SUPABASE AUTH & GEMINI AI ENGINE ---------- */

  /* ---------- Supabase REST client, session storage & Web Locks synchronization (Batch 4A) ---------- */
  async function supabaseRequest(endpoint, opts) {
    opts = opts || {};
    const url = endpoint.startsWith('http') ? endpoint : (SUPABASE_CONFIG.url + endpoint);
    const headers = Object.assign({
      'apikey': SUPABASE_CONFIG.anonKey
    }, opts.headers || {});
    if (opts.body && typeof opts.body === 'object' && !(typeof FormData !== 'undefined' && opts.body instanceof FormData)) {
      headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(opts.body);
    }
    return zfFetchWithTimeout(url, Object.assign({}, opts, { headers: headers }), 12000);
  }

  function getStoredAuthSession() {
    try {
      const raw = (typeof localStorage !== 'undefined') ? localStorage.getItem('zf_auth_session') : null;
      if (raw) return JSON.parse(raw);
      const oldRaw = (typeof localStorage !== 'undefined') ? localStorage.getItem('zf_auth_user') : null;
      if (oldRaw) {
        const old = JSON.parse(oldRaw);
        if (old && (old.token || old.provider === 'guest')) {
          return {
            access_token: old.token || '',
            refresh_token: old.refresh_token || '',
            expires_at: old.expires_at || (Math.floor(Date.now() / 1000) + 3600),
            provider: old.provider || 'email',
            user: { id: old.id || uid(), email: old.email || '' }
          };
        }
      }
    } catch (e) {}
    return null;
  }

  function setStoredAuthSession(session) {
    try {
      if (typeof localStorage === 'undefined') return;
      if (!session) {
        localStorage.removeItem('zf_auth_session');
        localStorage.removeItem('zf_auth_user');
        return;
      }
      localStorage.setItem('zf_auth_session', JSON.stringify(session));
      localStorage.setItem('zf_auth_user', JSON.stringify({
        email: (session.user && session.user.email) || '',
        id: (session.user && session.user.id) || '',
        token: session.access_token || '',
        refresh_token: session.refresh_token || '',
        provider: session.provider || 'email',
        expires_at: session.expires_at || 0
      }));
    } catch (e) {}
  }

  async function coordinateTokenRefresh() {
    if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
      try {
        return await navigator.locks.request('zf_auth_refresh_lock', { mode: 'exclusive' }, async () => {
          return executeSafeRefresh();
        });
      } catch (lockErr) {
        console.warn('[ZestFlow Auth] Web Locks request failed, attempting leased fallback:', lockErr.message);
      }
    }
    return executeFallbackRefreshWithLease();
  }

  async function executeSafeRefresh() {
    const currentSession = getStoredAuthSession();
    if (!currentSession || !currentSession.refresh_token) {
      return null;
    }
    const nowSec = Math.floor(Date.now() / 1000);
    if (currentSession.expires_at && currentSession.expires_at > (nowSec + 120) && currentSession.access_token) {
      return currentSession;
    }
    if (refreshAttemptCount > 0) {
      return null;
    }
    refreshAttemptCount++;

    try {
      const res = await supabaseRequest('/auth/v1/token?grant_type=refresh_token', {
        method: 'POST',
        body: { refresh_token: currentSession.refresh_token }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.access_token && data.refresh_token) {
          const latestStored = getStoredAuthSession();
          const newExpiresAt = Math.floor(Date.now() / 1000) + (data.expires_in || 3600);
          if (latestStored && latestStored.expires_at && latestStored.expires_at > newExpiresAt) {
            refreshAttemptCount = 0;
            return latestStored;
          }
          const newSession = {
            access_token: data.access_token,
            refresh_token: data.refresh_token,
            expires_at: newExpiresAt,
            provider: currentSession.provider || 'email',
            user: data.user || currentSession.user || null
          };
          setStoredAuthSession(newSession);
          refreshAttemptCount = 0;
          return newSession;
        }
      }
      if (res.status === 400 || res.status === 401) {
        const latestStored = getStoredAuthSession();
        if (latestStored && latestStored.refresh_token !== currentSession.refresh_token && latestStored.expires_at > nowSec) {
          refreshAttemptCount = 0;
          return latestStored;
        }
        console.warn('[ZestFlow Auth] Refresh token revoked or invalid on server. Session expired.');
        setStoredAuthSession(null);
        authState = AUTH_STATES.UNAUTHENTICATED;
        verifiedAuthUser = null;
        applyLayout();
        showBanner();
        toast('Your session has expired. Please sign in again, or continue in offline guest mode.', 'err');
        refreshAttemptCount = 0;
        return null;
      }
      refreshAttemptCount = 0;
      return null;
    } catch (netErr) {
      console.warn('[ZestFlow Auth] Refresh network interruption (' + netErr.message + '). Preserving cached credentials.');
      authNetworkOffline = true;
      refreshAttemptCount = 0;
      return null;
    }
  }

  async function executeFallbackRefreshWithLease() {
    const LEASE_KEY = 'zf_auth_fallback_lease';
    const myLeaseId = uid();
    const now = Date.now();
    try {
      const rawLease = localStorage.getItem(LEASE_KEY);
      if (rawLease) {
        const lease = JSON.parse(rawLease);
        if (lease && lease.expires && lease.expires > now && lease.tabId !== myLeaseId) {
          await new Promise(r => setTimeout(r, 100));
          return getStoredAuthSession();
        }
      }
      localStorage.setItem(LEASE_KEY, JSON.stringify({ tabId: myLeaseId, expires: now + 5000 }));
    } catch (e) {}

    await new Promise(r => setTimeout(r, 50));
    try {
      const rawLease = localStorage.getItem(LEASE_KEY);
      if (rawLease) {
        const lease = JSON.parse(rawLease);
        if (lease && lease.tabId !== myLeaseId && lease.expires > Date.now()) {
          return getStoredAuthSession();
        }
      }
    } catch (e) {}

    try {
      return await executeSafeRefresh();
    } finally {
      try {
        const rawLease = localStorage.getItem(LEASE_KEY);
        if (rawLease) {
          const lease = JSON.parse(rawLease);
          if (lease && lease.tabId === myLeaseId) localStorage.removeItem(LEASE_KEY);
        }
      } catch (e) {}
    }
  }

  function initAuthState() {
    try {
      const searchStr = (typeof window !== 'undefined' && window.location && window.location.search) ? window.location.search : '';
      const hashStr = (typeof window !== 'undefined' && window.location && window.location.hash) ? window.location.hash : '';
      const hasAuthCode = searchStr.includes('code=');
      const hasOauthErr = searchStr.includes('error=') || hashStr.includes('error=');
      const hasTokenInHash = hashStr.includes('access_token=');
      const hasAuthCallback = hasAuthCode || hasOauthErr || hasTokenInHash;

      if (hasAuthCallback) {
        authState = AUTH_STATES.PENDING;
      }

      handleAuthCallbackOnStartup();

      if (hasAuthCallback) {
        return;
      }

      const session = getStoredAuthSession();
      if (!session) {
        const rawUser = (typeof localStorage !== 'undefined') ? localStorage.getItem('zf_auth_user') : null;
        if (rawUser) {
          try {
            const parsed = JSON.parse(rawUser);
            if (parsed.provider === 'guest' || parsed.email === 'guest@zestflow.local') {
              authState = AUTH_STATES.GUEST;
              verifiedAuthUser = null;
              cachedAuthIdentity = parsed;
              return;
            }
          } catch (e) {}
        }
        authState = AUTH_STATES.UNAUTHENTICATED;
        verifiedAuthUser = null;
        cachedAuthIdentity = null;
        return;
      }
      cachedAuthIdentity = session.user || session;
      if (session.provider === 'guest' || (session.user && session.user.email === 'guest@zestflow.local')) {
        authState = AUTH_STATES.GUEST;
        verifiedAuthUser = null;
        return;
      }
      if (session.access_token) {
        authState = AUTH_STATES.PENDING;
        verifiedAuthUser = null;
        const nowSec = Math.floor(Date.now() / 1000);
        if (session.expires_at && session.expires_at < (nowSec + 120) && session.refresh_token) {
          coordinateTokenRefresh().then(fresh => {
            const tok = (fresh && fresh.access_token) || session.access_token;
            verifySessionWithServer(tok);
          }).catch(() => {
            verifySessionWithServer(session.access_token);
          });
        } else {
          verifySessionWithServer(session.access_token);
        }
      } else {
        authState = AUTH_STATES.GUEST;
        verifiedAuthUser = null;
      }
    } catch (e) {
      authState = AUTH_STATES.UNAUTHENTICATED;
      verifiedAuthUser = null;
      cachedAuthIdentity = null;
    }
  }

  async function verifySessionWithServer(token) {
    if (!token) {
      if (authState === AUTH_STATES.PENDING) {
        authState = AUTH_STATES.GUEST;
        authNetworkOffline = false;
        applyLayout();
        showBanner();
      }
      return false;
    }
    try {
      const res = await fetch(SUPABASE_CONFIG.url + '/auth/v1/user', {
        method: 'GET',
        headers: {
          'Authorization': 'Bearer ' + token,
          'apikey': SUPABASE_CONFIG.anonKey
        }
      });
      if (authState === AUTH_STATES.UNAUTHENTICATED) {
        return false;
      }
      if (res.ok) {
        const userData = await res.json();
        if (userData && (userData.id || userData.email)) {
          authState = AUTH_STATES.AUTHENTICATED;
          authNetworkOffline = false;
          verifiedAuthUser = userData;
          // Multi-tenant account isolation: load newly authenticated user's isolated local vault
          if (typeof loadState === 'function') {
            S = loadState(userData.id || userData.email);
          if (typeof recordForensicTelemetry === 'function') recordForensicTelemetry('auth.session.verified', 'supabase_jwt', 200, null, { email: userData.email || '' });
          }
          if (userData && userData.email && (!S.settings.business || !S.settings.business.email)) {
            if (!S.settings.business) S.settings.business = {};
            S.settings.business.email = userData.email;
          }
          if (typeof syncEngine !== 'undefined') {
            if (getActiveStorageMode() === 'cloud') {
              syncEngine.init(userData, token);
            } else {
              syncEngine.userId = userData.id;
              syncEngine.token = token;
              syncEngine.status = getActiveStorageMode() === 'session' ? 'session_only' : 'offline_vault';
              syncEngine.updateUI();
            }
          }
          syncServerRbacContext(token);
          fetchPlatformAccessContext(token);
          applyLayout();
          showBanner();
          if (typeof ui !== 'undefined' && ui && ui.currentPage === 'settings') render();
          if (typeof checkAndTriggerWorkspaceSetup === 'function') {
            checkAndTriggerWorkspaceSetup();
          }
          return true;
        }
      }
      if (res.status === 401 || res.status === 403) {
        const sess = getStoredAuthSession();
        if (sess && sess.refresh_token) {
          const refreshed = await coordinateTokenRefresh();
          if (refreshed && refreshed.access_token && refreshed.access_token !== token) {
            return await verifySessionWithServer(refreshed.access_token);
          }
        }
        if (authState === AUTH_STATES.UNAUTHENTICATED) return false;
        console.warn('[ZestFlow Auth] Supabase session explicitly rejected by server (HTTP ' + res.status + '). Operating as Offline Guest.');
        authState = AUTH_STATES.GUEST;
        authNetworkOffline = false;
        verifiedAuthUser = null;
        applyLayout();
        showBanner();
        if (typeof ui !== 'undefined' && ui && ui.currentPage === 'settings') render();
        toast('Your session has expired or was rejected by server. Operating in offline guest mode.', 'err');
        return false;
      }
      if (authState === AUTH_STATES.UNAUTHENTICATED) return false;
      console.warn('[ZestFlow Auth] Supabase server error (HTTP ' + res.status + '). Retaining pending session in offline mode.');
      authState = AUTH_STATES.PENDING;
      authNetworkOffline = true;
      verifiedAuthUser = null;
      applyLayout();
      showBanner();
      if (typeof ui !== 'undefined' && ui && ui.currentPage === 'settings') render();
      return false;
    } catch (netErr) {
      if (authState === AUTH_STATES.UNAUTHENTICATED) return false;
      console.warn('[ZestFlow Auth] Supabase server unreachable (' + netErr.message + '). Retaining pending session in offline mode.');
      authState = AUTH_STATES.PENDING;
      authNetworkOffline = true;
      verifiedAuthUser = null;
      applyLayout();
      showBanner();
      if (typeof ui !== 'undefined' && ui && ui.currentPage === 'settings') render();
      return false;
    }
  }

  function setGuestAuthState() {
    authState = AUTH_STATES.GUEST;
    authNetworkOffline = false;
    verifiedAuthUser = null;
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('zf_session_active', 'true');
    const guestUser = {
      email: 'guest@zestflow.local',
      id: 'guest_' + uid(),
      provider: 'guest',
      name: 'Guest'
    };
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('zf_auth_user', JSON.stringify(guestUser));
      localStorage.setItem('zf_auth_session', JSON.stringify({
        access_token: '',
        refresh_token: '',
        expires_at: 0,
        provider: 'guest',
        user: guestUser
      }));
    }
    applyLayout();
    showBanner();
  }

  async function logoutAuth() {
    const currentSession = getStoredAuthSession();
    const token = currentSession ? currentSession.access_token : null;
    if (typeof syncEngine !== 'undefined') {
      syncEngine.clearUser();
    }
    const wasSessionMode = getActiveStorageMode() === 'session';
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem('zf_session_active');
      sessionStorage.removeItem('zf_session_vault');
      sessionStorage.removeItem('zf_storage_mode');
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('zf_auth_session');
      localStorage.removeItem('zf_auth_user');
      localStorage.removeItem('zf_onboarded');
    }
    // ALWAYS reset in-memory state S to fresh empty state (multi-tenant account isolation)
    S = migratePayload({});
    authState = AUTH_STATES.UNAUTHENTICATED;
    authNetworkOffline = false;
    verifiedAuthUser = null;
    cachedAuthIdentity = null;
    _platformContext = {
      isPlatformOwner: false,
      serverRole: 'org_admin',
      roleTier: 1,
      orgId: null,
      orgName: 'My Workspace',
      orgStatus: 'active',
      warningMessage: null,
      suspendedAt: null
    };
    if (typeof enforceOrgStatusLockout === 'function') {
      enforceOrgStatusLockout(_platformContext);
    }

    // Reset onboarding and auth state for fresh sign-in presentation
    if (typeof onboardingState !== 'undefined' && onboardingState) {
      onboardingState.step = 1;
      onboardingState.authMode = 'signin';
      onboardingState.drawerOpen = false;
      onboardingState.tourActive = false;
    }
    if (typeof window !== 'undefined' && window.onboardingState) {
      window.onboardingState.step = 1;
      window.onboardingState.authMode = 'signin';
      window.onboardingState.drawerOpen = false;
      window.onboardingState.tourActive = false;
    }
    if (typeof ui !== 'undefined' && ui) {
      ui.onboardStep = 'auth';
      ui.currentPage = 'dashboard';
    }

    // Remove any previous session overlays and force onboardOverlay visible
    if (typeof document !== 'undefined') {
      const susp = document.getElementById('zfOrgSuspendedOverlay');
      if (susp && susp.parentNode) susp.parentNode.removeChild(susp);
      const warn = document.getElementById('zfOrgWarningBanner');
      if (warn && warn.parentNode) warn.parentNode.removeChild(warn);
      const splash = document.getElementById('splashOverlay');
      if (splash) {
        splash.style.display = 'none';
        splash.hidden = true;
        splash.classList.add('hidden');
      }
      const calib = document.getElementById('zfCalibrationOverlay');
      if (calib) {
        calib.style.display = 'none';
        calib.hidden = true;
        calib.classList.add('hidden');
      }

      const ob = document.getElementById('onboardOverlay');
      if (ob) {
        ob.hidden = false;
        ob.classList.remove('hidden');
        ob.style.display = 'block';
        ob.style.opacity = '1';
        ob.style.visibility = 'visible';
        ob.style.pointerEvents = 'auto';
      }
    }

    // Reset URL hash to clean dashboard
    try {
      if (typeof window !== 'undefined' && window.history && window.history.replaceState) {
        window.history.replaceState(null, '', '#/');
      } else if (typeof window !== 'undefined' && window.location) {
        window.location.hash = '#/';
      }
    } catch (_) {}

    render();
    if (token) {
      try {
        const res = await supabaseRequest('/auth/v1/logout?scope=local', {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + token }
        });
        if (res && res.ok) {
          toast('Signed out successfully. Your local invoices remain safe.', 'info');
          return;
        }
      } catch (e) {}
    }
    toast('Signed out on this device. Your local invoices remain safe.', 'info');
  }

  function getAuthBadgeText() {
    if (authState === AUTH_STATES.AUTHENTICATED && verifiedAuthUser) {
      return '● Authenticated (' + (verifiedAuthUser.email || 'Supabase') + ')';
    }
    if (authState === AUTH_STATES.PENDING) {
      return authNetworkOffline ? '◌ Offline (Server Unreachable)' : '◌ Session Verification Pending...';
    }
    if (authState === AUTH_STATES.GUEST) {
      return 'Offline Guest (Local Storage)';
    }
    return 'Unauthenticated';
  }

  function getAuthProviderName() {
    if (verifiedAuthUser) {
      if (verifiedAuthUser.app_metadata && verifiedAuthUser.app_metadata.provider) {
        return verifiedAuthUser.app_metadata.provider;
      }
      if (Array.isArray(verifiedAuthUser.identities) && verifiedAuthUser.identities[0] && verifiedAuthUser.identities[0].provider) {
        return verifiedAuthUser.identities[0].provider;
      }
    }
    const sess = getStoredAuthSession();
    if (sess && sess.provider) return sess.provider;
    return 'email';
  }

  function getAuthDescriptionText() {
    if (authState === AUTH_STATES.AUTHENTICATED && verifiedAuthUser) {
      const prov = getAuthProviderName() === 'google' ? 'Google OAuth' : 'Email & Password';
      return 'Connected via ' + prov + ' with verified server identity (' + (verifiedAuthUser.email || '') + '). Business records remain browser-local.';
    }
    if (authState === AUTH_STATES.PENDING) {
      let pendingProv = '';
      try {
        const sess = getStoredAuthSession();
        if (sess && sess.provider === 'google') pendingProv = ' (Google OAuth)';
        else if (sess && sess.user && sess.user.email) pendingProv = ' (' + sess.user.email + ')';
      } catch (e) {}
      if (authNetworkOffline) {
        return 'Supabase server is currently unreachable' + pendingProv + '. Cached session is preserved. Click Retry Verification when reconnected.';
      }
      return 'Validating cached session' + pendingProv + ' with Supabase Auth server. Access to local records is active while verification completes.';
    }
    if (authState === AUTH_STATES.GUEST) {
      return 'Operating in offline-first mode. All invoices, clients, and settings are stored locally in this browser.';
    }
    return 'No active session. Please sign in or continue as guest to access your workspace.';
  }

  function renderAuthStatusPill() {
    if (authState === AUTH_STATES.AUTHENTICATED) {
      return '<span style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);color:#10b981;font-size:11px;font-weight:700">● Authenticated (Server-Verified)</span>';
    }
    if (authState === AUTH_STATES.PENDING) {
      if (authNetworkOffline) {
        return '<span style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.3);color:#f59e0b;font-size:11px;font-weight:700">◌ Offline (Server Unreachable)</span>';
      }
      return '<span style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.3);color:#f59e0b;font-size:11px;font-weight:700">◌ Verification Pending</span>';
    }
    if (authState === AUTH_STATES.GUEST) {
      return '<span style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:rgba(2,132,199,0.12);border:1px solid rgba(2,132,199,0.3);color:#0284c7;font-size:11px;font-weight:700">Offline Guest</span>';
    }
    return '<span style="display:inline-flex;align-items:center;gap:6px;padding:3px 10px;border-radius:99px;background:rgba(148,163,184,0.12);border:1px solid rgba(148,163,184,0.3);color:#94a3b8;font-size:11px;font-weight:700">' + icon('x', 11) + ' <span>Unauthenticated</span></span>';
  }

  function getActiveUserDisplayName() {
    const isStorageLabel = s => !s || /^(client\s*vault|offline\s*vault|device\s*vault|session\s*vault|cloud\s*vault|guest|vault)$/i.test(s.trim());

    // 1. Check verified authenticated user metadata
    const metaName = (verifiedAuthUser && verifiedAuthUser.user_metadata && (verifiedAuthUser.user_metadata.full_name || verifiedAuthUser.user_metadata.name)) || '';
    if (metaName && !isStorageLabel(metaName)) return metaName.trim();

    // 2. Check authenticated user email
    let email = (verifiedAuthUser && verifiedAuthUser.email) || '';
    if (!email) {
      const sess = getStoredAuthSession();
      email = (sess && sess.user && sess.user.email) || '';
    }
    if (!email && typeof localStorage !== 'undefined') {
      try {
        const rawU = JSON.parse(localStorage.getItem('zf_auth_user') || '{}');
        if (rawU && rawU.email && rawU.email !== 'guest@zestflow.local') email = rawU.email;
        else if (rawU && rawU.name && !isStorageLabel(rawU.name) && rawU.name !== 'Mohammed Ali Quadri' && rawU.name !== 'Enterprise User') return rawU.name.trim();
      } catch (_) {}
    }
    if (email) {
      const localPart = email.split('@')[0] || '';
      const cleaned = localPart.replace(/[0-9]+$/g, '').replace(/[._-]+/g, ' ').trim() || localPart;
      if (cleaned && !isStorageLabel(cleaned)) return cleaned.replace(/\b\w/g, c => c.toUpperCase());
    }

    // 3. Check custom business name (filtering out storage mode labels)
    const customBiz = (S && S.settings && S.settings.business && S.settings.business.name || '').trim();
    if (customBiz && !isStorageLabel(customBiz)) {
      return customBiz;
    }

    // 4. Clean professional fallback (never "Client Vault" or "Offline Vault")
    return (S && S.settings && S.settings.business && S.settings.business.name && !isStorageLabel(S.settings.business.name)) ? S.settings.business.name.trim() : 'My Workspace';
  }

  function getActiveUserInitials() {
    const name = getActiveUserDisplayName();
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    if (parts.length === 1 && parts[0].length >= 2) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0] && parts[0][0] ? parts[0][0].toUpperCase() : 'U');
  }

  /* ---------- ENTERPRISE RBAC MULTI-TIER HIERARCHY & MULTI-BRANCH ENGINE ---------- */
  /* In-memory server-authoritative platform control plane context (Sprint 1) */
  let _platformContext = {
    isPlatformOwner: false,
    serverRole: 'staff',
    roleTier: 3,
    orgId: null,
    orgName: 'ZestFlow Enterprise',
    orgStatus: 'active',
    warningMessage: null,
    suspendedAt: null
  };

  function getPlatformAccessContext() {
    return Object.assign({}, _platformContext);
  }

  function enforceOrgStatusLockout(ctx) {
    if (typeof document === 'undefined') return;
    ctx = ctx || _platformContext || {};
    const isOwner = Boolean(ctx.is_platform_owner || ctx.isPlatformOwner);
    const status = String(ctx.org_status || ctx.orgStatus || 'active').toLowerCase();
    const msg = ctx.warning_message || ctx.warningMessage || '';

    // If active or user is platform owner, remove warning banner and lockout overlay
    if (isOwner || status === 'active') {
      const curBanner = document.getElementById('zfOrgWarningBanner');
      if (curBanner) curBanner.remove();
      const curOverlay = document.getElementById('zfOrgSuspendedOverlay');
      if (curOverlay) curOverlay.remove();
      const appShell = document.getElementById('app') || document.querySelector('.invo-shell');
      if (appShell && appShell.style.display === 'none') {
        appShell.style.display = '';
      }
      return;
    }

    if (status === 'warning') {
      const curOverlay = document.getElementById('zfOrgSuspendedOverlay');
      if (curOverlay) curOverlay.remove();
      const appShell = document.getElementById('app') || document.querySelector('.invo-shell');
      if (appShell && appShell.style.display === 'none') {
        appShell.style.display = '';
      }

      // Render non-blocking amber warning banner #zfOrgWarningBanner
      let banner = document.getElementById('zfOrgWarningBanner');
      const bannerText = msg || 'Account status warning. Please review billing or subscription settings.';
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'zfOrgWarningBanner';
        banner.innerHTML = '<div style="display:flex;align-items:center;gap:8px">' +
          '<svg class="zf-ic i" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>' +
          '<span id="zfOrgWarningBannerText"><strong>Notice:</strong> ' + (typeof esc === 'function' ? esc(bannerText) : bannerText) + '</span>' +
          '</div>' +
          '<button type="button" class="btn sm icon" data-act="dismiss-banner" aria-label="Dismiss" style="background:transparent;border:none;color:inherit;cursor:pointer;display:inline-flex;align-items:center;justify-content:center">' + icon('x', 13) + '</button>';
        document.body.prepend(banner);
      } else {
        const textEl = document.getElementById('zfOrgWarningBannerText');
        if (textEl) textEl.innerHTML = '<strong>Notice:</strong> ' + (typeof esc === 'function' ? esc(bannerText) : bannerText);
        banner.style.display = 'flex';
      }
      return;
    }

    if (status === 'suspended') {
      const curBanner = document.getElementById('zfOrgWarningBanner');
      if (curBanner) curBanner.remove();

      // Hide app shell behind lockout overlay
      const appShell = document.getElementById('app') || document.querySelector('.invo-shell');
      if (appShell) {
        appShell.style.display = 'none';
      }

      // Render full-screen blocking lockout overlay #zfOrgSuspendedOverlay
      let overlay = document.getElementById('zfOrgSuspendedOverlay');
      const suspendedDesc = msg || 'Access to this workspace has been suspended by Platform Administration. Please contact support or your platform owner to restore access.';
      if (!overlay) {
        overlay = document.createElement('div');
        overlay.id = 'zfOrgSuspendedOverlay';
        overlay.innerHTML = '<div class="suspended-card">' +
          '<div class="suspended-icon">' +
            '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>' +
          '</div>' +
          '<div class="suspended-title">Organization Workspace Suspended</div>' +
          '<div class="suspended-desc">' + (typeof esc === 'function' ? esc(suspendedDesc) : suspendedDesc) + '</div>' +
          '<button type="button" class="btn primary" data-act="sign-out" style="width:100%;font-weight:700;padding:10px;cursor:pointer">Sign Out</button>' +
        '</div>';
        document.body.appendChild(overlay);
      } else {
        const descEl = overlay.querySelector('.suspended-desc');
        if (descEl) descEl.textContent = suspendedDesc;
        overlay.style.display = 'flex';
      }
    }
  }

  /* Sprint 2: Role-Adaptive DOM Pruning & Security Scoping Engine */
  function checkRouteRbacAccess(targetPage, silent) {
    const ctx = ((typeof getPlatformAccessContext === 'function') ? getPlatformAccessContext() : _platformContext) || {};
    const isOwner = Boolean(ctx.isPlatformOwner || ctx.is_platform_owner);
    const serverRole = ctx.serverRole || ctx.server_role || (isOwner ? 'super_admin' : 'staff');
    const tier = isOwner ? 0 : (typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 1);

    if (targetPage === 'platform-console' && !isOwner) {
      if (!silent) {
        if (typeof recordForensicTelemetry === 'function') {
          recordForensicTelemetry('rbac.route.denied', 'Blocked unauthorized access to #/platform-console', 403, { route: '#/platform-console', tier: tier }, { redirected: '#/' });
        }
        if (typeof toast === 'function') toast('Access denied: Founder Platform Console requires Tier 0 Platform Owner credentials', 'err');
      }
      return false;
    }

    if (targetPage === 'team' && !(isOwner || serverRole === 'org_admin' || tier <= 1)) {
      if (!silent) {
        if (typeof recordForensicTelemetry === 'function') {
          recordForensicTelemetry('rbac.route.denied', 'Blocked unauthorized access to #/team', 403, { route: '#/team', tier: tier }, { redirected: '#/' });
        }
        if (typeof toast === 'function') toast('Access denied: Team Console requires Organization Admin credentials', 'err');
      }
      return false;
    }
    return true;
  }

  function applyRoleAdaptiveUI() {
    if (typeof document === 'undefined') return;

    const ctx = ((typeof getPlatformAccessContext === 'function') ? getPlatformAccessContext() : _platformContext) || {};
    const isOwner = Boolean(ctx.isPlatformOwner || ctx.is_platform_owner);
    const serverRole = ctx.serverRole || ctx.server_role || (isOwner ? 'super_admin' : 'staff');
    const tier = isOwner ? 0 : (typeof getActiveRbacTier === 'function' ? getActiveRbacTier() : 1);
    const curPage = (typeof ui !== 'undefined' && ui && ui.currentPage) ? ui.currentPage : '';

    // Route Guard for #/platform-console (Tier 0 Founder only)
    if (curPage === 'platform-console' && !isOwner) {
      checkRouteRbacAccess('platform-console', true);
      if (typeof navigate === 'function') navigate('dashboard', { force: true });
      return;
    }

    // Route Guard for #/team (Tier 0 & Tier 1 only)
    if (curPage === 'team' && !(isOwner || serverRole === 'org_admin' || tier <= 1)) {
      checkRouteRbacAccess('team', true);
      if (typeof navigate === 'function') navigate('dashboard', { force: true });
      return;
    }

    // Sidebar & Top-Nav: Platform Console navigation item (Tier 0 only)
    document.querySelectorAll('#nav-platform-console, #cnav-platform-console, #invo-nav-platform-console, [data-page="platform-console"], .nav-platform-console').forEach(el => {
      if (!isOwner) {
        el.style.display = 'none';
      } else {
        el.style.display = '';
      }
    });

    // Sidebar & Top-Nav: Team navigation item (Tier 0 & Tier 1 only)
    const canAccessTeam = isOwner || serverRole === 'org_admin' || tier <= 1;
    document.querySelectorAll('#nav-team, #cnav-team, #invo-nav-team, [data-page="team"], .nav-team').forEach(el => {
      if (!canAccessTeam) {
        el.style.display = 'none';
      } else {
        el.style.display = '';
      }
    });

    // Tier 3 Staff Pruning: remove/hide all destructive and hazardous actions
    if (tier === 3) {
      document.querySelectorAll('[data-act="delete-inv"], [data-act="delete-invoice"], .btn-delete-inv').forEach(el => {
        el.style.display = 'none';
      });
      document.querySelectorAll('[data-act="client-delete"], [data-act="delete-client"]').forEach(el => {
        el.style.display = 'none';
      });
      document.querySelectorAll('#dangerZone, [data-sec="danger"], [data-act="purge-data"], [data-act="reset-all"], [data-act="clear-vault"], [data-act="reset-factory"]').forEach(el => {
        el.style.display = 'none';
      });
    }

    // Tier 2 Branch Manager Pruning: hide Org-Admin-only danger zone and team deletion
    if (tier === 2) {
      document.querySelectorAll('#dangerZone, [data-sec="danger"], [data-act="purge-data"]').forEach(el => {
        el.style.display = 'none';
      });
    }
  }

  async function fetchPlatformAccessContext(accessToken) {
    let token = accessToken;
    if (!token) {
      const sess = getStoredAuthSession();
      token = sess && sess.access_token;
    }
    if (!token) {
      _platformContext = {
        isPlatformOwner: false,
        serverRole: 'org_admin',
        roleTier: 1,
        orgId: null,
        orgName: (S && S.settings && S.settings.business && S.settings.business.name) || 'My Workspace',
        orgStatus: 'active',
        warningMessage: null,
        suspendedAt: null
      };
      enforceOrgStatusLockout(_platformContext);
      applyRoleAdaptiveUI();
      return _platformContext;
    }

    const conf = (typeof getPersistenceConfig === 'function') ? getPersistenceConfig() : (typeof SUPABASE_CONFIG !== 'undefined' ? SUPABASE_CONFIG : null);
    if (!conf || !conf.url) return _platformContext;

    try {
      const fetchFn = (typeof zfFetchWithTimeout === 'function') ? zfFetchWithTimeout : fetch;
      const res = await fetchFn(`${conf.url}/rest/v1/rpc/platform_get_my_access_context`, {
        method: 'POST',
        headers: {
          'apikey': conf.anonKey || '',
          'Authorization': 'Bearer ' + token,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      }, 10000);

      if (res && res.ok) {
        let rawData = await res.json();
        const data = Array.isArray(rawData) ? rawData[0] : rawData;
        if (data && (data.success !== false || data.is_platform_owner !== undefined)) {
          const isOwner = Boolean(data.is_platform_owner);
          const sRole = String(data.server_role || (isOwner ? 'super_admin' : 'staff'));
          let tier = 3;
          if (isOwner || sRole === 'super_admin') {
            tier = 0;
          } else if (sRole === 'org_admin' || data.role_tier === 1) {
            tier = 1;
          } else if (sRole === 'branch_manager' || data.role_tier === 2) {
            tier = 2;
          } else {
            tier = 3;
          }

          _platformContext = {
            isPlatformOwner: isOwner,
            serverRole: sRole,
            roleTier: tier,
            orgId: data.org_id || null,
            orgName: data.org_name || 'ZestFlow Enterprise',
            orgStatus: data.org_status || 'active',
            warningMessage: data.warning_message || null,
            suspendedAt: data.suspended_at || null,
            assignedBranchId: data.assigned_branch_id || 'all'
          };

          if (!S.settings) S.settings = {};
          if (!S.settings.rbac) S.settings.rbac = {};
          S.settings.rbac.serverEnforced = true;
          S.settings.rbac.serverRoleTier = tier;
          S.settings.rbac.activeTier = tier;
          S.settings.rbac.isPlatformOwner = isOwner;
          if (data.assigned_branch_id) {
            S.settings.rbac.assignedBranchId = data.assigned_branch_id;
            if (tier === 3) {
              S.settings.rbac.activeBranchId = data.assigned_branch_id;
            }
          }
          if (data.org_id) S.settings.rbac.orgId = data.org_id;
          if (data.org_name) S.settings.rbac.orgName = data.org_name;

          enforceOrgStatusLockout(_platformContext);
          applyRoleAdaptiveUI();
          if (typeof renderInvowiseTopNav === 'function' && typeof document !== 'undefined') {
            const top = document.getElementById('invoTopNavHost');
            if (top) top.innerHTML = renderInvowiseTopNav();
          }
          if (typeof render === 'function') render();
          if (typeof renderRbacMembersList === 'function') renderRbacMembersList();
          return _platformContext;
        }
      } else {
        const status = res ? res.status : 'Unknown';
        console.warn(`[ZestFlow Platform Control Plane] RPC platform_get_my_access_context returned HTTP ${status}. Ensure migration 20261123000002_platform_control_plane.sql is applied in Supabase.`);
      }
    } catch (err) {
      console.warn('[ZestFlow Control Plane] Unable to reach platform control plane RPC:', err.message);
    }

    enforceOrgStatusLockout(_platformContext);
    applyRoleAdaptiveUI();
    return _platformContext;
  }

  async function syncServerRbacContext(accessToken) {
    if (!accessToken) return null;
    const conf = (typeof getPersistenceConfig === 'function') ? getPersistenceConfig() : (typeof SUPABASE_CONFIG !== 'undefined' ? SUPABASE_CONFIG : null);
    if (!conf || !conf.url) return null;

    try {
      const fetchFn = (typeof zfFetchWithTimeout === 'function') ? zfFetchWithTimeout : fetch;
      const res = await fetchFn(`${conf.url}/rest/v1/rpc/rbac_bootstrap_org`, {
        method: 'POST',
        headers: {
          'apikey': conf.anonKey || '',
          'Authorization': 'Bearer ' + accessToken,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      }, 10000);

      if (res && res.ok) {
        const data = await res.json();
        if (data && (data.success || data.org_id || data.role_tier)) {
          if (!S.settings) S.settings = {};
          if (!S.settings.rbac) S.settings.rbac = {};

          S.settings.rbac.serverEnforced = true;
          S.settings.rbac.serverRoleTier = Number(data.role_tier) || 1;
          S.settings.rbac.activeTier = Number(data.role_tier) || 1;
          S.settings.rbac.assignedBranchId = data.assigned_branch_id || 'all';
          S.settings.rbac.activeBranchId = (data.role_tier === 3 ? (data.assigned_branch_id || 'HO-HYD') : (S.settings.rbac.activeBranchId || 'all'));
          S.settings.rbac.orgId = data.org_id;
          S.settings.rbac.orgName = data.org_name || 'ZestFlow Enterprise';
          S.settings.rbac.members = Array.isArray(data.members) ? data.members : [];

          if (typeof persist === 'function') persist();
          if (typeof renderRbacMembersList === 'function') renderRbacMembersList();
          return data;
        }
      }
    } catch (err) {
      // Graceful offline fallback
    }
    return null;
  }

  function getActiveRbacTier() {
    if (typeof _platformContext !== 'undefined' && _platformContext && _platformContext.isPlatformOwner) {
      return 0;
    }
    if (S && S.settings && S.settings.rbac) {
      if (S.settings.rbac.serverEnforced && S.settings.rbac.serverRoleTier != null) {
        const t = Number(S.settings.rbac.serverRoleTier);
        return t === 0 ? 0 : (t || 1);
      }
      if (S.settings.rbac.activeTier != null) {
        const t = Number(S.settings.rbac.activeTier);
        return t === 0 ? 0 : (t || 1);
      }
    }
    return 1;
  }

  function getRbacRoleMeta(tier) {
    const t = (tier !== undefined && tier !== null) ? Number(tier) : getActiveRbacTier();
    if (t === 0) {
      return { tier: 0, key: 'super_admin', label: 'Platform Super-Admin', iconName: 'shield-check', badge: 'Platform Super-Admin', color: '#f59e0b', desc: 'Tier 0 Platform Control Plane & Global Governance' };
    }
    if (t === 1) {
      return { tier: 1, key: 'org_admin', label: 'Org Admin', iconName: 'shield-check', badge: 'Org Admin', color: '#ff5733', desc: 'Consolidated Overseeing & Full Access' };
    }
    if (t === 2) {
      return { tier: 2, key: 'branch_manager', label: 'Branch Manager', iconName: 'chart', badge: 'Branch Manager', color: '#0284c7', desc: 'Financial Forecasting & Branch Ledgers' };
    }
    return { tier: 3, key: 'staff', label: 'Staff', iconName: 'building', badge: 'Staff', color: '#10b981', desc: 'Outlet Invoicing & Collections' };
  }

  function getActiveBranchId() {
    if (getActiveRbacTier() === 3) {
      return (S && S.settings && S.settings.rbac && S.settings.rbac.assignedBranchId) || 'HO-HYD';
    }
    return (S && S.settings && S.settings.rbac && S.settings.rbac.activeBranchId) || 'all';
  }

  function getActiveBranchName() {
    const bId = getActiveBranchId();
    if (bId === 'all') return 'All Outlets (Consolidated Forecast)';
    const branches = (S && S.settings && S.settings.branches) || [];
    const b = branches.find(x => x.id === bId);
    return b ? b.name : bId;
  }

  function getActiveBranchShortName() {
    const bId = getActiveBranchId();
    if (bId === 'all') return 'Consolidated';
    const branches = (S && S.settings && S.settings.branches) || [];
    const b = branches.find(x => x.id === bId);
    return b ? b.code : bId;
  }

  if (typeof window !== 'undefined') {
    window.getActiveUserDisplayName = getActiveUserDisplayName;
    window.getActiveUserInitials = getActiveUserInitials;
    window.navigate = navigate;
    window.applyLayout = applyLayout;
    window.applyTheme = applyTheme;
    window.render = render;
    window.openWorkspaceSetupDlg = openWorkspaceSetupDlg;
    window.openCmdPalette = openCmdPalette;
    window.filterCmdPalette = filterCmdPalette;
    window.executeCmdAction = executeCmdAction;
    window.computeGstr1Summary = computeGstr1Summary;
    window.exportGstr1Csv = exportGstr1Csv;
    window.openGstSummaryDlg = openGstSummaryDlg;
    window.computeTreasuryMetrics = computeTreasuryMetrics;
    window.computeAuditChecksum = computeAuditChecksum;
    window.generateMultiToneReminder = generateMultiToneReminder;
    window.setRemindTone = setRemindTone;
    window.openRemindModal = openRemindModal;
    window.toSqlInvoicePayload = toSqlInvoicePayload;
    window.zfFetchWithTimeout = zfFetchWithTimeout;
    window.syncServerRbacContext = syncServerRbacContext;
    window.fetchPlatformAccessContext = fetchPlatformAccessContext;
    window.enforceOrgStatusLockout = enforceOrgStatusLockout;
    window.getPlatformAccessContext = getPlatformAccessContext;
    window.checkRouteRbacAccess = checkRouteRbacAccess;
    window.applyRoleAdaptiveUI = applyRoleAdaptiveUI;
    window.supabaseEmailAuth = supabaseEmailAuth;
  }

  async function supabaseEmailAuth(email, password, isSignUp) {
    if (isSignUp) {
      const targetRedirect = encodeURIComponent(window.location.origin + window.location.pathname);
      const res = await supabaseRequest('/auth/v1/signup?redirect_to=' + targetRedirect, {
        method: 'POST',
        body: { email: email, password: password }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || data.message || data.error_description || 'Signup failed');
      if (data.access_token) {
        const authUser = data.user || data;
        const newSession = {
          access_token: data.access_token,
          refresh_token: data.refresh_token || '',
          expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
          provider: 'email',
          user: authUser
        };
        setStoredAuthSession(newSession);
        authState = AUTH_STATES.PENDING;
        verifiedAuthUser = authUser;
        if (typeof loadState === 'function') {
          S = loadState(authUser.id || authUser.email);
        }
        if (authUser && authUser.email && (!S.settings.business || !S.settings.business.email)) {
          if (!S.settings.business) S.settings.business = {};
          S.settings.business.email = authUser.email;
        }
        await verifySessionWithServer(data.access_token);
        return { success: true, confirmed: true, user: authUser };
      }
      authState = AUTH_STATES.UNAUTHENTICATED;
      showAuthMsg('Confirmation link sent! Please check your email to activate your account before signing in.', false);
      toast('Confirmation link sent! Check your inbox.', 'info');
      return { success: true, confirmed: false, user: data };
    } else {
      const res = await supabaseRequest('/auth/v1/token?grant_type=password', {
        method: 'POST',
        body: { email: email, password: password }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error_description || data.msg || data.message || 'Invalid login credentials');
      const authUser = data.user || data;
      const newSession = {
        access_token: data.access_token,
        refresh_token: data.refresh_token || '',
        expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
        provider: 'email',
        user: authUser
      };
      setStoredAuthSession(newSession);
      authState = AUTH_STATES.PENDING;
      verifiedAuthUser = authUser;
      if (typeof loadState === 'function') {
        S = loadState(authUser.id || authUser.email);
      }
      if (authUser && authUser.email && (!S.settings.business || !S.settings.business.email)) {
        if (!S.settings.business) S.settings.business = {};
        S.settings.business.email = authUser.email;
      }
      await verifySessionWithServer(data.access_token);
      return { success: true, confirmed: true, user: authUser };
    }
  }

  /* ---------- RFC 7636 PKCE Google OAuth, Callback Router & Password Recovery (Batch 4B) ---------- */
  async function generatePKCEPair() {
    const bytes = new Uint8Array(64);
    if (typeof window !== 'undefined' && window.crypto && typeof window.crypto.getRandomValues === 'function') {
      window.crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 64; i++) bytes[i] = Math.floor(Math.random() * 256);
    }
    let bin = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    const verifier = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    
    if (typeof window !== 'undefined' && window.crypto && window.crypto.subtle && typeof window.crypto.subtle.digest === 'function') {
      const encoder = new TextEncoder();
      const hashBuf = await window.crypto.subtle.digest('SHA-256', encoder.encode(verifier));
      const hashBytes = new Uint8Array(hashBuf);
      let hashBin = '';
      for (let i = 0; i < hashBytes.byteLength; i++) {
        hashBin += String.fromCharCode(hashBytes[i]);
      }
      const challenge = btoa(hashBin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return { verifier, challenge };
    }
    return { verifier, challenge: verifier };
  }

  function sanitizeAuthCallbackUrl() {
    if (typeof window === 'undefined' || !window.location || !window.history || !window.history.replaceState) return;
    try {
      const url = new URL(window.location.href);
      const authParams = [
        'code', 'error', 'error_code', 'error_description',
        'access_token', 'refresh_token', 'type', 'expires_in',
        'token_type', 'provider_token'
      ];
      authParams.forEach(p => url.searchParams.delete(p));
      let cleanHash = url.hash || '';
      if (cleanHash && (cleanHash.includes('access_token=') || cleanHash.includes('error='))) {
        cleanHash = '';
      }
      const cleanSearch = url.searchParams.toString();
      const finalUrl = url.pathname + (cleanSearch ? ('?' + cleanSearch) : '') + cleanHash;
      window.history.replaceState(null, '', finalUrl);
    } catch (e) {}
  }

  async function startGooglePKCEFlow() {
    try {
      const pair = await generatePKCEPair();
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('zf_pkce_verifier', pair.verifier);
        sessionStorage.setItem('zf_pkce_ts', String(Date.now()));
      }
      const targetUrl = window.location.origin + window.location.pathname;
      const authUrl = SUPABASE_CONFIG.url + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(targetUrl) + '&code_challenge=' + encodeURIComponent(pair.challenge) + '&code_challenge_method=S256';
      window.location.href = authUrl;
    } catch (err) {
      console.error('[ZestFlow Auth] Failed to initialize PKCE Google flow:', err.message);
      toast('Unable to start Google sign-in. Please try email sign-in.', 'err');
    }
  }

  function supabaseGoogleOAuth() {
    startGooglePKCEFlow();
  }

  async function requestPasswordRecovery(email) {
    email = String(email || '').trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      toast('Please enter a valid email address to reset password.', 'err');
      return false;
    }
    const targetRedirect = window.location.origin + window.location.pathname;
    try {
      if (typeof sessionStorage !== 'undefined') {
        sessionStorage.setItem('zf_recovery_intent', JSON.stringify({ email: email, initiatedAt: Date.now() }));
      }
      const res = await supabaseRequest('/auth/v1/recover?redirect_to=' + encodeURIComponent(targetRedirect), {
        method: 'POST',
        body: { email: email }
      });
      if (res.ok) {
        toast('Password reset email sent! Please check your inbox.', 'info');
        return true;
      }
      const data = await res.json().catch(() => ({}));
      toast(data.msg || data.message || 'Unable to send recovery email. Try again later.', 'err');
      return false;
    } catch (netErr) {
      toast('Network unavailable. Could not send password recovery email.', 'err');
      return false;
    }
  }

  function openPasswordResetModal(email) {
    const dlg = $('#passwordResetDlg');
    if (dlg) {
      const lbl = $('#resetEmailLabel');
      if (lbl) lbl.textContent = email || 'your account';
      const errBox = $('#resetErrorMsg');
      if (errBox) { errBox.style.display = 'none'; errBox.textContent = ''; }
      const p1 = $('#newPassInput'); if (p1) p1.value = '';
      const p2 = $('#confirmPassInput'); if (p2) p2.value = '';
      openDialogSmooth(dlg);
    }
  }

  function closePasswordResetModal() {
    const dlg = $('#passwordResetDlg');
    if (dlg) closeDialogSmooth(dlg);
    recoveryContext = null;
  }

  async function updatePasswordWithRecoverySession(newPassword) {
    if (!recoveryContext || !recoveryContext.token || !recoveryContext.active) {
      toast('No active password recovery session. Please request a new link.', 'err');
      return false;
    }
    if (!newPassword || newPassword.length < 6) {
      const errBox = $('#resetErrorMsg');
      if (errBox) { errBox.style.display = 'block'; errBox.textContent = 'Password must be at least 6 characters.'; }
      return false;
    }
    try {
      const res = await supabaseRequest('/auth/v1/user', {
        method: 'PUT',
        headers: {
          'Authorization': 'Bearer ' + recoveryContext.token
        },
        body: { password: newPassword }
      });
      if (res.ok) {
        const updatedUser = await res.json();
        const savedToken = recoveryContext.token;
        const savedRefresh = recoveryContext.refreshToken;
        closePasswordResetModal();
        if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('zf_recovery_intent');
        
        const newSession = {
          access_token: savedToken,
          refresh_token: savedRefresh || '',
          expires_at: Math.floor(Date.now() / 1000) + 3600,
          provider: 'email',
          user: updatedUser
        };
        setStoredAuthSession(newSession);
        authState = AUTH_STATES.AUTHENTICATED;
        verifiedAuthUser = updatedUser;
        applyLayout();
        showBanner();
        toast('Password updated successfully! You are now signed in.', 'ok');
        return true;
      }
      const data = await res.json().catch(() => ({}));
      const errBox = $('#resetErrorMsg');
      if (errBox) {
        errBox.style.display = 'block';
        errBox.textContent = data.msg || data.message || 'Failed to update password.';
      }
      return false;
    } catch (err) {
      const errBox = $('#resetErrorMsg');
      if (errBox) {
        errBox.style.display = 'block';
        errBox.textContent = 'Network error: could not update password.';
      }
      return false;
    }
  }

  async function retryPendingPKCEExchange() {
    let pending = null;
    try {
      const raw = (typeof sessionStorage !== 'undefined') ? sessionStorage.getItem('zf_pkce_pending') : null;
      if (raw) pending = JSON.parse(raw);
    } catch (e) {}
    if (!pending || !pending.code || !pending.verifier) {
      toast('No pending sign-in to retry.', 'info');
      return false;
    }
    if (Date.now() - (pending.ts || 0) > 300000) {
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('zf_pkce_pending');
      toast('Authorization code expired. Please sign in again.', 'err');
      return false;
    }
    try {
      const res = await supabaseRequest('/auth/v1/token?grant_type=pkce', {
        method: 'POST',
        body: { auth_code: pending.code, code_verifier: pending.verifier }
      });
      if (res.ok) {
        const data = await res.json();
        if (data && data.access_token) {
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.removeItem('zf_pkce_pending');
            sessionStorage.setItem('zf_session_active', 'true');
          }
          const newSession = {
            access_token: data.access_token,
            refresh_token: data.refresh_token || '',
            expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
            provider: 'google',
            user: data.user || null
          };
          setStoredAuthSession(newSession);
          authState = AUTH_STATES.PENDING;
          const verified = await verifySessionWithServer(data.access_token);
          if (verified) {
            toast('Signed in with Google successfully!', 'ok');
            return true;
          }
          return false;
        }
      }
      if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('zf_pkce_pending');
      toast('Authorization code was already used or expired. Please sign in again.', 'err');
      return false;
    } catch (netErr) {
      toast('Network still unavailable. Retaining pending sign-in.', 'err');
      return false;
    }
  }

  function handleAuthCallbackOnStartup() {
    if (currentAuthCallbackPromise) return currentAuthCallbackPromise;
    currentAuthCallbackPromise = (async () => {
      if (typeof window === 'undefined' || !window.location) return;
      try {
        const USP = (typeof URLSearchParams !== 'undefined') ? URLSearchParams : (typeof window !== 'undefined' && window.URLSearchParams ? window.URLSearchParams : null);
        const searchStr = window.location.search || '';
        const rawHash = (window.location.hash && window.location.hash.length > 1) ? window.location.hash.substring(1) : '';
        const urlParams = (USP && searchStr) ? new USP(searchStr) : null;
        const hashParams = (USP && rawHash) ? new USP(rawHash) : null;

        // 1. Check for OAuth errors (e.g. ?error=access_denied)
        const oauthErr = (urlParams && urlParams.get('error')) || (hashParams && hashParams.get('error'));
        const oauthErrDesc = (urlParams && urlParams.get('error_description')) || (hashParams && hashParams.get('error_description'));
        if (oauthErr) {
          sanitizeAuthCallbackUrl();
          console.warn('[ZestFlow Auth] OAuth error callback:', oauthErr, oauthErrDesc);
          if (oauthErr === 'access_denied') {
            toast('Google sign-in was cancelled.', 'info');
          } else {
            toast('Authentication failed: ' + (oauthErrDesc || oauthErr), 'err');
          }
          authState = AUTH_STATES.UNAUTHENTICATED;
          applyLayout();
          showBanner();
          return;
        }

        // 2. Check for Password Recovery callback (type=recovery)
        const typeParam = (urlParams && urlParams.get('type')) || (hashParams && hashParams.get('type'));
        let hasRecoveryIntent = false;
        try {
          hasRecoveryIntent = typeof sessionStorage !== 'undefined' && !!sessionStorage.getItem('zf_recovery_intent');
        } catch (e) {}

        if (typeParam === 'recovery' || (hasRecoveryIntent && hashParams && hashParams.get('access_token'))) {
          const recoveryToken = hashParams ? hashParams.get('access_token') : null;
          const refreshToken = hashParams ? hashParams.get('refresh_token') : '';
          sanitizeAuthCallbackUrl();
          if (recoveryToken) {
            try {
              const verifyRes = await supabaseRequest('/auth/v1/user', {
                method: 'GET',
                headers: { 'Authorization': 'Bearer ' + recoveryToken }
              });
              if (verifyRes.ok) {
                const userData = await verifyRes.json();
                if (userData && (userData.id || userData.email)) {
                  recoveryContext = { token: recoveryToken, refreshToken: refreshToken, user: userData, active: true };
                  openPasswordResetModal(userData.email);
                  return;
                }
              }
            } catch (e) {}
          }
          recoveryContext = null;
          authState = AUTH_STATES.UNAUTHENTICATED;
          applyLayout();
          showBanner();
          toast('Password reset link is invalid or has expired.', 'err');
          return;
        }

        // 3. Check for PKCE Authorization Code (?code=XYZ)
        const authCode = urlParams ? urlParams.get('code') : null;
        if (authCode) {
          const inFlight = (typeof sessionStorage !== 'undefined') ? sessionStorage.getItem('zf_pkce_in_flight') : null;
          if (inFlight === authCode) {
            return;
          }
          if (typeof sessionStorage !== 'undefined') {
            sessionStorage.setItem('zf_pkce_in_flight', authCode);
          }
          const verifier = (typeof sessionStorage !== 'undefined') ? sessionStorage.getItem('zf_pkce_verifier') : null;
          sanitizeAuthCallbackUrl();

          if (!verifier) {
            if (typeof sessionStorage !== 'undefined') sessionStorage.removeItem('zf_pkce_in_flight');
            console.warn('[ZestFlow Auth] PKCE code received but code_verifier missing from sessionStorage.');
            toast('Sign-in verification state was not found. Please try signing in again.', 'err');
            authState = AUTH_STATES.UNAUTHENTICATED;
            applyLayout();
            showBanner();
            return;
          }

          try {
            const exchangeRes = await supabaseRequest('/auth/v1/token?grant_type=pkce', {
              method: 'POST',
              body: { auth_code: authCode, code_verifier: verifier }
            });
            if (exchangeRes.ok) {
              const data = await exchangeRes.json();
              if (data && data.access_token) {
                if (typeof sessionStorage !== 'undefined') {
                  sessionStorage.removeItem('zf_pkce_verifier');
                  sessionStorage.removeItem('zf_pkce_in_flight');
                  sessionStorage.removeItem('zf_pkce_pending');
                  sessionStorage.setItem('zf_session_active', 'true');
                }
                const newSession = {
                  access_token: data.access_token,
                  refresh_token: data.refresh_token || '',
                  expires_at: Math.floor(Date.now() / 1000) + (data.expires_in || 3600),
                  provider: 'google',
                  user: data.user || null
                };
                setStoredAuthSession(newSession);
                authState = AUTH_STATES.PENDING;
                const verified = await verifySessionWithServer(data.access_token);
                if (verified) {
                  toast('Signed in with Google successfully!', 'ok');
                }
                return;
              }
            }
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.removeItem('zf_pkce_verifier');
              sessionStorage.removeItem('zf_pkce_in_flight');
              sessionStorage.removeItem('zf_pkce_pending');
            }
            console.warn('[ZestFlow Auth] PKCE authorization code exchange rejected or expired.');
            toast('Sign-in link expired or already used. Please sign in again.', 'err');
            authState = AUTH_STATES.UNAUTHENTICATED;
            applyLayout();
            showBanner();
          } catch (netErr) {
            console.warn('[ZestFlow Auth] PKCE exchange interrupted by network error:', netErr.message);
            if (typeof sessionStorage !== 'undefined') {
              sessionStorage.setItem('zf_pkce_pending', JSON.stringify({ code: authCode, verifier: verifier, ts: Date.now() }));
              sessionStorage.removeItem('zf_pkce_in_flight');
            }
            authNetworkOffline = true;
            authState = AUTH_STATES.PENDING;
            applyLayout();
            showBanner();
            toast('Network offline during sign-in. Session flow preserved; retry when connected.', 'err');
          }
          return;
        }

        // 4. Backward-compatible implicit token check
        const hashToken = hashParams ? hashParams.get('access_token') : null;
        if (hashToken) {
          sanitizeAuthCallbackUrl();
          if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('zf_session_active', 'true');
          const newSession = {
            access_token: hashToken,
            refresh_token: hashParams.get('refresh_token') || '',
            expires_at: Math.floor(Date.now() / 1000) + (Number(hashParams.get('expires_in')) || 3600),
            provider: 'google',
            user: null
          };
          setStoredAuthSession(newSession);
          authState = AUTH_STATES.PENDING;
          await verifySessionWithServer(hashToken);
        }
      } catch (e) {
        console.warn('[ZestFlow Auth] Callback handling error:', e.message);
      }
    })().finally(() => {
      currentAuthCallbackPromise = null;
    });
    return currentAuthCallbackPromise;
  }

  function saveAuthenticatedUser(email, id, provider, token) {
    const cleanEmail = String(email || '').trim().toLowerCase() || 'user@zestflow.local';
    const rawName = cleanEmail.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    if (typeof sessionStorage !== 'undefined') sessionStorage.setItem('zf_session_active', 'true');
    localStorage.setItem('zf_auth_user', JSON.stringify({
      email: cleanEmail,
      id: id || ('usr_' + uid()),
      provider: provider || 'email',
      name: rawName,
      token: token || ''
    }));
    if (provider === 'guest' || !token) {
      authState = AUTH_STATES.GUEST;
      verifiedAuthUser = null;
    } else {
      authState = AUTH_STATES.PENDING;
      verifySessionWithServer(token);
    }
    if (!S.settings.business.email) S.settings.business.email = cleanEmail;
    if (!S.settings.business.name || S.settings.business.name === 'Mohammed Ali Quadri') {
      S.settings.business.name = rawName;
    }
    persist();
  }

  function showAuthMsg(txt, isErr) {
    const box = $('#authStatusMsg');
    if (box) {
      box.style.display = 'block';
      box.style.background = isErr ? 'rgba(239,68,68,0.12)' : 'rgba(2,132,199,0.12)';
      box.style.border = isErr ? '1px solid rgba(239,68,68,0.4)' : '1px solid rgba(2,132,199,0.4)';
      box.style.color = isErr ? '#ef4444' : '#0284c7';
      box.textContent = txt;
    }
    toast(txt, isErr ? 'err' : 'info');
  }

  function continueAsGuestAuth() {
    setGuestAuthState();
  }

  function openMigrationModal(email, password) {
    pendingMigrationContext = { email: email, password: password };
    const dlg = $('#migrationConsentDlg');
    const targetEl = $('#migrationEmailTarget');
    const errBox = $('#migrationErrorMsg');
    if (targetEl) targetEl.textContent = email;
    if (errBox) {
      errBox.style.display = 'none';
      errBox.textContent = '';
    }
    if (dlg) openDialogSmooth(dlg);
  }

  function closeMigrationModal() {
    pendingMigrationContext = null;
    const dlg = $('#migrationConsentDlg');
    if (dlg) closeDialogSmooth(dlg);
  }

  async function executeLegacyMigration() {
    if (!pendingMigrationContext || !pendingMigrationContext.email || !pendingMigrationContext.password) {
      toast('No active account selected for migration.', 'err');
      return false;
    }
    const { email: em, password: pw } = pendingMigrationContext;
    const btn = $('#btnConfirmMigration');
    const errBox = $('#migrationErrorMsg');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Migrating...';
    }
    if (errBox) {
      errBox.style.display = 'none';
      errBox.textContent = '';
    }

    try {
      const signupRes = await supabaseEmailAuth(em, pw, true);
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Migrate Account';
      }

      if (signupRes && signupRes.success) {
        if (signupRes.confirmed) {
          const session = getStoredAuthSession();
          let verified = false;
          if (session && session.access_token) {
            verified = await verifySessionWithServer(session.access_token);
          }
          if (verified) {
            try {
              const accounts = JSON.parse(localStorage.getItem('zf_local_accounts') || '{}');
              delete accounts[em];
              if (Object.keys(accounts).length > 0) {
                localStorage.setItem('zf_local_accounts', JSON.stringify(accounts));
              } else {
                localStorage.removeItem('zf_local_accounts');
              }
            } catch (e) {}

            closeMigrationModal();
            ui.onboardStep = 'layout';
            render();
            toast('Account migrated successfully! Welcome to ZestFlow.', 'ok');
            return true;
          }
        } else {
          closeMigrationModal();
          showAuthMsg('Migration initiated! A confirmation email has been sent to ' + em + '. Please verify your email before signing in. Your local credentials remain safe.', false);
          toast('Confirmation email sent to ' + em, 'info');
          return true;
        }
      }
    } catch (err) {
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Migrate Account';
      }
      const errMsg = err.message || '';
      console.warn('[ZestFlow Auth] Migration error:', errMsg);
      
      if (errMsg.includes('already registered') || errMsg.includes('user_already_exists') || errMsg.includes('already exists')) {
        if (errBox) {
          errBox.style.display = 'block';
          errBox.textContent = 'A cloud account with this email already exists on Supabase. Please sign in with your cloud password, or use "Forgot?" to reset it.';
        }
      } else if (errMsg.includes('rate limit') || errMsg.includes('over_email_send_rate_limit')) {
        if (errBox) {
          errBox.style.display = 'block';
          errBox.textContent = 'Too many migration attempts. Please wait a few minutes before trying again.';
        }
      } else if (errMsg.includes('Failed to fetch') || errMsg.includes('Network') || errMsg.includes('offline')) {
        if (errBox) {
          errBox.style.display = 'block';
          errBox.textContent = 'Network offline. Your local account remains safe; please try again when connected.';
        }
      } else {
        if (errBox) {
          errBox.style.display = 'block';
          errBox.textContent = errMsg || 'Migration failed. Your local account has not been changed.';
        }
      }
      return false;
    }
  }

  async function generateInvoiceWithGeminiAI(userPrompt) {
    const prompt = 'You are an enterprise invoice creation AI. Convert the user brief into a strict JSON object with fields: "client" (object with "name", "email", "address"), "issue" (YYYY-MM-DD), "due" (YYYY-MM-DD), "currency" (USD, INR, EUR, GBP, SAR, AED), "items" (array of objects with "desc", "qty", "rate"), "notes" (string for terms, notes, or watermarks like SAMPLE - DO NOT PAY), "taxRate" (number or string like 10 or 18). If the brief asks for a fake, sample, or test invoice, provide professional synthetic dummy data and ensure math balances. Return ONLY valid JSON, no markdown.\n\nBrief: ' + userPrompt;
    const models = ['gemini-1.5-flash', 'gemini-1.5-flash-8b', 'gemini-2.0-flash'];
    const apiKey = ((S.settings.business && S.settings.business.geminiKey) || GEMINI_CONFIG.key || '').trim();
    if (apiKey && (apiKey.startsWith('AIza') || apiKey.startsWith('AQ.'))) {
      for (const m of models) {
        try {
          const url = 'https://generativelanguage.googleapis.com/v1beta/models/' + m + ':generateContent?key=' + apiKey;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
          });
          if (!res.ok) continue;
          const data = await res.json();
          const rawText = data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts[0].text;
          if (!rawText) continue;
          const cleanJSON = rawText.replace(/```json|```/g, '').trim();
          const parsed = JSON.parse(cleanJSON);
          if (parsed && typeof parsed === 'object') return parsed;
        } catch(err) {
          // try next model in fallback list
        }
      }
    }

    // High-Precision NLP Fallback Parser (Robust against conversational & test prompts)
    const text = String(userPrompt || '').trim();
    const isSample = /fake|sample|test|mock|fictional|dummy/i.test(text);

    // 1. Client Name Extraction
    let clientName = '';
    const directFor = text.match(/\bfor\s+([A-Z][a-zA-Z0-9\s&.,-]+?)(?=[,.\n]|\s+(?:at|@|with|\$|₹|€|£|SAR|AED|Rs\.?|\d)|$)/i);
    if (directFor && directFor[1] && !/^(?:me|an\s+app|see\s+if|testing)/i.test(directFor[1].trim())) {
      clientName = directFor[1].trim();
    }
    if (!clientName) {
      const likeMatch = text.match(/(?:like|named|called|company\s+name(?:\s+like|\s+as|\s+is)?)\s+['"]?([A-Z][a-zA-Z0-9\s&.,-]+?)['"]?(?=[,.\n]|\s+(?:a\s+fake|and|with|to|for|at|email))/i);
      if (likeMatch && likeMatch[1]) {
        clientName = likeMatch[1].trim();
      }
    }
    if (!clientName) {
      const forMatch = text.match(/(?:bill\s+to|invoice\s+for|client(?:\s+name)?(?:\s+is)?)\s+['"]?([A-Z][a-zA-Z0-9\s&.,-]+?)['"]?(?=[,.\n]|\s+(?:with|for|at|amount|due|\$|₹|€|£|\d))/i);
      if (forMatch && forMatch[1] && !/^(?:me|an\s+app|see\s+if|testing)/i.test(forMatch[1].trim())) {
        clientName = forMatch[1].trim();
      }
    }
    if (!clientName) {
      clientName = isSample ? 'Acme Testing Corp' : 'Client from Brief';
    }

    // 2. Client Email Extraction
    let email = '';
    const emailMatch = text.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      email = emailMatch[1];
    } else if (/@example\.com/i.test(text)) {
      email = 'billing@example.com';
    } else if (isSample) {
      email = 'accounts@acmetesting.example.com';
    }

    // 3. Client Address Extraction
    let address = '';
    if (/fake\s+address|sample\s+address|made-up\s+address/i.test(text)) {
      address = '100 Fictional Blvd, Suite 400, Mock City, CA 94016';
    }

    // 4. Notes / Watermark Extraction
    let notes = '';
    const doubleQuoteNote = text.match(/"([^"]*(?:SAMPLE|DO NOT PAY|TEST)[^"]*)"/i);
    const singleQuoteNote = text.match(/'([^'\n]*(?:SAMPLE|DO NOT PAY|TEST)[^'\n]*)'/i);
    if (doubleQuoteNote && doubleQuoteNote[1]) {
      notes = doubleQuoteNote[1].trim();
    } else if (singleQuoteNote && singleQuoteNote[1]) {
      notes = singleQuoteNote[1].trim();
    } else if (/\bSAMPLE\s*-\s*DO\s*NOT\s*PAY\b/i.test(text)) {
      notes = 'SAMPLE - DO NOT PAY';
    } else if (isSample) {
      notes = 'SAMPLE - DO NOT PAY · Fictional test document for system verification';
    }

    // 5. Currency Extraction
    let cur = (S && S.settings && S.settings.defaults && S.settings.defaults.currency) || 'INR';
    if (/₹|\bINR\b|\brupees?\b|\brs\.?\b/i.test(text)) cur = 'INR';
    else if (/\bSAR\b|\briyals?\b|ر\.س/i.test(text)) cur = 'SAR';
    else if (/\bAED\b|\bdirhams?\b|د\.إ/i.test(text)) cur = 'AED';
    else if (/€|\bEUR\b/i.test(text)) cur = 'EUR';
    else if (/£|\bGBP\b/i.test(text)) cur = 'GBP';
    else if (/\$|\bUSD\b/i.test(text)) cur = 'USD';

    // 6. Items Generation or Extraction
    let items = [];
    const randomItemsMatch = !text.match(/(?:at|@|[$₹€£]|SAR|AED|Rs|EUR|USD|GBP)\s*\d+/i) && text.match(/(?:list\s+of\s+)?(\d+)\s*(?:or\s*(\d+))?\s*(?:random\s+)?items/i);
    if (randomItemsMatch || (isSample && !text.match(/(\d+)\s*(?:hours?|hrs?|units?|items?)\s*(?:at|@)\s*[$₹€£]?\d+/i))) {
      const count = randomItemsMatch ? (parseInt(randomItemsMatch[2] || randomItemsMatch[1], 10) || 5) : 5;
      const sampleCatalogue = [
        { desc: 'Automated QA & Unit Test Pipeline Verification', qty: '1', rate: '450.00' },
        { desc: 'Mock API Gateway Integration Testing', qty: '2', rate: '175.00' },
        { desc: 'Performance Stress & Calculations Benchmark', qty: '4', rate: '85.00' },
        { desc: 'Synthetic Ledger Compliance Audit', qty: '1', rate: '320.00' },
        { desc: 'End-to-End Regression Test Suite Validation', qty: '1', rate: '210.00' }
      ];
      items = sampleCatalogue.slice(0, Math.min(count, 5));
    } else {
      const lines = text.split(/[\n;]+/).map(s => s.trim()).filter(Boolean);
      lines.forEach(line => {
        const qm = line.match(/\b(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|shifts?|units?|items?|days?|x)\b/i);
        const rm = line.match(/(?:[$₹€£]|@\s*|\bat\s+|\bSAR\s+|\bAED\s+|\bRs\.?\s+|\bINR\s+|\bEUR\s+|\bUSD\s+|\bGBP\s+)(\d+(?:,\d{3})*(?:\.\d+)?)/i);
        if (qm || rm) {
          const qtyVal = qm ? qm[1] : '1';
          const rateVal = rm ? rm[1].replace(/,/g, '') : '1200';
          let descVal = line
            .replace(/\bfor\s+([A-Z][a-zA-Z0-9\s&.,-]+?)(?=[,.\n]|\s+(?:at|@|with|\$|₹|€|£|SAR|AED|Rs\.?|\d)|$)/i, '')
            .replace(/(?:[$₹€£]|@\s*|\bat\s+|\bSAR\s+|\bAED\s+|\bRs\.?\s+|\bINR\s+|\bEUR\s+|\bUSD\s+|\bGBP\s+)\d+(?:,\d{3})*(?:\.\d+)?(?:\/\w+)?(?:\s+each)?/gi, '')
            .replace(/\b\d+\s*(?:hours?|hrs?|shifts?|units?|items?|days?|x)\b/gi, '')
            .replace(/^[-*•\s]+/, '').trim();
          items.push({
            desc: descVal || 'Professional Service',
            qty: qtyVal,
            rate: rateVal
          });
        }
      });
      if (!items.length) {
        items.push({ desc: 'Custom Professional Services', qty: '1', rate: '1200.00' });
      }
    }

    // 7. Tax Rate Extraction
    let taxRate = '0';
    if (/tax/i.test(text)) {
      const taxMatch = text.match(/(\d+(?:\.\d+)?)\s*%\s*(?:tax|gst|vat)/i) || text.match(/(?:tax|gst|vat)\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*%/i);
      taxRate = taxMatch ? taxMatch[1] : (cur === 'INR' ? '18' : '10');
    }

    return {
      client: { name: clientName, email: email, address: address },
      currency: cur,
      items: items,
      notes: notes,
      taxRate: taxRate,
      isSample: isSample,
      _isFallback: true
    };
  }

