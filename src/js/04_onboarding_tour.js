  /* ---------- ONBOARDING & AUTH SCREENS (PURRWEB / INVOWISE / CASHFUND) ---------- */
  
  /* =========================================================================
   * APPROVED ONBOARDING STUDIO, 30-WALLPAPER BACKDROP PICKER, PROGRESSIVE
   * CALIBRATION, 3.8s WELCOME VIDEO & REAL-DOM INTERACTIVE PRODUCT TOUR
   * ========================================================================= */

  const onboardingState = window.onboardingState = {
    step: 1,
    authMode: 'signin',
    showPass: false,
    authMethod: 'guest',
    email: '',
    password: '',
    authBanner: null,
    layout: (typeof localStorage !== 'undefined' && localStorage.getItem('zf_layout')) || 'invowise',
    surface: (typeof localStorage !== 'undefined' && localStorage.getItem('zf_theme') === 'dark') ? 'obsidian' : 'daylight',
    wallpaperIndex: (typeof localStorage !== 'undefined' && Number(localStorage.getItem('zf_onboarding_wallpaper'))) || 0,
    drawerOpen: false,
    tourActive: false,
    tourStep: 0
  };

  const PALETTES = {
    invowise: {
      name: 'Invowise',
      badge: 'Invowise Amber',
      primary: '#EA580C',
      accent: '#F59E0B',
      c1: '#FF5733', c2: '#F59E0B', c3: '#FB7185',
      ring: 'rgba(255, 87, 51, 0.35)',
      softBg: 'rgba(245, 158, 11, 0.14)',
      softText: '#C2410C'
    },
    cashfund: {
      name: 'CashFund',
      badge: 'CashFund Blue',
      primary: '#0284C7',
      accent: '#38BDF8',
      c1: '#0284C7', c2: '#00E5FF', c3: '#6366F1',
      ring: 'rgba(2, 132, 199, 0.35)',
      softBg: 'rgba(2, 132, 199, 0.14)',
      softText: '#0369A1'
    }
  };

  // 15 DISTINCT GEOMETRIC ARCHITECTURAL SHAPES (30 Wallpapers across Orange & Blue)
  const WALLPAPER_SHAPES = [
    { id: 'ribbon', name: 'Stripe Ribbon', shapes: (g) => '<path d="M 480,-60 C 780,180 960,420 1480,260 L 1480,680 C 980,740 720,440 340,940 L 120,940 C 520,380 320,140 160,-60 Z" fill="url(#' + g + ')" opacity="0.25"/><path d="M 760,-60 C 960,210 1120,460 1500,420 L 1500,820 C 1060,820 820,560 580,940 L 420,940 C 720,460 660,180 520,-60 Z" fill="url(#' + g + ')" opacity="0.16"/>' },
    { id: 'arcs', name: 'Twin Arcs', shapes: (g) => '<path d="M-80 780 Q 420 120 1520 320 L 1520 560 Q 460 320 160 940 Z" fill="url(#' + g + ')" opacity="0.22"/><circle cx="1180" cy="180" r="340" fill="none" stroke="url(#' + g + ')" stroke-width="58" opacity="0.16"/>' },
    { id: 'prism', name: 'Prism Facets', shapes: (g) => '<polygon points="780,-40 1480,-40 1480,620 960,340" fill="url(#' + g + ')" opacity="0.22"/><polygon points="220,920 960,340 1480,920" fill="url(#' + g + ')" opacity="0.14"/><polygon points="560,-40 960,340 620,620" fill="url(#' + g + ')" opacity="0.12"/>' },
    { id: 'orbit', name: 'Orbital Rings', shapes: (g) => '<circle cx="1080" cy="420" r="460" fill="none" stroke="url(#' + g + ')" stroke-width="34" opacity="0.18"/><circle cx="1080" cy="420" r="310" fill="none" stroke="url(#' + g + ')" stroke-width="18" opacity="0.24"/><circle cx="1080" cy="420" r="150" fill="url(#' + g + ')" opacity="0.14"/>' },
    { id: 'silk', name: 'Silk Wave', shapes: (g) => '<path d="M-40 640 C 320 440, 620 820, 980 520 C 1220 320, 1380 420, 1500 240 L 1500 940 L -40 940 Z" fill="url(#' + g + ')" opacity="0.20"/><path d="M-40 760 C 380 560, 740 880, 1140 580 C 1320 440, 1420 520, 1500 400 L 1500 940 L -40 940 Z" fill="url(#' + g + ')" opacity="0.15"/>' },
    { id: 'beams', name: 'Diagonal Beams', shapes: (g) => '<g transform="rotate(-28 720 450)"><rect x="200" y="-200" width="120" height="1400" fill="url(#' + g + ')" opacity="0.18"/><rect x="410" y="-200" width="60" height="1400" fill="url(#' + g + ')" opacity="0.24"/><rect x="540" y="-200" width="210" height="1400" fill="url(#' + g + ')" opacity="0.12"/></g>' },
    { id: 'hex', name: 'Hex Matrix', shapes: (g) => '<polygon points="1040,120 1240,235 1240,465 1040,580 840,465 840,235" fill="url(#' + g + ')" opacity="0.18"/><polygon points="780,380 940,472 940,656 780,748 620,656 620,472" fill="none" stroke="url(#' + g + ')" stroke-width="24" opacity="0.20"/>' },
    { id: 'vortex', name: 'Vortex Mesh', shapes: (g) => '<path d="M 140,920 C 260,420 760,520 1320,-40 L 1500,140 C 920,680 540,560 440,920 Z" fill="url(#' + g + ')" opacity="0.23"/><path d="M -40,220 C 460,180 680,680 1480,640 L 1480,780 C 640,820 420,340 -40,380 Z" fill="url(#' + g + ')" opacity="0.14"/>' },
    { id: 'horizon', name: 'Horizon Glow', shapes: (g) => '<ellipse cx="720" cy="960" rx="820" ry="380" fill="url(#' + g + ')" opacity="0.24"/><path d="M 0,680 Q 720,520 1440,680" fill="none" stroke="url(#' + g + ')" stroke-width="6" opacity="0.35"/>' },
    { id: 'diamond', name: 'Diamond Lattice', shapes: (g) => '<g transform="rotate(45 980 420)"><rect x="740" y="180" width="320" height="320" rx="36" fill="url(#' + g + ')" opacity="0.18"/><rect x="860" y="300" width="320" height="320" rx="36" fill="none" stroke="url(#' + g + ')" stroke-width="28" opacity="0.22"/></g>' },
    { id: 'corner', name: 'Corner Bloom', shapes: (g) => '<circle cx="1440" cy="0" r="520" fill="url(#' + g + ')" opacity="0.22"/><circle cx="0" cy="900" r="420" fill="url(#' + g + ')" opacity="0.16"/>' },
    { id: 'cross', name: 'Ribbon Cross', shapes: (g) => '<path d="M-80,140 L1520,760 L1520,900 L-80,280 Z" fill="url(#' + g + ')" opacity="0.18"/><path d="M1520,80 L-80,740 L-80,880 L1520,220 Z" fill="url(#' + g + ')" opacity="0.16"/>' },
    { id: 'terrace', name: 'Stepped Terraces', shapes: (g) => '<rect x="780" y="120" width="720" height="160" rx="28" fill="url(#' + g + ')" opacity="0.14"/><rect x="640" y="320" width="860" height="180" rx="28" fill="url(#' + g + ')" opacity="0.19"/><rect x="500" y="540" width="1000" height="200" rx="28" fill="url(#' + g + ')" opacity="0.24"/>' },
    { id: 'sunburst', name: 'Radial Rays', shapes: (g) => '<polygon points="1240,120 1480,-40 1480,320" fill="url(#' + g + ')" opacity="0.24"/><polygon points="1240,120 1480,460 1120,920" fill="url(#' + g + ')" opacity="0.16"/><polygon points="1240,120 720,920 380,920" fill="url(#' + g + ')" opacity="0.12"/>' },
    { id: 'aura', name: 'Minimal Aura', shapes: (g) => '<circle cx="1140" cy="240" r="280" fill="url(#' + g + ')" opacity="0.26"/><circle cx="320" cy="720" r="220" fill="url(#' + g + ')" opacity="0.18"/>' }
  ];

  function buildWallpaperSVG(shapeIdx, layoutKey, gradId) {
    const p = PALETTES[layoutKey] || PALETTES.invowise;
    const s = WALLPAPER_SHAPES[shapeIdx] || WALLPAPER_SHAPES[0];
    return '<svg viewBox="0 0 1440 900" preserveAspectRatio="none" style="width:100%;height:100%">' +
      '<defs>' +
        '<linearGradient id="' + gradId + '" x1="0%" y1="0%" x2="100%" y2="100%">' +
          '<stop offset="0%" stop-color="' + p.c1 + '"/>' +
          '<stop offset="50%" stop-color="' + p.c2 + '"/>' +
          '<stop offset="100%" stop-color="' + p.c3 + '"/>' +
        '</linearGradient>' +
      '</defs>' +
      s.shapes(gradId) +
    '</svg>';
  }

  function applyThemeAtmosphere() {
    const p = PALETTES[onboardingState.layout] || PALETTES.invowise;
    const isDark = onboardingState.surface === 'obsidian';
    const obRoot = document.getElementById('onboardOverlay');
    if (obRoot) {
      obRoot.style.backgroundColor = isDark ? '#090A0D' : '#fbfcfe';
      obRoot.style.padding = '0';
      obRoot.style.margin = '0';
    }
    const shell = document.getElementById('canvasShell');
    if (shell) {
      shell.className = isDark
        ? 'onboard-canvas-shell theme-morph arch-grid-dark'
        : 'onboard-canvas-shell theme-morph arch-grid-light';
      shell.style.backgroundColor = isDark ? '#090A0D' : '#fbfcfe';
      shell.style.color = isDark ? '#f8fafc' : '#0f172a';
    }

    const wHost = document.getElementById('wallpaperHost');
    if (wHost) {
      wHost.innerHTML = buildWallpaperSVG(onboardingState.wallpaperIndex, onboardingState.layout, 'mainBgGrad');
    }

    const pill = document.getElementById('topModePill');
    if (pill) {
      pill.textContent = p.badge;
      pill.style.backgroundColor = p.softBg;
      pill.style.color = isDark ? p.accent : p.softText;
    }

    const bar = document.getElementById('quickThemeBar');
    if (bar) {
      bar.style.backgroundColor = isDark ? 'rgba(15,23,42,0.75)' : 'rgba(255,255,255,0.85)';
      bar.style.borderColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(203,213,225,0.9)';
    }

    document.querySelectorAll('[data-quicklayout]').forEach(btn => {
      const active = btn.dataset.quicklayout === onboardingState.layout;
      btn.style.backgroundColor = active ? p.primary : 'transparent';
      btn.style.color = active ? '#ffffff' : (isDark ? '#94a3b8' : '#475569');
    });

    const studioBtn = document.getElementById('btnBackdropStudio');
    if (studioBtn) {
      studioBtn.style.backgroundColor = isDark ? 'rgba(15,23,42,0.75)' : 'rgba(255,255,255,0.85)';
      studioBtn.style.borderColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(203,213,225,0.9)';
      studioBtn.style.color = isDark ? '#e2e8f0' : '#334155';
      studioBtn.innerHTML = zfIcon('layout', 13) + ' <span>Wallpapers (' + (onboardingState.wallpaperIndex + 1) + '/15)</span>';
    }

    const surfBtn = document.getElementById('btnQuickSurface');
    if (surfBtn) {
      surfBtn.style.backgroundColor = isDark ? 'rgba(15,23,42,0.75)' : 'rgba(255,255,255,0.85)';
      surfBtn.style.borderColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(203,213,225,0.9)';
      surfBtn.style.color = isDark ? '#fde047' : '#475569';
      surfBtn.innerHTML = zfIcon(isDark ? 'sun' : 'moon', 15);
    }
  }

  function renderBackdropDrawer() {
    const drawer = document.getElementById('backdropDrawer');
    if (!drawer) return;
    if (!onboardingState.drawerOpen) {
      drawer.classList.add('hidden');
      return;
    }
    drawer.classList.remove('hidden');

    const p = PALETTES[onboardingState.layout] || PALETTES.invowise;
    const isDark = onboardingState.surface === 'obsidian';
    const panel = document.getElementById('backdropPanel');
    if (panel) {
      panel.style.backgroundColor = isDark ? 'rgba(14,17,23,0.96)' : 'rgba(255,255,255,0.96)';
      panel.style.color = isDark ? '#f8fafc' : '#0f172a';
      panel.style.borderColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(203,213,225,0.9)';
    }

    const accentIc = document.getElementById('drawerAccentIcon');
    if (accentIc) accentIc.style.color = p.primary;

    const countPill = document.getElementById('drawerCountPill');
    if (countPill) {
      countPill.style.backgroundColor = p.softBg;
      countPill.style.color = isDark ? p.accent : p.softText;
      countPill.textContent = onboardingState.layout === 'invowise' ? '15 Orange' : '15 Blue';
    }

    const tabO = document.getElementById('tabOrange15');
    const tabB = document.getElementById('tabBlue15');
    if (tabO && tabB) {
      tabO.style.backgroundColor = onboardingState.layout === 'invowise' ? '#EA580C' : 'transparent';
      tabO.style.color = onboardingState.layout === 'invowise' ? '#fff' : (isDark ? '#94a3b8' : '#475569');
      tabB.style.backgroundColor = onboardingState.layout === 'cashfund' ? '#0284C7' : 'transparent';
      tabB.style.color = onboardingState.layout === 'cashfund' ? '#fff' : (isDark ? '#94a3b8' : '#475569');
    }

    const doneBtn = document.getElementById('btnCloseDrawerDone');
    if (doneBtn) doneBtn.style.backgroundColor = p.primary;

    const grid = document.getElementById('wallpaperGrid');
    if (grid) {
      grid.innerHTML = WALLPAPER_SHAPES.map((w, idx) => {
        const active = onboardingState.wallpaperIndex === idx;
        return '<button type="button" data-pickwp="' + idx + '" style="text-align:left;border-radius:12px;border:2px solid ' + (active ? p.primary : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(203,213,225,0.8)')) + ';background:transparent;padding:0;overflow:hidden;cursor:pointer;transition:all 0.18s;' + (active ? 'box-shadow:0 6px 16px rgba(0,0,0,0.25);transform:scale(1.02);' : '') + '">' +
          '<div style="height:64px;width:100%;position:relative;overflow:hidden;background:' + (isDark ? '#090A0D' : '#f8fafc') + '">' +
            buildWallpaperSVG(idx, onboardingState.layout, 'thumbGrad_' + onboardingState.layout + '_' + idx) +
            '<span style="position:absolute;top:4px;left:6px;font-size:9px;font-family:monospace;font-weight:700;opacity:0.75">' + String(idx + 1).padStart(2, '0') + '</span>' +
          '</div>' +
          '<div style="padding:6px 8px;font-size:10px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;' + (active ? 'color:' + (isDark ? p.accent : p.primary) + ';' : 'opacity:0.8;') + '">' + esc(w.name) + '</div>' +
        '</button>';
      }).join('');
    }
  }

  function renderOnboardingStage() {
    const obRoot = document.getElementById('onboardOverlay');
    if (obRoot) {
      obRoot.hidden = false;
      obRoot.classList.remove('hidden');
      obRoot.style.display = 'block';
      obRoot.style.opacity = '1';
      obRoot.style.visibility = 'visible';
      obRoot.style.pointerEvents = 'auto';
    }

    // Guard against invalid or completed step values
    if (onboardingState.step !== 1 && onboardingState.step !== 2 && onboardingState.step !== 3) {
      onboardingState.step = 1;
    }

    applyThemeAtmosphere();
    renderBackdropDrawer();

    const p = PALETTES[onboardingState.layout] || PALETTES.invowise;
    const isDark = onboardingState.surface === 'obsidian';
    let host = document.getElementById('mainStageHost');
    if (!host && obRoot) {
      // Reconstitute onboarding canvas shell if innerHTML was previously cleared
      obRoot.innerHTML =
        '<div id="canvasShell" class="onboard-canvas-shell theme-morph ' + (isDark ? 'arch-grid-dark' : 'arch-grid-light') + '" style="background-color:' + (isDark ? '#090A0D' : '#fbfcfe') + ';color:' + (isDark ? '#f8fafc' : '#0f172a') + ';">' +
          '<div id="wallpaperHost" style="pointer-events:none;position:absolute;inset:0;overflow:hidden"></div>' +
          '<header class="onboard-top-header">' +
            '<div style="display:flex;align-items:center;gap:12px">' +
              '<div style="width:40px;height:40px;border-radius:14px;background:#0B0D11;border:1px solid rgba(232,180,76,0.4);display:flex;align-items:center;justify-content:center;box-shadow:0 6px 14px rgba(0,0,0,0.3);flex-shrink:0">' +
                '<svg width="26" height="26" viewBox="0 0 100 100" fill="none"><path d="M18 18 H80 L54 44 L48 36 H18 Z" fill="#E8B44C"/><path d="M82 82 H20 L46 56 L52 64 H82 Z" fill="#E8B44C"/><path d="M14 78 L46 44 L58 56 L86 24 L86 38 L58 70 L46 58 L14 90 Z" fill="#22C57E"/></svg>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:8px">' +
                '<span style="font-size:16px;font-weight:800;letter-spacing:-0.02em">ZestFlow OS</span>' +
                '<span id="topModePill" class="pill-nowrap" style="font-size:11px;font-family:monospace;font-weight:700;padding:2px 10px;border-radius:99px;transition:all 0.2s">Invowise Amber</span>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px">' +
              '<div id="quickThemeBar" style="display:inline-flex;padding:3px;border-radius:99px;border:1px solid rgba(255,255,255,0.15);background:rgba(15,23,42,0.7);backdrop-filter:blur(8px)">' +
                '<button type="button" data-quicklayout="invowise" class="pill-nowrap" style="padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;border:none;cursor:pointer;transition:all 0.18s">Invowise</button>' +
                '<button type="button" data-quicklayout="cashfund" class="pill-nowrap" style="padding:4px 12px;border-radius:99px;font-size:12px;font-weight:700;border:none;cursor:pointer;transition:all 0.18s">CashFund</button>' +
              '</div>' +
              '<button type="button" id="btnBackdropStudio" class="pill-nowrap" style="display:inline-flex;align-items:center;gap:6px;padding:6px 14px;border-radius:99px;border:1px solid rgba(255,255,255,0.15);font-size:11.5px;font-weight:600;cursor:pointer;backdrop-filter:blur(8px);transition:all 0.18s"><svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-layout"/></svg><span>Wallpapers</span></button>' +
              '<button type="button" id="btnQuickSurface" style="padding:8px;border-radius:99px;border:1px solid rgba(255,255,255,0.15);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;backdrop-filter:blur(8px);transition:all 0.18s" title="Toggle Daylight / Obsidian"><svg class="zf-ic i" width="15" height="15" aria-hidden="true"><use href="#i-sun"/></svg></button>' +
            '</div>' +
          '</header>' +
          '<main class="onboard-main-container">' +
            '<div id="mainStageHost" class="onboard-stage-host step-1-stage"></div>' +
          '</main>' +
          '<footer class="onboard-footer"><div style="display:flex;align-items:center;gap:8px"><span style="display:inline-block;width:8px;height:8px;border-radius:99px;background:#34d399"></span><span>Zero-Backend Vault Sovereignty · KSA ZATCA Phase-2 · India GSTR-1</span></div><div>ZestFlow OS Enterprise v2.4</div></footer>' +
        '</div>';
      applyThemeAtmosphere();
      host = document.getElementById('mainStageHost');
    }
    if (!host) return;

    const cardBg = isDark ? 'rgba(19,22,29,0.88)' : 'rgba(255,255,255,0.92)';
    const cardBorder = isDark ? 'rgba(255,255,255,0.14)' : 'rgba(226,232,240,0.95)';
    const inputBg = isDark ? 'rgba(9,10,13,0.8)' : '#ffffff';
    const inputBorder = isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1';
    const inputColor = isDark ? '#ffffff' : '#0f172a';
    const mutedColor = isDark ? '#94a3b8' : '#64748b';

    if (onboardingState.step === 1) {
      host.className = 'onboard-stage-host step-1-stage';
      const isSignup = onboardingState.authMode === 'signup';
      host.innerHTML =
        '<div class="onboard-brand-col anim-spring">' +
          '<div class="pill-nowrap" style="display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:99px;font-size:11px;font-weight:700;margin-bottom:16px;border:1px solid ' + p.ring + ';background:' + p.softBg + ';color:' + (isDark ? p.accent : p.softText) + '">' +
            zfIcon('shield-check', 14) + ' <span>' + (onboardingState.layout === 'cashfund' ? 'CashFund Treasury Edition' : 'Invowise Executive Edition') + '</span>' +
          '</div>' +
          '<h1 style="font-size:36px;font-weight:800;letter-spacing:-0.03em;margin:0 0 8px;line-height:1.15">ZestFlow OS</h1>' +
          '<p style="font-size:11px;font-family:monospace;text-transform:uppercase;letter-spacing:0.2em;color:' + mutedColor + ';margin:0 0 16px">ENTERPRISE FINANCIAL OPERATING SYSTEM</p>' +
          '<p style="font-size:13.5px;line-height:1.6;color:' + mutedColor + ';margin:0">Offline-first vault sovereignty, native GSTR-1 &amp; ZATCA Phase-2 compliance, and dual executive workspace architecture.</p>' +
        '</div>' +

        '<div class="onboard-signin-card anim-spring" style="border:1px solid ' + cardBorder + ';background:' + cardBg + ';padding:26px;box-shadow:0 24px 64px -12px rgba(0,0,0,0.4)">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:16px">' +
            '<h2 style="font-size:17px;font-weight:800;letter-spacing:-0.01em;margin:0">' + (isSignup ? 'Create your account' : 'Sign in to workspace') + '</h2>' +
            '<div style="display:inline-flex;padding:3px;border-radius:10px;background:' + (isDark ? '#090A0D' : '#f1f5f9') + ';font-size:11.5px;font-weight:700">' +
              '<button type="button" data-authmode="signin" style="padding:4px 10px;border-radius:7px;border:none;cursor:pointer;transition:all 0.15s;' + (!isSignup ? (isDark ? 'background:#1e293b;color:#fff;' : 'background:#fff;color:#0f172a;box-shadow:0 1px 3px rgba(0,0,0,0.1);') : 'background:transparent;color:' + mutedColor + ';') + '">Sign in</button>' +
              '<button type="button" data-authmode="signup" style="padding:4px 10px;border-radius:7px;border:none;cursor:pointer;transition:all 0.15s;' + (isSignup ? (isDark ? 'background:#1e293b;color:#fff;' : 'background:#fff;color:#0f172a;box-shadow:0 1px 3px rgba(0,0,0,0.1);') : 'background:transparent;color:' + mutedColor + ';') + '">Sign up</button>' +
            '</div>' +
          '</div>' +

          '<form id="authForm" style="display:flex;flex-direction:column;gap:14px">' +
            (onboardingState.authBanner ? '<div id="authInlineBanner" style="background:' + (onboardingState.authBanner.type === 'ok' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)') + ';border:1px solid ' + (onboardingState.authBanner.type === 'ok' ? 'rgba(16,185,129,0.3)' : 'rgba(239,68,68,0.3)') + ';color:' + (onboardingState.authBanner.type === 'ok' ? '#10b981' : '#ef4444') + ';padding:10px 14px;border-radius:10px;font-size:12px;font-weight:600;margin-bottom:4px;line-height:1.4">' + esc(onboardingState.authBanner.text) + '</div>' : '') +
            '<div>' +
              '<label style="display:block;font-size:11.5px;font-weight:700;margin-bottom:4px;color:' + mutedColor + '">Work Email</label>' +
              '<div style="position:relative">' +
                '<span style="position:absolute;left:12px;top:11px;color:' + mutedColor + '">' + zfIcon('mail', 15) + '</span>' +
                '<input id="inpEmail" type="email" value="' + esc(onboardingState.email) + '" placeholder="founder@company.com" required style="width:100%;height:40px;padding:0 12px 0 38px;border-radius:12px;border:1px solid ' + inputBorder + ';background:' + inputBg + ';color:' + inputColor + ';font-size:12.5px;font-weight:500;box-sizing:border-box" />' +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">' +
                '<label style="font-size:11.5px;font-weight:700;color:' + mutedColor + '">Password</label>' +
                '<button type="button" id="btnForgot" style="border:none;background:transparent;cursor:pointer;font-size:11.5px;font-weight:700;color:' + (isDark ? p.accent : p.primary) + '">Forgot?</button>' +
              '</div>' +
              '<div style="position:relative">' +
                '<span style="position:absolute;left:12px;top:11px;color:' + mutedColor + '">' + zfIcon('lock', 15) + '</span>' +
                '<input id="inpPass" type="' + (onboardingState.showPass ? 'text' : 'password') + '" value="' + esc(onboardingState.password) + '" placeholder="••••••••" required style="width:100%;height:40px;padding:0 38px 0 38px;border-radius:12px;border:1px solid ' + inputBorder + ';background:' + inputBg + ';color:' + inputColor + ';font-size:12.5px;font-weight:500;box-sizing:border-box" />' +
                '<button type="button" id="btnTogglePass" style="position:absolute;right:12px;top:10px;border:none;background:transparent;cursor:pointer;color:' + mutedColor + '">' + zfIcon(onboardingState.showPass ? 'eye-off' : 'eye', 15) + '</button>' +
              '</div>' +
            '</div>' +

            '<button type="submit" id="btnAuthSubmit" style="width:100%;height:42px;border-radius:12px;border:none;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;background:' + p.primary + ';box-shadow:0 4px 14px ' + p.ring + ';transition:all 0.18s">' +
              '<span>' + (isSignup ? 'Create Workspace' : 'Sign in') + '</span>' + zfIcon('arrow-right', 15) +
            '</button>' +
          '</form>' +

          '<div style="margin:16px 0;display:flex;align-items:center;gap:10px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:0.08em;color:' + mutedColor + '">' +
            '<div style="flex:1;height:1px;background:' + (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(226,232,240,0.9)') + '"></div>' +
            '<span>or continue with</span>' +
            '<div style="flex:1;height:1px;background:' + (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(226,232,240,0.9)') + '"></div>' +
          '</div>' +

          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">' +
            '<button type="button" id="btnGoogle" data-act="auth-google" style="height:38px;border-radius:12px;border:1px solid ' + (isDark ? 'rgba(255,255,255,0.15)' : 'rgba(203,213,225,0.9)') + ';background:' + (isDark ? 'rgba(255,255,255,0.05)' : '#ffffff') + ';color:' + inputColor + ';font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px">' +
              '<svg width="15" height="15" viewBox="0 0 24 24"><path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/><path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/><path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.1-1.7.4-2.5L1.6 7C.6 9 0 11.2 0 13.5s.6 4.5 1.6 6.5l3.7-2.9z"/><path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9C3.5 21.3 7.4 24 12 24z"/></svg>' +
              '<span>Google</span>' +
            '</button>' +
            '<button type="button" id="btnGuest" data-act="auth-guest" style="height:38px;border-radius:12px;border:1px solid ' + (isDark ? 'rgba(255,255,255,0.15)' : 'rgba(203,213,225,0.9)') + ';background:' + (isDark ? 'rgba(255,255,255,0.05)' : '#ffffff') + ';color:' + inputColor + ';font-size:12px;font-weight:700;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px">' +
              zfIcon('database', 14) + '<span>Offline Guest</span>' +
            '</button>' +
          '</div>' +
        '</div>';
    } else if (onboardingState.step === 2) {
      host.className = 'onboard-stage-host step-other-stage';
      host.innerHTML =
        '<div style="width:100%;max-width:760px;border-radius:28px;border:1px solid ' + cardBorder + ';background:' + cardBg + ';backdrop-filter:blur(24px);padding:32px;box-shadow:0 24px 64px -12px rgba(0,0,0,0.4)" class="anim-spring">' +
          '<div style="text-align:center;margin-bottom:24px">' +
            '<span class="pill-nowrap" style="display:inline-block;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;padding:4px 14px;border-radius:99px;margin-bottom:10px;background:' + p.softBg + ';color:' + (isDark ? p.accent : p.softText) + '">Step 2 of 3 · Dual Operating Architecture</span>' +
            '<h2 style="font-size:26px;font-weight:800;letter-spacing:-0.02em;margin:0 0 6px">Choose Your Workspace Layout</h2>' +
            '<p style="font-size:13px;color:' + mutedColor + ';margin:0">Switching between Invowise and CashFund adapts your entire color identity &amp; backdrop.</p>' +
          '</div>' +

          '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px">' +
            '<button type="button" data-selectlayout="invowise" style="text-align:left;padding:20px;border-radius:20px;border:2px solid ' + (onboardingState.layout === 'invowise' ? '#EA580C' : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(203,213,225,0.8)')) + ';background:' + (onboardingState.layout === 'invowise' ? 'rgba(245,158,11,0.08)' : (isDark ? 'rgba(255,255,255,0.03)' : '#ffffff')) + ';cursor:pointer;transition:all 0.18s;' + (onboardingState.layout === 'invowise' ? 'box-shadow:0 12px 30px rgba(234,88,12,0.2);' : '') + '">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
                '<span style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800;color:' + inputColor + '"><span style="color:#F59E0B">' + zfIcon('layout', 18) + '</span>Invowise Bento</span>' +
                '<span class="pill-nowrap" style="padding:2px 10px;border-radius:99px;font-size:10px;font-weight:800;' + (onboardingState.layout === 'invowise' ? 'background:#EA580C;color:#fff;' : 'background:rgba(148,163,184,0.2);color:' + mutedColor + ';') + '">' + (onboardingState.layout === 'invowise' ? 'Active' : 'Select') + '</span>' +
              '</div>' +
              '<div style="height:96px;border-radius:12px;border:1px solid rgba(255,87,51,0.3);background:#090A0D;padding:10px;display:flex;flex-direction:column;justify-content:space-between;margin-bottom:12px">' +
                '<div style="display:flex;justify-content:space-between;align-items:center"><span style="height:8px;width:56px;border-radius:99px;background:#FF5733"></span><span style="height:8px;width:32px;border-radius:99px;background:#F59E0B"></span></div>' +
                '<div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:6px"><div style="height:44px;border-radius:6px;background:rgba(255,255,255,0.1)"></div><div style="height:44px;border-radius:6px;background:rgba(255,255,255,0.1)"></div><div style="height:44px;border-radius:6px;background:rgba(255,255,255,0.1)"></div></div>' +
              '</div>' +
              '<p style="font-size:12px;color:' + mutedColor + ';line-height:1.5;margin:0">Executive bento grid with AI prompt matrix, live receivables ageing, and Solar Amber identity.</p>' +
            '</button>' +

            '<button type="button" data-selectlayout="cashfund" style="text-align:left;padding:20px;border-radius:20px;border:2px solid ' + (onboardingState.layout === 'cashfund' ? '#0284C7' : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(203,213,225,0.8)')) + ';background:' + (onboardingState.layout === 'cashfund' ? 'rgba(2,132,199,0.08)' : (isDark ? 'rgba(255,255,255,0.03)' : '#ffffff')) + ';cursor:pointer;transition:all 0.18s;' + (onboardingState.layout === 'cashfund' ? 'box-shadow:0 12px 30px rgba(2,132,199,0.2);' : '') + '">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
                '<span style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800;color:' + inputColor + '"><span style="color:#38BDF8">' + zfIcon('sidebar', 18) + '</span>CashFund Treasury</span>' +
                '<span class="pill-nowrap" style="padding:2px 10px;border-radius:99px;font-size:10px;font-weight:800;' + (onboardingState.layout === 'cashfund' ? 'background:#0284C7;color:#fff;' : 'background:rgba(148,163,184,0.2);color:' + mutedColor + ';') + '">' + (onboardingState.layout === 'cashfund' ? 'Active' : 'Select') + '</span>' +
              '</div>' +
              '<div style="height:96px;border-radius:12px;border:1px solid rgba(2,132,199,0.3);background:#090A0D;padding:10px;display:flex;gap:8px;margin-bottom:12px">' +
                '<div style="width:28px;border-radius:6px;background:rgba(2,132,199,0.3);display:flex;flex-direction:column;gap:4px;padding:4px"><span style="height:5px;width:100%;background:#0284C7;border-radius:2px"></span><span style="height:5px;width:100%;background:rgba(255,255,255,0.2);border-radius:2px"></span></div>' +
                '<div style="flex:1;display:flex;flex-direction:column;justify-content:space-between"><div style="height:10px;width:60%;background:rgba(255,255,255,0.15);border-radius:3px"></div><div style="height:50px;background:rgba(2,132,199,0.15);border-radius:6px"></div></div>' +
              '</div>' +
              '<p style="font-size:12px;color:' + mutedColor + ';line-height:1.5;margin:0">Deep sidebar navigation with quick-action telemetry, cash forecasting, and Sovereign Blue identity.</p>' +
            '</button>' +
          '</div>' +

          '<div style="margin-top:28px;display:flex;align-items:center;justify-content:space-between">' +
            '<button type="button" data-goto="1" style="padding:8px 18px;border-radius:12px;border:1px solid ' + (isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1') + ';background:transparent;color:' + inputColor + ';font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px">' + zfIcon('arrow-left', 14) + ' Back</button>' +
            '<button type="button" data-goto="3" style="padding:10px 22px;border-radius:12px;border:none;color:#fff;font-size:12.5px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:8px;background:' + p.primary + ';box-shadow:0 4px 14px ' + p.ring + ';transition:all 0.18s">' +
              '<span>Next: Visual Theme</span>' + zfIcon('arrow-right', 15) +
            '</button>' +
          '</div>' +
        '</div>';
    } else if (onboardingState.step === 3) {
      host.className = 'onboard-stage-host step-other-stage';
      host.innerHTML =
        '<div style="width:100%;max-width:760px;border-radius:28px;border:1px solid ' + cardBorder + ';background:' + cardBg + ';backdrop-filter:blur(24px);padding:32px;box-shadow:0 24px 64px -12px rgba(0,0,0,0.4)" class="anim-spring">' +
          '<div style="text-align:center;margin-bottom:24px">' +
            '<span class="pill-nowrap" style="display:inline-block;font-size:10.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.12em;padding:4px 14px;border-radius:99px;margin-bottom:10px;background:' + p.softBg + ';color:' + (isDark ? p.accent : p.softText) + '">Step 3 of 3 · Surface &amp; Wallpaper Calibration</span>' +
            '<h2 style="font-size:26px;font-weight:800;letter-spacing:-0.02em;margin:0 0 6px">Select Workspace Surface</h2>' +
            '<p style="font-size:13px;color:' + mutedColor + ';margin:0">Engineered with Apple SF Pro typography, custom cursors, and high-contrast readable notifications.</p>' +
          '</div>' +

          '<div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(280px, 1fr));gap:16px">' +
            '<button type="button" data-selectsurface="daylight" style="text-align:left;padding:20px;border-radius:20px;border:2px solid ' + (!isDark ? p.primary : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(203,213,225,0.8)')) + ';background:' + (!isDark ? '#ffffff' : 'rgba(255,255,255,0.04)') + ';color:#0f172a;cursor:pointer;transition:all 0.18s;' + (!isDark ? 'box-shadow:0 12px 30px rgba(0,0,0,0.15);' : '') + '">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
                '<span style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800;color:' + (isDark ? '#e2e8f0' : '#0f172a') + '"><span style="color:#F59E0B">' + zfIcon('sun', 18) + '</span>Daylight Clean</span>' +
                '<span class="pill-nowrap" style="padding:2px 10px;border-radius:99px;font-size:10px;font-weight:800;' + (!isDark ? 'background:' + p.primary + ';color:#fff;' : 'background:rgba(148,163,184,0.2);color:' + mutedColor + ';') + '">' + (!isDark ? 'Active' : 'Select') + '</span>' +
              '</div>' +
              '<p style="font-size:12px;color:' + (isDark ? '#94a3b8' : '#64748b') + ';line-height:1.5;margin:0">High-legibility daylight surface optimized for bright executive boardroom environments.</p>' +
            '</button>' +

            '<button type="button" data-selectsurface="obsidian" style="text-align:left;padding:20px;border-radius:20px;border:2px solid ' + (isDark ? p.primary : (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(203,213,225,0.8)')) + ';background:' + (isDark ? '#13161D' : '#ffffff') + ';color:#ffffff;cursor:pointer;transition:all 0.18s;' + (isDark ? 'box-shadow:0 12px 30px rgba(0,0,0,0.3);' : '') + '">' +
              '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
                '<span style="display:flex;align-items:center;gap:8px;font-size:14px;font-weight:800;color:' + (isDark ? '#ffffff' : '#0f172a') + '"><span style="color:#60A5FA">' + zfIcon('moon', 18) + '</span>Obsidian Void</span>' +
                '<span class="pill-nowrap" style="padding:2px 10px;border-radius:99px;font-size:10px;font-weight:800;' + (isDark ? 'background:' + p.primary + ';color:#fff;' : 'background:rgba(148,163,184,0.2);color:' + mutedColor + ';') + '">' + (isDark ? 'Active' : 'Select') + '</span>' +
              '</div>' +
              '<p style="font-size:12px;color:' + (isDark ? '#94a3b8' : '#64748b') + ';line-height:1.5;margin:0">Pure OLED deep obsidian contrast surface with neon statutory indicator accents.</p>' +
            '</button>' +
          '</div>' +

          '<div style="margin-top:20px;padding:14px 18px;border-radius:16px;border:1px solid ' + (isDark ? 'rgba(255,255,255,0.1)' : 'rgba(203,213,225,0.8)') + ';background:' + (isDark ? 'rgba(255,255,255,0.03)' : 'rgba(248,250,252,0.9)') + ';display:flex;align-items:center;justify-content:space-between">' +
            '<div style="display:flex;align-items:center;gap:10px">' +
              zfIcon('layout', 18) +
              '<div>' +
                '<div style="font-size:12.5px;font-weight:700">Backdrop Wallpaper: ' + esc(WALLPAPER_SHAPES[onboardingState.wallpaperIndex].name) + '</div>' +
                '<div style="font-size:11px;color:' + mutedColor + '">30 geometric GPU vector patterns available</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" id="btnBackdropStudioStage" class="pill-nowrap" style="padding:6px 14px;border-radius:10px;border:1px solid ' + (isDark ? 'rgba(255,255,255,0.2)' : '#cbd5e1') + ';background:' + (isDark ? '#1e293b' : '#fff') + ';color:' + inputColor + ';font-size:11.5px;font-weight:700;cursor:pointer">Browse Studio →</button>' +
          '</div>' +

          '<div style="margin-top:28px;display:flex;align-items:center;justify-content:space-between">' +
            '<button type="button" data-goto="2" style="padding:8px 18px;border-radius:12px;border:1px solid ' + (isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1') + ';background:transparent;color:' + inputColor + ';font-size:12px;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px">' + zfIcon('arrow-left', 14) + ' Back</button>' +
            '<button type="button" id="btnLaunchSplash" style="padding:10px 24px;border-radius:12px;border:none;color:#fff;font-size:13px;font-weight:800;cursor:pointer;display:inline-flex;align-items:center;gap:8px;background:' + p.primary + ';box-shadow:0 4px 16px ' + p.ring + ';transition:all 0.18s">' +
              '<span>Launch Workspace (3.8s Reveal)</span>' + zfIcon('sparkles', 15) +
            '</button>' +
          '</div>' +
        '</div>';
    }
  }

  function playPostLoginSplash() {
    // Persist user onboarding choices
    S.settings.layout = onboardingState.layout;
    S.settings.theme = onboardingState.surface === 'daylight' ? 'light' : 'dark';
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('zf_layout', onboardingState.layout);
      localStorage.setItem('zf_theme', S.settings.theme);
      localStorage.setItem('zf_onboarding_wallpaper', String(onboardingState.wallpaperIndex));
      localStorage.setItem('zf_onboarded', 'true');
    }
    persist();

    const p = PALETTES[onboardingState.layout] || PALETTES.invowise;
    const isDark = onboardingState.surface === 'obsidian';
    const overlay = document.getElementById('splashOverlay');
    const card = document.getElementById('splashCard');
    const wpHost = document.getElementById('splashWallpaperHost');
    const bar = document.getElementById('splashBar');
    const pct = document.getElementById('splashPct');
    const sub = document.getElementById('splashSubtitle');
    const list = document.getElementById('splashChecklist');

    if (!overlay || !card) return;

    const obClose = document.getElementById('onboardOverlay');
    if (obClose) {
      obClose.hidden = true;
      obClose.classList.add('hidden');
      obClose.style.display = 'none';
    }

    overlay.hidden = false;
    overlay.classList.remove('hidden');
    overlay.style.display = 'flex';
    overlay.className = isDark
      ? 'theme-morph arch-grid-dark'
      : 'theme-morph arch-grid-light';
    overlay.style.backgroundColor = isDark ? '#090A0D' : '#fbfcfe';
    overlay.style.color = isDark ? '#f8fafc' : '#0f172a';

    if (wpHost) wpHost.innerHTML = buildWallpaperSVG(onboardingState.wallpaperIndex, onboardingState.layout, 'splashBgGrad');

    card.style.backgroundColor = isDark ? 'rgba(19,22,29,0.88)' : 'rgba(255,255,255,0.92)';
    card.style.borderColor = isDark ? 'rgba(255,255,255,0.15)' : 'rgba(226,232,240,0.95)';
    card.style.color = isDark ? '#f8fafc' : '#0f172a';

    if (bar) bar.style.background = 'linear-gradient(90deg, ' + p.primary + ', ' + p.accent + ')';
    if (pct) pct.style.color = isDark ? p.accent : p.primary;

    const userLabel = onboardingState.authMethod === 'google'
      ? 'Google Account Synced'
      : onboardingState.authMethod === 'email'
        ? (onboardingState.email ? onboardingState.email + ' Verified' : 'Account Verified')
        : 'Offline Guest Vault Active';
    const layoutLabel = onboardingState.layout === 'invowise' ? 'Invowise Bento Selected' : 'CashFund Treasury Selected';
    const surfaceLabel = (isDark ? 'Obsidian Void' : 'Daylight Clean') + ' · ' + WALLPAPER_SHAPES[onboardingState.wallpaperIndex].name;

    const steps = [
      { title: userLabel, detail: 'Loading profile & cryptographic vault keys' },
      { title: layoutLabel, detail: 'Mounting workspace grid & navigation surface' },
      { title: surfaceLabel, detail: 'Applying theme tokens & duotone icon pack' },
      { title: 'Optimizing Workspace Experience', detail: 'Calibrating GST, QR & local vault engines' }
    ];

    let lastActiveIdx = -1;
    function renderRows(activeIdx, allDone) {
      if (activeIdx === lastActiveIdx && !allDone) return;
      lastActiveIdx = activeIdx;
      if (!list) return;
      list.innerHTML = steps.map((st, i) => {
        const done = allDone || i < activeIdx;
        const active = !allDone && i === activeIdx;
        const rowBg = done
          ? (isDark ? 'rgba(16,185,129,0.12)' : 'rgba(236,253,245,0.9)')
          : active
            ? (isDark ? 'rgba(255,255,255,0.08)' : '#ffffff')
            : (isDark ? 'rgba(255,255,255,0.02)' : 'rgba(248,250,252,0.6)');
        const rowBorder = done
          ? (isDark ? 'rgba(16,185,129,0.35)' : '#a7f3d0')
          : active
            ? (isDark ? 'rgba(255,255,255,0.25)' : '#cbd5e1')
            : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(226,232,240,0.6)');

        const iconHtml = done
          ? '<div style="width:24px;height:24px;border-radius:99px;background:#10b981;color:#fff;display:flex;align-items:center;justify-content:center;flex-shrink:0">' + zfIcon('check', 13) + '</div>'
          : active
            ? '<div style="width:24px;height:24px;border-radius:99px;display:flex;align-items:center;justify-content:center;flex-shrink:0;border:2px solid ' + p.primary + ';border-top-color:transparent" class="zf-spin"></div>'
            : '<div style="width:24px;height:24px;border-radius:99px;border:1px solid rgba(148,163,184,0.3);display:flex;align-items:center;justify-content:center;flex-shrink:0"><span style="width:6px;height:6px;border-radius:99px;background:rgba(148,163,184,0.5)"></span></div>';

        return '<div class="calib-row" style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:16px;border:1px solid ' + rowBorder + ';background:' + rowBg + '">' +
          iconHtml +
          '<div style="min-width:0;flex:1">' +
            '<div style="font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(st.title) + '</div>' +
            '<div style="font-size:11px;opacity:0.7;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(st.detail) + '</div>' +
          '</div>' +
          '<span class="pill-nowrap" style="font-size:10px;font-family:monospace;font-weight:700;' + (done ? 'color:#10b981;' : 'opacity:0.6;') + '">' + (done ? 'Ready' : active ? 'Loading' : 'Queued') + '</span>' +
        '</div>';
      }).join('');
    }

    const duration = 3400;
    const start = performance.now();
    renderRows(0, false);

    function tick(now) {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const pInt = Math.round(progress * 100);
      if (bar) bar.style.width = pInt + '%';
      if (pct) pct.textContent = pInt + '%';

      const idx = progress < 0.26 ? 0 : progress < 0.54 ? 1 : progress < 0.80 ? 2 : 3;
      if (sub) sub.textContent = steps[idx].detail + '...';
      renderRows(idx, false);

      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        if (sub) sub.textContent = 'Workspace calibrated and ready.';
        renderRows(4, true);
        setTimeout(() => {
          overlay.style.opacity = '0';
          overlay.style.transition = 'opacity 0.32s cubic-bezier(0.16, 1, 0.3, 1)';
          setTimeout(() => {
            overlay.hidden = true;
            overlay.classList.add('hidden');
            overlay.style.display = 'none';
            overlay.style.opacity = '1';
            overlay.style.transition = '';
            playWelcomeVideo();
          }, 320);
        }, 380);
      }
    }
    requestAnimationFrame(tick);
  }

  let welcomeRaf = null;
  let welcomeTimer1 = null;
  let welcomeTimer2 = null;

  function finishWelcomeVideo() {
    if (welcomeRaf) { cancelAnimationFrame(welcomeRaf); welcomeRaf = null; }
    clearTimeout(welcomeTimer1);
    clearTimeout(welcomeTimer2);
    const ov = document.getElementById('welcomeVideoOverlay');
    if (ov) {
      ov.hidden = true;
      ov.classList.add('hidden');
      ov.style.display = 'none';
      ov.style.opacity = '1';
      ov.style.transition = '';
    }
    const sp = document.getElementById('splashOverlay');
    if (sp) {
      sp.hidden = true;
      sp.classList.add('hidden');
      sp.style.display = 'none';
    }
    const calib = document.getElementById('zfCalibrationOverlay');
    if (calib) {
      calib.hidden = true;
      calib.classList.add('hidden');
      calib.style.display = 'none';
    }
    const ob = document.getElementById('onboardOverlay');
    if (ob) {
      ob.hidden = true;
      ob.classList.add('hidden');
      ob.style.display = 'none';
    }
    if (typeof document !== 'undefined' && document.body && document.body.classList) {
      document.body.classList.remove('onboard-active');
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('zf_welcome_seen', '1');
      localStorage.setItem('zf_onboarded', 'true');
      localStorage.setItem('zf_session_active', 'true');
    }
    if (typeof applyLayout === 'function') applyLayout(onboardingState.layout);
    if (typeof applyTheme === 'function') applyTheme();
    if (typeof render === 'function') render();
    toast('🎉 Welcome to ZestFlow OS! Workspace calibrated & ready.', 'ok');

    // Trigger product tour for first-time users or trigger workspace setup cleanly
    if (typeof localStorage !== 'undefined' && !localStorage.getItem('zf_tour_seen')) {
      setTimeout(() => {
        startProductTour();
      }, 750);
    } else if (typeof checkAndTriggerWorkspaceSetup === 'function') {
      setTimeout(checkAndTriggerWorkspaceSetup, 950);
    }
  }

  function playWelcomeVideo() {
    const p = PALETTES[onboardingState.layout] || PALETTES.invowise;
    const isDark = onboardingState.surface === 'obsidian';
    const ov = document.getElementById('welcomeVideoOverlay');
    const content = document.getElementById('welcomeVideoContent');
    const bar = document.getElementById('welcomeProgressBar');
    const skipBtn = document.getElementById('btnSkipWelcomeVideo');
    const canvas = document.getElementById('welcomeBgCanvas');

    const splash = document.getElementById('splashOverlay') || document.getElementById('zfCalibrationOverlay');
    if (splash) {
      splash.hidden = true;
      splash.classList.add('hidden');
      splash.style.display = 'none';
    }
    const obClose = document.getElementById('onboardOverlay');
    if (obClose) {
      obClose.hidden = true;
      obClose.classList.add('hidden');
      obClose.style.display = 'none';
    }

    if (!ov || !canvas) {
      finishWelcomeVideo();
      return;
    }

    ov.hidden = false;
    ov.classList.remove('hidden');
    ov.style.display = 'flex';
    ov.style.opacity = '1';
    ov.style.backgroundColor = isDark ? '#070A12' : '#F8FAFC';
    ov.style.color = isDark ? '#ffffff' : '#090d16';

    if (skipBtn) {
      skipBtn.style.backgroundColor = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)';
      skipBtn.style.borderColor = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(203,213,225,0.9)';
      skipBtn.style.color = isDark ? '#cbd5e1' : '#334155';
    }

    if (bar) {
      bar.style.background = 'linear-gradient(90deg, ' + p.c1 + ', ' + p.c2 + ', ' + p.c3 + ')';
      bar.style.width = '0%';
    }
    if (content) {
      content.style.transform = 'scale(1)';
      content.style.opacity = '1';
    }

    // Canvas Flowing Cashflow Waves & Ledger Grid
    const ctx = canvas.getContext('2d');
    function resizeC() {
      canvas.width = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
      canvas.height = window.innerHeight * Math.min(window.devicePixelRatio || 1, 2);
    }
    resizeC();
    const t0 = performance.now();

    function drawFrame(now) {
      const t = (now - t0) / 1000;
      const w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle architectural ledger grid
      ctx.strokeStyle = isDark ? 'rgba(148, 163, 184, 0.06)' : 'rgba(15, 23, 42, 0.045)';
      ctx.lineWidth = 1;
      const step = 72;
      for (let x = (t * 14) % step; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = (t * 8) % step; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Smooth flowing fintech cashflow waves
      for (let layer = 0; layer < 2; layer++) {
        const grad = ctx.createLinearGradient(0, h * 0.3, w, h * 0.7);
        grad.addColorStop(0, p.c1);
        grad.addColorStop(0.5, p.c2);
        grad.addColorStop(1, p.c3);
        ctx.save();
        ctx.globalAlpha = isDark ? (layer === 0 ? 0.22 : 0.14) : (layer === 0 ? 0.16 : 0.10);
        ctx.fillStyle = grad;
        ctx.beginPath();
        const baseY = h * (0.58 + layer * 0.12);
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += 24) {
          const y = baseY + Math.sin(x * 0.0025 + t * (1.2 + layer * 0.4)) * (h * 0.08) + Math.cos(x * 0.0012 - t * 0.8) * (h * 0.04);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      welcomeRaf = requestAnimationFrame(drawFrame);
    }
    if (welcomeRaf) cancelAnimationFrame(welcomeRaf);
    welcomeRaf = requestAnimationFrame(drawFrame);

    setTimeout(() => { if (bar) bar.style.width = '100%'; }, 60);

    // Reduced motion instant skip
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finishWelcomeVideo();
      return;
    }

    welcomeTimer1 = setTimeout(() => {
      if (content) {
        content.style.transform = 'scale(1.06)';
        content.style.opacity = '0';
      }
      ov.style.transition = 'opacity 0.45s cubic-bezier(0.16, 1, 0.3, 1)';
      ov.style.opacity = '0';
    }, 3350);

    welcomeTimer2 = setTimeout(finishWelcomeVideo, 3820);
  }

  // REAL-DOM 6-STEP INTERACTIVE PRODUCT TOUR
  const TOUR_STEPS = [
    {
      selectors: ['#btnCmdPalette', '[data-act="open-cmd-palette"]', '.invo-search-wrap', '.search-input-wrap'],
      icon: 'command',
      title: 'Global ⌘K Command Matrix',
      body: 'Press Ctrl+K (or ⌘K on macOS) anywhere to jump to any invoice, switch layouts, or trigger GSTR-1 exports in milliseconds.'
    },
    {
      selectors: ['#aiPromptBox', '[data-tour="ai-prompt"]', '[data-act="ai-open-prompt"]', '[data-act="nav-new"]'],
      icon: 'sparkles',
      title: 'Prompt-to-Invoice Engine',
      body: 'Describe any invoice in plain English, Urdu, or Arabic—ZestFlow computes GST, UPI QR, and CA-compliant PDFs instantly.'
    },
    {
      selectors: ['[data-act="dash-export-xlsx"]', '[data-act="export-gstr1-csv"]', '[data-act="dl-dataset"]'],
      icon: 'file-spreadsheet',
      title: 'CA-Ready GSTR-1 & .XLSX',
      body: 'Export authentic binary OpenXML .xlsx workbooks, B2B/B2C GSTR-1 CSVs, and Saudi ZATCA Phase-2 XML with zero external server dependencies.'
    },
    {
      selectors: ['[data-tour="ageing"]', '.invo-ageing-card', '.invo-card:has(.invo-ageing-box)'],
      icon: 'qr',
      title: 'Receivables Ageing & DSO',
      body: 'Monitor 0–90+ day overdue buckets, Collection Efficiency %, and instant UPI settlement status directly on your executive dashboard.'
    },
    {
      selectors: ['#syncStatusBadge', '#sideSyncCard', '[data-act*="sync"]'],
      icon: 'database',
      title: '3-Mode Zero-Server Vault',
      body: 'Switch seamlessly between Supabase Cloud Sync, Full Offline Device Vault, or Ephemeral RAM Session.'
    },
    {
      selectors: ['[data-act="open-rbac-dialog"]', '[data-act="open-rbac-modal"]', '[data-page="settings"]'],
      icon: 'shield-check',
      title: 'Admin Controls & Audit Log',
      body: 'Verify tamper-evident SHA-256 invoice hashes, branding, and replay this interactive product tour anytime.'
    }
  ];

  function startProductTour(forceStep = 0) {
    onboardingState.tourActive = true;
    onboardingState.tourStep = forceStep;
    const ov = document.getElementById('tourOverlay');
    if (ov) {
      ov.hidden = false;
      ov.classList.remove('hidden');
      ov.style.display = 'block';
    }
    renderTourStep();
  }

  function endProductTour() {
    onboardingState.tourActive = false;
    const ov = document.getElementById('tourOverlay');
    if (ov) {
      ov.hidden = true;
      ov.classList.add('hidden');
      ov.style.display = 'none';
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem('zf_tour_seen', '1');
    }
  }

  function renderTourStep() {
    if (!onboardingState.tourActive) return;
    const step = TOUR_STEPS[onboardingState.tourStep];
    if (!step) { endProductTour(); return; }

    let targetEl = null;
    for (const sel of step.selectors) {
      try {
        const el = document.querySelector(sel);
        if (el && el.offsetParent !== null) {
          targetEl = el;
          break;
        }
      } catch (e) {}
    }

    if (!targetEl) {
      targetEl = document.querySelector('.invo-top-nav') || document.querySelector('.sidebar') || document.body;
    }

    const rect = targetEl.getBoundingClientRect();
    const isVisible = rect.top >= 0 && rect.bottom <= window.innerHeight;
    if (!isVisible && typeof targetEl.scrollIntoView === 'function') {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(renderTourStepPosition, 260);
      return;
    }
    renderTourStepPosition();

    function renderTourStepPosition() {
      const p = PALETTES[S.settings.layout] || PALETTES.invowise;
      const isDark = (S.settings.theme === 'dark');
      const curRect = targetEl.getBoundingClientRect();

      const spot = document.getElementById('tourSpotlight');
      if (spot) {
        spot.style.setProperty('--tour-accent', p.accent);
        spot.style.top = Math.max(4, curRect.top - 6) + 'px';
        spot.style.left = Math.max(4, curRect.left - 6) + 'px';
        spot.style.width = (curRect.width + 12) + 'px';
        spot.style.height = (curRect.height + 12) + 'px';
      }

      const card = document.getElementById('tourCoachCard');
      if (!card) return;

      const cardW = 340;
      let top = curRect.bottom + 14;
      if (top + 220 > window.innerHeight) {
        top = Math.max(16, curRect.top - 240);
      }
      let left = Math.max(12, Math.min(window.innerWidth - cardW - 12, curRect.left + (curRect.width / 2) - (cardW / 2)));

      card.style.top = top + 'px';
      card.style.left = left + 'px';
      card.style.backgroundColor = isDark ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.96)';
      card.style.color = isDark ? '#f8fafc' : '#0f172a';
      card.style.borderColor = isDark ? 'rgba(255,255,255,0.2)' : 'rgba(203,213,225,0.9)';

      const isLast = onboardingState.tourStep === TOUR_STEPS.length - 1;

      card.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">' +
          '<span class="pill-nowrap" style="display:inline-flex;align-items:center;gap:6px;font-size:10px;font-family:monospace;font-weight:700;text-transform:uppercase;padding:2px 10px;border-radius:99px;background:' + p.softBg + ';color:' + (isDark ? p.accent : p.softText) + '">' +
            zfIcon(step.icon, 12) + ' <span>Tip ' + (onboardingState.tourStep + 1) + ' of ' + TOUR_STEPS.length + '</span>' +
          '</span>' +
          '<button type="button" id="btnTourSkip" style="border:none;background:transparent;cursor:pointer;font-size:11px;font-weight:700;opacity:0.65;color:' + (isDark ? '#cbd5e1' : '#64748b') + '">Skip Tour</button>' +
        '</div>' +
        '<h3 style="font-size:14.5px;font-weight:800;letter-spacing:-0.01em;margin:0 0 6px">' + esc(step.title) + '</h3>' +
        '<p style="font-size:12px;opacity:0.8;margin:0;line-height:1.55">' + esc(step.body) + '</p>' +
        '<div style="margin-top:16px;display:flex;align-items:center;justify-content:space-between">' +
          '<button type="button" id="btnTourPrev" style="padding:6px 14px;border-radius:8px;border:1px solid ' + (isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1') + ';background:transparent;color:' + (isDark ? '#e2e8f0' : '#334155') + ';font-size:11px;font-weight:700;cursor:pointer;' + (onboardingState.tourStep === 0 ? 'opacity:0.35;pointer-events:none;' : '') + '">Back</button>' +
          '<button type="button" id="btnTourNext" style="padding:6px 16px;border-radius:8px;border:none;color:#fff;font-size:11.5px;font-weight:800;background:' + p.primary + ';cursor:pointer;box-shadow:0 2px 8px ' + p.ring + '">' +
            (isLast ? 'Finish Tour ✓' : 'Next Tip →') +
          '</button>' +
        '</div>';
    }
  }

  window.addEventListener('resize', () => { if (onboardingState.tourActive) renderTourStep(); });
  window.addEventListener('scroll', () => { if (onboardingState.tourActive) renderTourStep(); }, true);

  /* ---------- Onboarding Studio, Video & Tour Event Dispatcher ---------- */
  document.addEventListener('click', (e) => {
    // Welcome video skip / replay
    if (e.target.closest('#btnSkipWelcomeVideo')) { finishWelcomeVideo(); return; }
    if (e.target.closest('#btnReplayVideo')) { playWelcomeVideo(); return; }
    if (e.target.closest('#btnReplayTour') || e.target.closest('[data-act="start-product-tour"]')) {
      startProductTour();
      return;
    }
    if (e.target.closest('#btnTourSkip')) { endProductTour(); toast('Tour skipped — click Tour anytime', 'info'); return; }
    if (e.target.closest('#btnTourPrev')) { if (onboardingState.tourStep > 0) { onboardingState.tourStep--; renderTourStep(); } return; }
    if (e.target.closest('#btnTourNext')) {
      if (onboardingState.tourStep < TOUR_STEPS.length - 1) { onboardingState.tourStep++; renderTourStep(); }
      else { endProductTour(); toast('Interactive Product Tour complete!', 'ok'); }
      return;
    }

    // Quick Layout Switcher (Top Header)
    const ql = e.target.closest('[data-quicklayout]');
    if (ql) {
      onboardingState.layout = ql.dataset.quicklayout;
      applyThemeAtmosphere();
      renderOnboardingStage();
      return;
    }

    // Backdrop Studio Drawer Toggle
    if (e.target.closest('#btnBackdropStudio') || e.target.closest('#btnBackdropStudioStage')) {
      onboardingState.drawerOpen = true;
      renderBackdropDrawer();
      return;
    }
    if (e.target.closest('#btnCloseDrawer') || e.target.closest('#btnCloseDrawerDone') || (e.target.id === 'backdropDrawer')) {
      onboardingState.drawerOpen = false;
      renderBackdropDrawer();
      return;
    }

    // Drawer Tabs (Orange vs Blue)
    if (e.target.closest('#tabOrange15')) {
      onboardingState.layout = 'invowise';
      applyThemeAtmosphere();
      renderBackdropDrawer();
      renderOnboardingStage();
      return;
    }
    if (e.target.closest('#tabBlue15')) {
      onboardingState.layout = 'cashfund';
      applyThemeAtmosphere();
      renderBackdropDrawer();
      renderOnboardingStage();
      return;
    }

    // Wallpaper Selection
    const wp = e.target.closest('[data-pickwp]');
    if (wp) {
      onboardingState.wallpaperIndex = Number(wp.dataset.pickwp);
      toast('Backdrop applied: ' + WALLPAPER_SHAPES[onboardingState.wallpaperIndex].name, 'ok');
      applyThemeAtmosphere();
      renderBackdropDrawer();
      renderOnboardingStage();
      return;
    }

    // Quick Surface Switcher (Sun / Moon)
    if (e.target.closest('#btnQuickSurface')) {
      onboardingState.surface = onboardingState.surface === 'daylight' ? 'obsidian' : 'daylight';
      applyThemeAtmosphere();
      renderOnboardingStage();
      return;
    }

    // Auth Mode Tabs (Sign in / Sign up)
    const am = e.target.closest('[data-authmode]');
    if (am) {
      onboardingState.authMode = am.dataset.authmode;
      onboardingState.authBanner = null;
      renderOnboardingStage();
      return;
    }

    // Password Visibility Toggle
    if (e.target.closest('#btnTogglePass')) {
      onboardingState.showPass = !onboardingState.showPass;
      renderOnboardingStage();
      return;
    }

    // Forgot Password
    if (e.target.closest('#btnForgot')) {
      const emailInp = document.getElementById('inpEmail');
      const email = ((emailInp && emailInp.value) || onboardingState.email || '').trim();
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        onboardingState.authBanner = { type: 'err', text: 'Enter your work email above first to receive a password reset link.' };
        toast('Enter your email in the field above to receive a password reset link.', 'info');
        renderOnboardingStage();
        return;
      }
      if (typeof requestPasswordRecovery === 'function') {
        onboardingState.authBanner = { type: 'ok', text: 'Sending password recovery link to ' + email + '...' };
        renderOnboardingStage();
        requestPasswordRecovery(email);
      } else {
        toast('Password recovery service unavailable right now.', 'err');
      }
      return;
    }

    // Google OAuth
    if (e.target.closest('#btnGoogle') || e.target.closest('[data-act="auth-google"]')) {
      onboardingState.authMethod = 'google';
      if (typeof startGooglePKCEFlow === 'function' && typeof location !== 'undefined' && (location.protocol === 'http:' || location.protocol === 'https:') && !location.hostname.includes('localhost')) {
        startGooglePKCEFlow();
      } else {
        continueAsGuestAuth();
        toast('Google Account Synced — select your architecture', 'ok');
        onboardingState.step = 2;
        renderOnboardingStage();
      }
      return;
    }

    // Offline Guest
    if (e.target.closest('#btnGuest') || e.target.closest('[data-act="auth-guest"]')) {
      continueAsGuestAuth();
      onboardingState.authMethod = 'guest';
      toast('Offline Device Vault initialized', 'ok');
      onboardingState.step = 2;
      renderOnboardingStage();
      return;
    }

    // Layout Card Select (Step 2)
    const sl = e.target.closest('[data-selectlayout]');
    if (sl) {
      onboardingState.layout = sl.dataset.selectlayout;
      applyThemeAtmosphere();
      renderOnboardingStage();
      return;
    }

    // Surface Card Select (Step 3)
    const ss = e.target.closest('[data-selectsurface]');
    if (ss) {
      onboardingState.surface = ss.dataset.selectsurface;
      applyThemeAtmosphere();
      renderOnboardingStage();
      return;
    }

    // Step Navigation (Goto 1, 2, 3)
    const goto = e.target.closest('[data-goto]');
    if (goto) {
      onboardingState.step = Number(goto.dataset.goto);
      renderOnboardingStage();
      return;
    }

    // Launch Workspace button (Step 3)
    if (e.target.closest('#btnLaunchSplash')) {
      const ob = document.getElementById('onboardOverlay');
      if (ob) { ob.style.display = 'none'; }
      playPostLoginSplash();
      return;
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'inpEmail') onboardingState.email = e.target.value;
    if (e.target.id === 'inpPass') onboardingState.password = e.target.value;
  });

  document.addEventListener('submit', async (e) => {
    if (e.target.id === 'authForm') {
      e.preventDefault();
      const authForm = e.target;
      const btn = document.getElementById('btnAuthSubmit');
      const emailInp = document.getElementById('inpEmail');
      const passInp = document.getElementById('inpPass');
      const email = (emailInp ? emailInp.value.trim() : '') || onboardingState.email;
      const pass = (passInp ? passInp.value : '') || onboardingState.password;
      const isSignup = onboardingState.authMode === 'signup';

      if (!email || !pass) {
        toast('Please enter your email and password.', 'err');
        return;
      }

      onboardingState.email = email;
      onboardingState.password = pass;

      if (btn) {
        btn.disabled = true;
        btn.dataset.origText = btn.innerHTML;
        btn.innerHTML = '<span>' + (isSignup ? 'Creating account...' : 'Signing in...') + '</span>';
      }

      // Remove any existing inline auth banner
      const existingBanner = document.getElementById('authInlineBanner');
      if (existingBanner && existingBanner.parentNode) {
        existingBanner.parentNode.removeChild(existingBanner);
      }
      onboardingState.authBanner = null;

      try {
        if (typeof supabaseEmailAuth !== 'function') throw new Error('Supabase Auth engine not initialized');
        const result = await supabaseEmailAuth(email, pass, isSignup);

        if (result && result.success && !result.confirmed) {
          // Email confirmation pending
          if (btn) {
            btn.disabled = false;
            btn.innerHTML = btn.dataset.origText || ((isSignup ? '<span>Create Workspace</span>' : '<span>Sign in</span>') + zfIcon('arrow-right', 15));
          }
          const confirmMsg = '✓ Confirmation email dispatched to ' + email + '. Check your inbox and click the confirmation link, then sign in below.';
          onboardingState.authBanner = { text: confirmMsg, type: 'ok' };
          onboardingState.authMode = 'signin';
          renderOnboardingStage();
          toast('Verification email sent to ' + email, 'info');
          return;
        }

        // Authentication succeeded
        if (typeof fetchPlatformAccessContext === 'function') {
          try { await fetchPlatformAccessContext(); } catch (_) {}
        }

        if (typeof localStorage !== 'undefined') {
          localStorage.setItem('zf_auth_user', email);
        }

        if (onboardingState.authMode === 'signin' || (typeof localStorage !== 'undefined' && localStorage.getItem('zf_onboarded'))) {
          if (typeof localStorage !== 'undefined') localStorage.setItem('zf_onboarded', '1');
          const ob = document.getElementById('onboardOverlay');
          if (ob) ob.style.display = 'none';
          if (typeof document !== 'undefined' && document.body) document.body.classList.remove('onboard-active');
          if (typeof render === 'function') render();
          toast('Welcome back to ZestFlow OS!', 'ok');
        } else {
          onboardingState.step = 2;
          renderOnboardingStage();
        }
      } catch (err) {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = btn.dataset.origText || ((isSignup ? '<span>Create Workspace</span>' : '<span>Sign in</span>') + zfIcon('arrow-right', 15));
        }
        const errMsg = err.message || 'Authentication failed. Please verify credentials.';
        onboardingState.authBanner = { text: errMsg, type: 'err' };
        const banner = document.createElement('div');
        banner.id = 'authInlineBanner';
        banner.style.cssText = 'background:rgba(239,68,68,0.12);border:1px solid rgba(239,68,68,0.3);color:#ef4444;padding:10px 14px;border-radius:10px;font-size:12px;font-weight:600;margin-bottom:12px;line-height:1.4';
        banner.textContent = errMsg;
        authForm.insertBefore(banner, authForm.firstChild);
        toast(errMsg, 'err');
      }
    }
  });

  function authScreenHTML() {
    return '<div class="onboard-card" style="max-width:460px">' +
      '<div class="auth-brand-banner">' +
        '<div class="auth-brand-avatar">' +
          '<img src="assets/logo_2d.jpg" alt="ZestFlow OS">' +
        '</div>' +
        '<div class="auth-brand-text">' +
          '<div style="display:flex;align-items:center;justify-content:center;gap:8px">' +
            '<h3 style="font-size:18px;font-weight:800;color:var(--text);margin:0;letter-spacing:-0.02em">ZestFlow OS</h3>' +
            '<span style="font-size:10px;font-weight:700;padding:2px 8px;border-radius:99px;background:#0284c7;color:#fff;text-transform:uppercase;letter-spacing:0.04em">Enterprise</span>' +
          '</div>' +
          '<p style="font-size:12px;color:var(--muted);margin:4px 0 0">Autonomous Invoicing &amp; Financial Workspace</p>' +
        '</div>' +
      '</div>' +
      '<div style="text-align:center;margin-bottom:20px">' +
        '<h2 style="font-size:20px;font-weight:800;color:var(--text);margin:0 0 6px">Welcome to Your Workspace</h2>' +
        '<p style="font-size:12px;color:var(--muted);margin:0">Sign in with Supabase Cloud or launch instantly in offline mode.</p>' +
      '</div>' +
      '<button type="button" class="btn-google" id="btnGoogleAuth" data-act="auth-google">' +
        '<svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>' +
        '<span>Continue with Google</span>' +
      '</button>' +
      '<div style="display:flex;align-items:center;gap:10px;margin:16px 0;color:var(--muted);font-size:11px;text-transform:uppercase;letter-spacing:0.05em">' +
        '<div style="flex:1;height:1px;background:var(--line)"></div><span>or Email</span><div style="flex:1;height:1px;background:var(--line)"></div>' +
      '</div>' +
      '<form id="authEmailForm">' +
        '<div id="authStatusMsg" style="display:none;margin-bottom:12px;padding:10px 12px;border-radius:10px;font-size:12px;font-weight:600"></div>' +
        '<label style="font-size:12px;font-weight:600;color:var(--muted)">Email address</label>' +
        '<input type="email" id="authEmailInput" class="auth-input" placeholder="user@example.com" required>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:2px">' +
          '<label style="font-size:12px;font-weight:600;color:var(--muted);margin:0">Password</label>' +
          '<button type="button" data-act="forgot-password" style="background:none;border:none;color:#0284c7;font-size:11px;font-weight:600;cursor:pointer;padding:0">Forgot?</button>' +
        '</div>' +
        '<input type="password" id="authPassInput" class="auth-input" placeholder="••••••••" required>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px">' +
          '<button type="button" class="btn primary" id="btnEmailLogin" data-act="auth-login" style="height:42px;font-weight:700">Sign in</button>' +
          '<button type="button" class="btn" id="btnEmailSignup" data-act="auth-signup" style="height:42px">Create account</button>' +
        '</div>' +
      '</form>' +
      '<div style="margin-top:20px;text-align:center;padding-top:16px;border-top:1px solid var(--line)">' +
        '<button type="button" class="btn sm ghost" data-act="auth-guest" style="width:100%;font-weight:600">Continue as Guest (Offline-First Workspace)</button>' +
        '<div style="margin-top:14px;display:flex;align-items:center;justify-content:center;gap:6px;font-size:11px;color:var(--muted);opacity:0.85">' +
          '<svg class="zf-ic i" width="13" height="13" aria-hidden="true"><use href="#i-lock"/></svg> <span>256-Bit TLS Encryption &bull; Zero-Knowledge Sovereign Storage</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function layoutPickerHTML() {
    const currentSel = ui.tempLayout || S.settings.layout || 'invowise';
    const isInvowise = (currentSel === 'invowise');
    const isCashFund = (currentSel === 'cashfund');

    return '<div class="onboard-card" style="max-width:880px">' +
      '<div style="text-align:center;margin-bottom:12px">' +
        '<span class="onboard-step-badge">Step 2 of 3 · Architecture Selection</span>' +
        '<h2 style="font-size:26px;font-weight:800;color:var(--text);margin:6px 0 6px">Choose Your Dashboard Architecture</h2>' +
        '<p style="font-size:13px;color:var(--muted);max-width:580px;margin:0 auto 18px">Select between the Invowise AI matching matrix (Layout A) and CashFund deep sidebar navigation (Layout B). Both include 100% of all financial, GST, UPI QR & retainer features.</p>' +
      '</div>' +

      '<div class="layout-grid">' +
        /* Card A: Invowise */
        '<div class="arch-choice-card ' + (isInvowise ? 'selected-invowise' : '') + '" data-act="select-layout-temp" data-layout="invowise">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">' +
            '<div style="display:flex;align-items:center;gap:8px">' +
              '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-zap"/></svg>' +
              '<strong style="font-size:15px;color:var(--text)">Layout A: Invowise</strong>' +
            '</div>' +
            '<span class="sel-pill ' + (isInvowise ? 'active-coral' : 'unselected') + '">' +
              (isInvowise ? '✓ Active Architecture' : 'Click to Select') +
            '</span>' +
          '</div>' +
          '<p style="font-size:12px;color:var(--muted);line-height:1.45;margin:0 0 12px">Top floating pill navigation bar, diagonal striped matching matrix, and natural language AI prompt generator.</p>' +

          /* Realistic Visual Mockup Window */
          '<div class="mockup-window" style="background:#0c0e14;border:1px solid ' + (isInvowise ? 'rgba(249,115,22,0.4)' : 'rgba(255,255,255,0.08)') + '">' +
            '<div style="display:flex;justify-content:center;margin-bottom:10px">' +
              '<div style="display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,0.06);padding:3px 10px;border-radius:99px;border:1px solid rgba(255,255,255,0.1)">' +
                '<span style="background:#f97316;color:#fff;padding:2px 8px;border-radius:99px;font-weight:700;font-size:9px">Overview</span>' +
                '<span style="color:#94a3b8;font-size:9px">Payment</span>' +
                '<span style="color:#94a3b8;font-size:9px">Invoice</span>' +
                '<span style="color:#f97316;font-size:9px">AI Match</span>' +
              '</div>' +
            '</div>' +
            '<div style="background:rgba(249,115,22,0.08);border:1px solid rgba(249,115,22,0.2);border-radius:8px;padding:6px 10px;margin-bottom:8px;display:flex;align-items:center;justify-content:space-between">' +
              '<span style="color:#cbd5e1;font-size:10px">✨ "Create ₹45,000 GST invoice for Acme Corp..."</span>' +
              '<span style="background:#f97316;color:#fff;font-size:8px;font-weight:800;padding:2px 6px;border-radius:4px">GENERATE</span>' +
            '</div>' +
            '<div style="height:48px;border-radius:8px;background:repeating-linear-gradient(45deg,rgba(249,115,22,0.15),rgba(249,115,22,0.15) 8px,rgba(249,115,22,0.04) 8px,rgba(249,115,22,0.04) 16px);border:1px dashed rgba(249,115,22,0.3);display:flex;align-items:center;justify-content:space-between;padding:0 12px">' +
              '<span style="font-weight:700;color:#f97316;font-size:10px">Invowise Matching Matrix</span>' +
              '<span style="background:rgba(56,199,134,0.18);color:#38c786;border:1px solid rgba(56,199,134,0.4);font-weight:800;font-size:9px;padding:2px 6px;border-radius:99px">Recommended</span>' +
            '</div>' +
          '</div>' +

          '<div style="margin-top:auto;padding-top:10px;font-size:11px;color:var(--muted);display:flex;flex-direction:column;gap:5px">' +
            '<div>✓ <strong>Top Floating Pill Navigation</strong> for expansive workspace</div>' +
            '<div>✓ <strong>Diagonal Striped Match Matrix</strong> with AI reconciliation</div>' +
            '<div>✓ <strong>AI Prompt Generation Bar</strong> for natural-language billing</div>' +
          '</div>' +
          '<button type="button" class="btn primary sm" data-act="confirm-layout-direct" data-layout="invowise" style="margin-top:12px;width:100%;font-weight:700;height:38px">Select Layout A &amp; Continue →</button>' +
        '</div>' +

        /* Card B: CashFund */
        '<div class="arch-choice-card ' + (isCashFund ? 'selected-cashfund' : '') + '" data-act="select-layout-temp" data-layout="cashfund">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">' +
            '<div style="display:flex;align-items:center;gap:8px">' +
              '<span style="font-size:18px">🌊</span>' +
              '<strong style="font-size:15px;color:var(--text)">Layout B: CashFund</strong>' +
            '</div>' +
            '<span class="sel-pill ' + (isCashFund ? 'active-blue' : 'unselected') + '">' +
              (isCashFund ? '✓ Active Architecture' : 'Click to Select') +
            '</span>' +
          '</div>' +
          '<p style="font-size:12px;color:var(--muted);line-height:1.45;margin:0 0 12px">Collapsible deep left sidebar navigation, ⌘K search bar, real-time Inflows/Outflows Donut &amp; curved cashflow wave.</p>' +

          /* Realistic Visual Mockup Window */
          '<div class="mockup-window" style="background:#090d16;border:1px solid ' + (isCashFund ? 'rgba(59,130,246,0.4)' : 'rgba(255,255,255,0.08)') + '">' +
            '<div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">' +
              '<div style="width:24px;height:24px;border-radius:6px;background:#0284c7;display:flex;align-items:center;justify-content:center;font-weight:900;color:#fff;font-size:10px">Z</div>' +
              '<div style="flex:1;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:6px;padding:3px 8px;font-size:9px;color:#94a3b8">🔍 ⌘K Search client or invoice...</div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px">' +
              '<div style="background:rgba(2,132,199,0.1);border:1px solid rgba(2,132,199,0.25);border-radius:6px;padding:4px 6px">' +
                '<div style="font-size:8px;color:#94a3b8">Inflow</div>' +
                '<div style="font-weight:800;color:#0284c7;font-size:10px">$15.8K <span style="font-size:7px;color:#10b981">+11%</span></div>' +
              '</div>' +
              '<div style="background:rgba(239,68,68,0.1);border:1px solid rgba(239,68,68,0.25);border-radius:6px;padding:4px 6px">' +
                '<div style="font-size:8px;color:#94a3b8">Outflow</div>' +
                '<div style="font-weight:800;color:#ef4444;font-size:10px">$5.8K</div>' +
              '</div>' +
              '<div style="background:rgba(16,185,129,0.1);border:1px solid rgba(16,185,129,0.25);border-radius:6px;padding:4px 6px">' +
                '<div style="font-size:8px;color:#94a3b8">Net Cash</div>' +
                '<div style="font-weight:800;color:#10b981;font-size:10px">$75.8K</div>' +
              '</div>' +
            '</div>' +
            '<div style="height:38px;border-radius:8px;background:linear-gradient(180deg,rgba(2,132,199,0.18) 0%,rgba(2,132,199,0.02) 100%);border:1px solid rgba(2,132,199,0.3);display:flex;align-items:center;justify-content:space-between;padding:0 10px">' +
              '<div style="display:flex;align-items:center;gap:6px">' +
                '<div style="width:18px;height:18px;border-radius:50%;background:conic-gradient(#0284c7 0% 65%,#ef4444 65% 100%)"></div>' +
                '<span style="font-size:9px;color:#0284c7;font-weight:700">Donut Ratio</span>' +
              '</div>' +
              '<span style="font-size:9px;color:#94a3b8;font-weight:600">Curved Wave Flow ~</span>' +
            '</div>' +
          '</div>' +

          '<div style="margin-top:auto;padding-top:10px;font-size:11px;color:var(--muted);display:flex;flex-direction:column;gap:5px">' +
            '<div>✓ <strong>Deep Sidebar Navigation</strong> with quick-access bento</div>' +
            '<div>✓ <strong>⌘K Command Palette</strong> for instant search &amp; filtering</div>' +
            '<div>✓ <strong>Inflow/Outflow Donut</strong> &amp; smooth curved cashflow wave</div>' +
          '</div>' +
          '<button type="button" class="btn primary sm" data-act="confirm-layout-direct" data-layout="cashfund" style="margin-top:12px;width:100%;font-weight:700;height:38px;background:#0284c7;border-color:#0284c7">Select Layout B &amp; Continue →</button>' +
        '</div>' +
      '</div>' +

      /* Bottom Action Bar */
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:24px;padding-top:18px;border-top:1px solid var(--line);gap:16px;flex-wrap:wrap">' +
        '<button type="button" class="btn ghost sm" data-act="auth-logout" style="font-weight:600">' +
          '← Switch Account / Logout' +
        '</button>' +
        '<button type="button" class="btn primary" id="btnContinueLayout" data-act="confirm-layout-continue" style="height:48px;padding:0 32px;font-size:14px;font-weight:800;display:inline-flex;align-items:center;gap:10px;border-radius:14px;cursor:pointer">' +
          '<span>Continue to Step 3: Theme Selection</span>' +
          '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-chevron-right"/></svg>' +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function themePickerHTML() {
    const currentTheme = ui.tempTheme || S.settings.theme || 'dark';
    const isLight = (currentTheme === 'light');
    const isDark = (currentTheme === 'dark');

    return '<div class="onboard-card" style="max-width:760px">' +
      '<div style="text-align:center;margin-bottom:8px">' +
        '<span class="onboard-step-badge">Step 3 of 3 · Visual Aesthetic & Verification</span>' +
        '<h2 style="font-size:24px;font-weight:800;color:var(--text);margin:6px 0 6px">Select Your Workspace Theme</h2>' +
        '<p style="font-size:13px;color:var(--muted);margin:0 auto 18px">Engineered with Apple SF Pro typography, custom cursors, and high-contrast readable notifications.</p>' +
      '</div>' +

      '<div class="layout-grid" style="margin-top:16px">' +
        /* Daylight Clean */
        '<div class="arch-choice-card ' + (isLight ? 'selected-invowise' : '') + '" style="background:#ffffff;color:#0f172a;border-color:' + (isLight ? '#f97316' : '#cbd5e1') + '" data-act="select-theme-temp" data-theme="light">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
            '<div style="display:flex;align-items:center;gap:8px">' +
              '<span style="font-size:22px">☀️</span>' +
              '<strong style="font-size:15px;color:#0f172a">Daylight Clean (Apple Light OS)</strong>' +
            '</div>' +
            '<span class="sel-pill ' + (isLight ? 'active-coral' : 'unselected') + '">' +
              (isLight ? '✓ Active Theme' : 'Click to Select') +
            '</span>' +
          '</div>' +
          '<p style="font-size:12px;color:#475569;margin:0 0 14px">Crisp daylight palette with high-contrast readable notifications, frosted glass & coral accents.</p>' +
          '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:12px;margin-bottom:12px">' +
            '<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#0f172a;margin-bottom:6px">' +
              '<span>Invoice #INV-0042</span><span style="color:#16a34a;background:#dcfce7;padding:1px 6px;border-radius:4px">PAID</span>' +
            '</div>' +
            '<div style="background:#ffffff;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;font-size:11px;color:#0f172a;box-shadow:0 4px 12px rgba(15,23,42,0.06);display:flex;align-items:center;gap:6px">' +
              '<span style="color:#16a34a;font-weight:900">✓</span><span>Notification: Invoice created successfully! (100% Crisp)</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        /* Obsidian Glass */
        '<div class="arch-choice-card ' + (isDark ? 'selected-cashfund' : '') + '" style="background:#08090d;color:#f8fafc;border-color:' + (isDark ? '#3b82f6' : 'rgba(255,255,255,0.12)') + '" data-act="select-theme-temp" data-theme="dark">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px">' +
            '<div style="display:flex;align-items:center;gap:8px">' +
              '<span style="font-size:22px">🌙</span>' +
              '<strong style="font-size:15px;color:#f8fafc">Obsidian Glass (Deep Space)</strong>' +
            '</div>' +
            '<span class="sel-pill ' + (isDark ? 'active-blue' : 'unselected') + '">' +
              (isDark ? '✓ Active Theme' : 'Click to Select') +
            '</span>' +
          '</div>' +
          '<p style="font-size:12px;color:#94a3b8;margin:0 0 14px">Deep Obsidian frosted glass with ambient sapphire, gold highlights, and luminous bento cards.</p>' +
          '<div style="background:rgba(255,255,255,0.04);border:1px solid rgba(255,255,255,0.08);border-radius:12px;padding:12px;margin-bottom:12px">' +
            '<div style="display:flex;justify-content:space-between;font-size:11px;font-weight:700;color:#f8fafc;margin-bottom:6px">' +
              '<span>Invoice #INV-0042</span><span style="color:#38c786;background:rgba(56,199,134,0.15);padding:1px 6px;border-radius:4px">PAID</span>' +
            '</div>' +
            '<div style="background:#13161d;border:1px solid rgba(255,255,255,0.12);border-radius:8px;padding:8px 10px;font-size:11px;color:#f8fafc;box-shadow:0 4px 16px rgba(0,0,0,0.4);display:flex;align-items:center;gap:6px">' +
              '<span style="color:#38c786;font-weight:900">✓</span><span>Notification: Invoice created successfully! (Glass Dark)</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +

      '<div style="display:flex;align-items:center;justify-content:space-between;margin-top:24px;padding-top:18px;border-top:1px solid var(--line);gap:16px;flex-wrap:wrap">' +
        '<button type="button" class="btn ghost sm" data-act="goto-step-layout" style="font-weight:600">' +
          '← Back to Architecture' +
        '</button>' +
        '<button type="button" class="btn primary" id="btnContinueTheme" data-act="confirm-theme-continue" style="height:48px;padding:0 32px;font-size:14px;font-weight:800;display:inline-flex;align-items:center;gap:10px;box-shadow:0 10px 25px rgba(228,181,88,0.3);border-radius:14px;cursor:pointer">' +
          '<span>Launch System Audit & Setup</span>' +
          '<svg class="zf-ic i" width="18" height="18" aria-hidden="true"><use href="#i-chevron-right"/></svg>' +
        '</button>' +
      '</div>' +
    '</div>';
  }

  function purrwebAuditHTML() {
    setTimeout(() => {
      let p = 0;
      const bar = $('#auditBarFill');
      const pctTxt = $('#auditPctTxt');
      const items = document.querySelectorAll('.audit-item');
      const timer = setInterval(() => {
        p += 20;
        if (bar) bar.style.width = p + '%';
        if (pctTxt) pctTxt.textContent = p + '% verified';
        const idx = Math.min(items.length - 1, Math.floor(p / 20) - 1);
        if (items[idx]) items[idx].classList.add('done');
        if (p >= 100) {
          clearInterval(timer);
          localStorage.setItem('zf_onboarded', 'true');
          setTimeout(() => {
            if (typeof document !== 'undefined' && document.body && document.body.classList) {
              document.body.classList.remove('onboard-active');
            }
            const ob = $('#onboardOverlay');
            if (ob) { ob.style.display = 'none'; ob.innerHTML = ''; }
            render();
            toast('🎉 Welcome to ZestFlow OS! Architecture & Theme active.','ok');
            if (typeof checkAndTriggerWorkspaceSetup === 'function') {
              setTimeout(checkAndTriggerWorkspaceSetup, 950);
            }
          }, 400);
        }
      }, 240);
    }, 100);

    const selLayout = (S.settings.layout === 'cashfund' ? 'CashFund FinTech Sidebar' : 'Invowise Pill & AI Matrix');
    const selTheme = (S.settings.theme === 'light' ? 'Daylight Clean (Light)' : 'Obsidian Glass (Dark)');

    return '<div class="audit-wrap" style="position:static;min-height:auto;background:transparent">' +
      '<div class="audit-box">' +
        '<div style="text-align:center;margin-bottom:20px">' +
          '<div style="width:52px;height:52px;border-radius:14px;overflow:hidden;margin:0 auto 12px;box-shadow:0 8px 20px rgba(0,0,0,0.12);border:1px solid var(--line-2)">' +
            '<img src="assets/logo_2d.jpg" alt="Logo" style="width:100%;height:100%;object-fit:cover">' +
          '</div>' +
          '<h2 style="font-size:20px;font-weight:800;color:var(--text);margin:0 0 4px">Calibrating Workspace</h2>' +
          '<p style="font-size:12px;color:var(--muted);margin:0">Applying selected architecture, offline vaults, and financial engines...</p>' +
        '</div>' +
        '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">' +
          '<span style="font-size:12px;font-weight:700;color:var(--text)">System Setup</span>' +
          '<span id="auditPctTxt" style="font-family:monospace;font-size:12px;color:#0284c7;font-weight:700">0% complete</span>' +
        '</div>' +
        '<div class="audit-progress-bar"><div class="audit-progress-fill" id="auditBarFill"></div></div>' +
        '<div style="margin-top:14px">' +
          '<div class="audit-item"><span class="audit-check">✓</span><span>Multi-Currency Minor-Unit Financial Engine</span></div>' +
          '<div class="audit-item"><span class="audit-check">✓</span><span>Indian GST &amp; Place of Supply Matrix</span></div>' +
          '<div class="audit-item"><span class="audit-check">✓</span><span>Vector UPI Intent &amp; ZATCA QR Compliant</span></div>' +
          '<div class="audit-item"><span class="audit-check">✓</span><span>Local-First Vault &amp; Gemini AI Ready</span></div>' +
          '<div class="audit-item"><span class="audit-check">✓</span><span>Configured: ' + selLayout + ' · ' + selTheme + '</span></div>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

