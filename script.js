/* =========================================================
   cloudy.uk® — Unified Studio Application Script (v9)
   Handles: Navigation, Focus Traps, Live London Clock & Status,
   Intro Loader (with Reduced Motion bypass), Interactive Aura
   Hero Preview, 3D Tilt, Work Portfolio & Shareable Modal
   Router, Multi-Currency Quote Configurator, Process Scroll
   Timeline, Searchable FAQ Accordion, and Draft-Saving Chat.
   ========================================================= */

(() => {
  'use strict';

  /* ---------------------------------------------------------
     0. CENTRALIZED STUDIO CONFIG
  --------------------------------------------------------- */
  const STUDIO_CONFIG = {
    slotsOpen: 2,
    availabilityText: 'Live — 2 slots open this week',
    mobileAvailabilityText: '2 slots open this week',
    discordHandle: 'cloudy.uk',
    discordUrl: 'https://discord.com/app',
    email: 'cloudybuck22@gmail.com',
    onlineStatusText: ' Online now · replies fast',
    overnightStatusText: ' Overnight in London · replies by 9am UK',
    currencies: { GBP: { symbol: '£', rate: 1, code: 'GBP' } }
  };

  function safeSessionGet(key) {
    try {
      return window.sessionStorage.getItem(key);
    } catch (_) {
      return null;
    }
  }

  function safeSessionSet(key, val) {
    try {
      window.sessionStorage.setItem(key, val);
    } catch (_) {}
  }

  function safeSessionRemove(key) {
    try {
      window.sessionStorage.removeItem(key);
    } catch (_) {}
  }

  function getLondonHour() {
    try {
      const hourStr = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/London',
        hour: '2-digit',
        hour12: false
      }).format(new Date());
      return parseInt(hourStr, 10);
    } catch (_) {
      return new Date().getUTCHours();
    }
  }

  function updateStudioAvailability() {
    const hour = getLondonHour();
    const settings = window.CLOUDY_SITE_SETTINGS || {};
    const startHour = Number(settings.active_start);
    const endHour = Number(settings.active_end);
    const validHours = Number.isInteger(startHour) && startHour >= 0 && startHour <= 23 && Number.isInteger(endHour) && endHour >= 1 && endHour <= 24 && startHour < endHour;
    const isOnline = validHours && hour >= startHour && hour < endHour;
    const hoursLabel = validHours ? `${String(startHour).padStart(2, '0')}:00–${String(endHour).padStart(2, '0')}:00 UK` : 'saved schedule unavailable';
    const state = settings.availability || 'available';
    const message = state === 'closed' ? 'Not accepting new projects' : state === 'limited' ? 'Limited availability' : !validHours ? 'Availability hours unavailable' : isOnline ? `Online now · active until ${String(endHour).padStart(2, '0')}:00 UK` : `Offline · active hours ${hoursLabel}`;
    const active = state === 'available' && isOnline;
    document.querySelectorAll('[data-studio-status]').forEach((el) => {
      el.textContent = message;
      el.classList.toggle('text-emerald', active);
      el.classList.toggle('text-amber-400', !active);
    });
    const label = state === 'closed' ? 'Currently unavailable' : state === 'limited' ? 'Limited project slots' : 'Taking new projects';
    document.querySelectorAll('[data-slots-desktop], [data-slots-mobile]').forEach((el) => { el.textContent = label; });
  }

  function initStudioConfig() {
    document.querySelectorAll('[data-slots-desktop]').forEach((el) => {
      el.textContent = STUDIO_CONFIG.availabilityText;
    });
    document.querySelectorAll('[data-slots-mobile]').forEach((el) => {
      el.textContent = STUDIO_CONFIG.mobileAvailabilityText;
    });
    updateStudioAvailability();
    window.addEventListener('cloudy:settings', updateStudioAvailability);
    setInterval(updateStudioAvailability, 30000);
  }

  /* ---------------------------------------------------------
     0B. ACCESSIBLE FOCUS TRAP & RESTORATION HELPER
  --------------------------------------------------------- */
  function createFocusTrap(container) {
    if (!container) return { activate: () => {}, deactivate: () => {} };

    let previousFocus = null;
    const focusableSelector =
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      const focusable = Array.from(container.querySelectorAll(focusableSelector)).filter(
        (el) => el.offsetParent !== null
      );
      if (!focusable.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first || !container.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !container.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    };

    return {
      activate(initialFocusEl) {
        previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        document.addEventListener('keydown', handleKeyDown);
        requestAnimationFrame(() => {
          const target =
            initialFocusEl ||
            Array.from(container.querySelectorAll(focusableSelector)).find((el) => el.offsetParent !== null);
          if (target && typeof target.focus === 'function') {
            target.focus({ preventScroll: true });
          }
        });
      },
      deactivate() {
        document.removeEventListener('keydown', handleKeyDown);
        if (previousFocus && typeof previousFocus.focus === 'function') {
          previousFocus.focus({ preventScroll: true });
        }
        previousFocus = null;
      }
    };
  }

  /* ---------------------------------------------------------
     1. STUDIO DATA
  --------------------------------------------------------- */
  const PROJECTS = [
    {
      id: 'donut-crew',
      title: 'Donut Crew',
      category: 'Communities',
      hours: null,
      dateOrder: 13,
      bg: 'from-[#101d25] via-[#101820] to-[#090d12]',
      accent: '#8DE5FF',
      badge: 'INDEPENDENT PROJECT',
      headline: 'A community for DonutSMP players',
      sub: 'Community · Builds · Trading · Projects',
      image: 'https://i.imgur.com/SIM6Fwb.jpeg',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'Responsive Design'],
      brief: 'Donut Crew needed a dedicated online home for its DonutSMP community, making it easy for players to understand what the community offers, explore its work and join the Discord.',
      built: 'A responsive, single-page community website with a clear introduction, service highlights, community information, a visual gallery and direct Discord calls to action.'
    },
    {
      id: 'nova',
      title: 'NOVA',
      category: 'Communities',
      hours: null,
      dateOrder: 12,
      bg: 'from-[#17122B] via-[#100D1E] to-[#0A0912]',
      accent: '#818CF8',
      badge: 'DESIGN CONCEPT',
      headline: 'A gaming community that feels like home',
      sub: 'Community · Events · Tournaments',
      image: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'Tailwind CSS', 'Vanilla JS', 'Discord Widget API'],
      brief: 'Illustrative concept brief: a community hub with event information, membership guidance and clear Discord routing.',
      built: 'Concept direction: a landing hub with sample community information, an interactive rules drawer, staff presentation and Discord link previews.'
    },
    {
      id: 'palmer',
      title: 'Palmer',
      category: 'Storefronts',
      hours: null,
      dateOrder: 11,
      light: true,
      bg: 'bg-[#ECEAE4]',
      accent: '#E05A47',
      badge: 'DESIGN CONCEPT',
      headline: 'Good Clothes Further™',
      sub: 'Streetwear for a brighter tomorrow.',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=600&q=80',
      tech: ['Semantic HTML', 'CSS Grid', 'Cart Drawer JS', 'Stripe Links'],
      brief: 'Illustrative concept brief: an editorial lookbook with considered product presentation and a lightweight browsing experience.',
      built: 'Concept direction: an editorial storefront with lookbook zoom, a size-guide modal and a sample bag interface. No production payment flow is represented.'
    },
    {
      id: 'kairo-status',
      title: 'Kairo Status',
      category: 'Dashboards',
      hours: null,
      dateOrder: 10,
      bg: 'from-[#0D1916] via-[#0B1211] to-[#090A0B]',
      accent: '#10E39A',
      badge: 'DESIGN CONCEPT',
      headline: 'Real-time node & bot telemetry',
      sub: 'EU-West · US-East · Asia-Pacific',
      image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'CSS Custom Props', 'Fetch API', 'SVG Sparklines'],
      brief: 'Illustrative concept brief: a status dashboard exploring service health, regional latency and incident history in a compact interface.',
      built: 'Concept direction: a dashboard layout with sample uptime visuals, regional status indicators and a demonstration data feed.'
    },
    {
      id: 'kaizen-yt',
      title: 'Kaizen',
      category: 'Creators',
      hours: null,
      dateOrder: 9,
      bg: 'from-[#1D1510] via-[#120E0C] to-[#0A0A0B]',
      accent: '#F59E0B',
      badge: 'DESIGN CONCEPT',
      headline: 'Films, presets & creator kit',
      sub: 'YouTube · Gear List · Sponsorships',
      image: 'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'Tailwind CSS', 'Lite YouTube Embed', 'GSAP'],
      brief: 'Illustrative concept brief: a creator portfolio presenting video work, downloadable resources and a clear sponsorship contact route.',
      built: 'Concept direction: a creator portfolio with a video lightbox, sample media-kit content and download presentation.'
    },
    {
      id: 'veloce-rp',
      title: 'Veloce RP',
      category: 'Communities',
      hours: null,
      dateOrder: 8,
      bg: 'from-[#18121E] via-[#110D15] to-[#0A0A0B]',
      accent: '#C084FC',
      badge: 'DESIGN CONCEPT',
      headline: 'Next-gen street racing & economy',
      sub: 'Whitelist · Custom Cars · Economy',
      image: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'CSS3', 'JavaScript', 'Server Query API'],
      brief: 'Illustrative concept brief: a roleplay community portal with server information, whitelist guidance and faction discovery.',
      built: 'Concept direction: an automotive-inspired landing page with sample server information, faction cards and Discord routing.'
    },
    {
      id: 'solis-audio',
      title: 'Solis Audio',
      category: 'Storefronts',
      hours: null,
      dateOrder: 7,
      bg: 'from-[#16181D] via-[#0F1114] to-[#0A0A0B]',
      accent: '#38BDF8',
      badge: 'DESIGN CONCEPT',
      headline: 'Analog warmth in every mix',
      sub: 'VST3 / AU · macOS & Windows',
      image: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'Web Audio API', 'Tailwind CSS', 'JS'],
      brief: 'Illustrative concept brief: an audio product page exploring feature presentation, product comparison and purchase information.',
      built: 'Concept direction: a product page with an A/B audio demonstration, specification table and sample purchase journey. No live checkout is implied.'
    },
    {
      id: 'mira-dev',
      title: 'Mira Chen',
      category: 'Creators',
      hours: null,
      dateOrder: 6,
      bg: 'from-[#101917] via-[#0C1110] to-[#0A0A0B]',
      accent: '#10E39A',
      badge: 'DESIGN CONCEPT',
      headline: 'Interfaces built with precision',
      sub: 'Selected Works · Open Source · Notes',
      image: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'CSS Grid', 'Vanilla JS'],
      brief: 'Illustrative concept brief: a developer portfolio presenting selected work, writing and open-source links.',
      built: 'Concept direction: a lightweight portfolio with keyboard navigation, project filters and clear typography.'
    },
    {
      id: 'pulse-metrics',
      title: 'Pulse Ops',
      category: 'Dashboards',
      hours: null,
      dateOrder: 5,
      bg: 'from-[#141722] via-[#0D0F16] to-[#0A0A0B]',
      accent: '#60A5FA',
      badge: 'DESIGN CONCEPT',
      headline: 'Webhook & edge latency tracker',
      sub: 'Global Probes · SLA Reports',
      image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'Tailwind CSS', 'Chart Logic JS'],
      brief: 'Illustrative concept brief: a product dashboard exploring service summaries, sample telemetry and a focused product story.',
      built: 'Concept direction: a telemetry preview, simulated latency display and sample early-access form.'
    },
    {
      id: 'aether-guild',
      title: 'Aether Guild',
      category: 'Communities',
      hours: null,
      dateOrder: 4,
      bg: 'from-[#1A1612] via-[#120F0C] to-[#0A0A0B]',
      accent: '#FBBF24',
      badge: 'DESIGN CONCEPT',
      headline: 'Competitive MMO guild & roster',
      sub: 'Raid Logs · Recruitment · Guides',
      image: 'https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'CSS3', 'Vanilla JS'],
      brief: 'Illustrative concept brief: a gaming community site exploring roster information, recruitment and progression.',
      built: 'Concept direction: an editorial guild portal with class labels, a progression timeline and a sample application modal.'
    },
    {
      id: 'kinto-roast',
      title: 'Kinto Roast',
      category: 'Storefronts',
      hours: null,
      dateOrder: 3,
      light: true,
      bg: 'bg-[#F3EFE6]',
      accent: '#B45309',
      badge: 'DESIGN CONCEPT',
      headline: 'Single-origin specialty coffee',
      sub: 'Roasted weekly in East London',
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=700&q=80',
      tech: ['HTML5', 'Tailwind CSS', 'JS'],
      brief: 'Illustrative concept brief: a coffee roastery site exploring seasonal product presentation and wholesale enquiries.',
      built: 'Concept direction: a tactile storefront with tasting notes, a sample grind selector and a wholesale contact route.'
    },
    {
      id: 'vex-clips',
      title: 'Vex Edits',
      category: 'Creators',
      hours: null,
      dateOrder: 2,
      bg: 'from-[#191118] via-[#110C10] to-[#0A0A0B]',
      accent: '#F472B6',
      badge: 'DESIGN CONCEPT',
      headline: 'High-retention short-form editing',
      sub: 'Reels · TikTok · YouTube Shorts',
      image: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'CSS3', 'JavaScript'],
      brief: 'Illustrative concept brief: a video editor portfolio presenting vertical showreels, service information and package options.',
      built: 'Concept direction: a mobile-first portfolio with vertical video cards, sample performance visuals and Discord contact.'
    },
    {
      id: 'chronos-bot',
      title: 'Chronos Bot',
      category: 'Dashboards',
      hours: null,
      dateOrder: 1,
      bg: 'from-[#0E1815] via-[#0B1110] to-[#0A0A0B]',
      accent: '#10E39A',
      badge: 'DESIGN CONCEPT',
      headline: 'Automated events & timezone sync',
      sub: 'Commands · Premium · Live Shard Status',
      image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=700&q=75',
      tech: ['HTML5', 'Tailwind CSS', 'Searchable Docs JS'],
      brief: 'Illustrative concept brief: a Discord bot documentation site with searchable command references and clear invite information.',
      built: 'Concept direction: a command explorer, sample service-status panel and clear invite action.'
    }
  ];

  const PRICING_TIERS = [
    {
      id: 'starter',
      name: 'Starter',
      price: 10,
      delivery: 'Approx. 24h final delivery',
      tagline: 'One custom page for a landing site or link hub. You supply final copy and imagery; hosting, domain fees and paid integrations are separate.',
      featured: false,
      features: [
        '1 custom hand-coded page',
        'Mobile-first responsive layout',
        'Page metadata and Discord Open Graph tags',
        'Organised HTML/CSS/JS source ZIP',
        '2 rounds of revisions'
      ]
    },
    {
      id: 'standard',
      name: 'Standard',
      price: 25,
      delivery: 'Approx. 24–36h final delivery',
      tagline: 'Up to three pages for a brand, creator or Discord hub. You supply final copy and imagery; hosting, domain fees and backend integrations are separate.',
      featured: true,
      features: [
        'Up to 3 custom pages or deep sections',
        'Interactive modals, filters & animations',
        'Custom icons & tailored typography',
        'Cloudflare Pages / Vercel deploy guide',
        '2 focused feedback rounds'
      ]
    },
    {
      id: 'pro',
      name: 'Pro / Storefront',
      price: 35,
      delivery: 'Approx. 48h final delivery',
      tagline: 'Up to six pages for a larger site or storefront interface. Product and cart UI are included, not payment processing or a production checkout. You supply content; hosting, domain fees and backend integrations are separate.',
      featured: false,
      features: [
        'Up to 6 custom hand-coded pages',
        'Product showcase or cart interface; no built-in payment or order processing',
        'Performance-conscious, lightweight build',
        'Priority handover and deployment notes',
        '2 focused feedback rounds'
      ]
    }
  ];

  const PRICING_ADDONS = [
    { id: 'extra-page', name: 'Extra page', price: 5 },
    { id: 'animations', name: 'Custom GSAP motion', price: 5 },
    { id: 'deploy', name: 'Full live deploy setup', price: 5 },
    { id: 'rush', name: '12h priority rush', price: 10 }
  ];

  const FAQ_ITEMS = [
    {
      topic: 'Delivery',
      q: 'When will I see the first preview?',
      a: 'You receive a first live preview within 24 hours of agreeing the brief. Final delivery is estimated at around 24 hours for Starter, 24–36 hours for Standard and 48 hours for Pro, depending on scope and feedback.'
    },
    {
      topic: 'Pricing & Payment',
      q: 'Are there really zero monthly fees?',
      a: 'Yes. You pay once for the build and receive 100% of the source files. I also walk you through hosting your site completely free on Cloudflare Pages, Vercel, or GitHub Pages—your only optional cost is a custom domain name if you want one.'
    },
    {
      topic: 'Delivery',
      q: 'What do I need to send before you start?',
      a: 'Just the basics: your project or server name, what pages/sections you want, any links (Discord, YouTube, socials, shop), and 1–2 sites or colour palettes you like. Bullet points are plenty.'
    },
    {
      topic: 'Revisions',
      q: 'How do payments and revisions work?',
      a: 'You see the live preview first before final handover. Any colour, copy, or layout tweaks you want are updated directly in chat until you are completely happy with the result.'
    },
    {
      topic: 'Hosting & Files',
      q: 'Can I edit the site myself later?',
      a: 'Absolutely. Because everything is hand-coded in clean, well-commented HTML, CSS, and JS, you (or any developer) can open the files in any editor and update text, links, or images anytime.'
    }
  ];

  /* ---------------------------------------------------------
     2. TOAST & CLIPBOARD COPY
  --------------------------------------------------------- */
  let toastTimer = null;

  function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toast-message');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.dataset.type = type === 'error' ? 'error' : 'success';
    toast.classList.remove('translate-y-6', 'opacity-0', 'pointer-events-none');
    toast.classList.add('translate-y-0', 'opacity-100');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('translate-y-6', 'opacity-0', 'pointer-events-none');
      toast.classList.remove('translate-y-0', 'opacity-100');
    }, 2800);
  }

  function copyText(text, label) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(label || `Copied "${text}"`);
      }).catch(() => fallbackCopy(text, label));
    } else {
      fallbackCopy(text, label);
    }
  }

  function fallbackCopy(text, label) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let copied = false;
    try {
      copied = document.execCommand('copy');
    } catch (_) {}
    document.body.removeChild(ta);
    if (copied) showToast(label || `Copied "${text}"`);
    else showToast('Could not copy automatically — please copy it manually.', 'error');
  }

  document.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('[data-copy]');
    if (copyBtn) {
      const val = copyBtn.getAttribute('data-copy');
      copyText(val, `Copied Discord: ${val}`);
    }
  });

  /* ---------------------------------------------------------
     3. LONDON LIVE CLOCK
  --------------------------------------------------------- */
  function initLondonClock() {
    const navClock = document.getElementById('nav-clock');
    const mobileClock = document.getElementById('mobile-clock');
    const footerClock = document.getElementById('footer-clock');
    if (!navClock && !mobileClock && !footerClock) return;

    const fullFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    });

    const shortFmt = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });

    const tick = () => {
      const now = new Date();
      if (navClock) navClock.textContent = fullFmt.format(now);
      const shortStr = shortFmt.format(now);
      if (mobileClock) mobileClock.textContent = shortStr;
      if (footerClock) footerClock.textContent = shortStr;
    };

    tick();
    setInterval(tick, 1000);
  }

  /* ---------------------------------------------------------
     4. STICKY NAV & MOBILE MENU (WITH FOCUS TRAP)
  --------------------------------------------------------- */
  function initNavigation() {
    const nav = document.getElementById('site-nav');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const menu = document.getElementById('mobile-menu');
    const menuLabel = document.getElementById('mobile-menu-label');

    if (nav) {
      const currentFile = (window.location.pathname.split('/').pop() || 'index.html').toLowerCase();
      const routeAliases = { '': 'index.html', 'index': 'index.html', 'work': 'work.html', 'pricing': 'pricing.html', 'process': 'process.html', 'order': 'order.html' };
      const currentRoute = routeAliases[currentFile.replace(/\.html$/, '')] || currentFile;
      nav.querySelectorAll('.site-nav-links a[href], #mobile-menu a[href]').forEach((link) => {
        const target = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
        if (target && target === currentRoute) {
          link.setAttribute('aria-current', 'page');
          link.classList.add('text-emerald', 'font-medium');
          link.classList.remove('text-muted');
        } else {
          link.removeAttribute('aria-current');
        }
      });
      if (menu) {
        menu.querySelectorAll('a[href]').forEach((link) => {
          const target = (link.getAttribute('href') || '').split('#')[0].toLowerCase();
          if (target && target === currentRoute) {
            link.setAttribute('aria-current', 'page');
            link.classList.add('text-emerald');
            link.classList.remove('text-ink');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }
      const onScroll = () => {
        if (window.scrollY > 20) {
          nav.classList.add('nav-scrolled');
        } else {
          nav.classList.remove('nav-scrolled');
        }
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (menuBtn && menu) {
      let isOpen = false;
      const menuTrap = createFocusTrap(menu);

      const toggleMenu = (forceState) => {
        const nextState = typeof forceState === 'boolean' ? forceState : !isOpen;
        if (nextState === isOpen) return;
        isOpen = nextState;

        menuBtn.setAttribute('aria-expanded', String(isOpen));
        menu.setAttribute('aria-hidden', String(!isOpen));
        if (menuLabel) menuLabel.textContent = isOpen ? 'Close' : 'Menu';

        if (isOpen) {
          menu.classList.remove('hidden');
          menu.classList.add('flex');
          document.body.style.overflow = 'hidden';
          menuTrap.activate();
        } else {
          menu.classList.add('hidden');
          menu.classList.remove('flex');
          document.body.style.overflow = '';
          menuTrap.deactivate();
        }
      };

      menuBtn.addEventListener('click', () => toggleMenu());
      menu.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => toggleMenu(false));
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && isOpen) toggleMenu(false);
      });
    }
  }

  /* ---------------------------------------------------------
     5. MAGNETIC BUTTONS
  --------------------------------------------------------- */
  function initMagneticButtons() {
    const isFinePointer = window.matchMedia('(pointer: fine)').matches;
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isFinePointer && !prefersReducedMotion) {
      document.querySelectorAll('.magnetic-btn').forEach((btn) => {
        btn.addEventListener('mousemove', (e) => {
          const rect = btn.getBoundingClientRect();
          const relX = e.clientX - rect.left - rect.width / 2;
          const relY = e.clientY - rect.top - rect.height / 2;
          btn.style.transform = `translate(${relX * 0.16}px, ${relY * 0.2}px)`;
        });
        btn.addEventListener('mouseleave', () => {
          btn.style.transform = '';
        });
      });
    }
  }

  /* ---------------------------------------------------------
     6. INTRO LOADER, INTERACTIVE AURA HERO & STAT COUNTERS (index.html)
  --------------------------------------------------------- */
  function initHomePage() {
    const loader = document.getElementById('intro-loader');
    const counterEl = document.getElementById('loader-counter');
    const wordmarkEl = document.getElementById('loader-wordmark');
    const skipBtn = document.getElementById('skip-loader');
    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const playHeroReveal = () => {
      const lines = document.querySelectorAll('.reveal-line');
      if (!lines.length) return;
      if (window.gsap && !prefersReducedMotion) {
        gsap.fromTo(
          lines,
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, stagger: 0.1, ease: 'power3.out' }
        );
      }
    };

    if (loader) {
      const alreadySeen = safeSessionGet('cloudy_intro_done') === '1';
      let dismissed = false;

      const dismissLoader = (instant = false) => {
        if (dismissed) return;
        dismissed = true;
        safeSessionSet('cloudy_intro_done', '1');

        if (instant || prefersReducedMotion) {
          loader.style.display = 'none';
          playHeroReveal();
          return;
        }

        loader.dataset.dismissed = '1';
        loader.style.transition = 'transform 0.28s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.28s ease';
        loader.style.transform = 'translateY(-100%)';
        loader.style.opacity = '0';
        loader.style.pointerEvents = 'none';
        setTimeout(() => {
          loader.style.display = 'none';
          playHeroReveal();
        }, 280);
      };

      // Bind Skip, click, and Escape immediately so user controls never fail
      if (skipBtn) {
        skipBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          dismissLoader(false);
        });
      }
      loader.addEventListener('click', () => dismissLoader(false));
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !dismissed) {
          dismissLoader(false);
        }
      });

      if (alreadySeen || prefersReducedMotion) {
        dismissLoader(true);
      } else {
        if (wordmarkEl) {
          requestAnimationFrame(() => {
            wordmarkEl.style.transition = 'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)';
            wordmarkEl.classList.remove('translate-y-full');
          });
        }

        // The inline loader owns the single countdown. Dismiss on that exact 100% frame.
        const handleIntroComplete = () => dismissLoader(false);
        window.addEventListener('cloudy:intro-complete', handleIntroComplete, { once: true });
        if (window.__cloudyIntroComplete) dismissLoader(false);
      }
    }

    // Interactive Aura Hero Browser Mockup
    const tiltCard = document.getElementById('hero-tilt-card');
    if (tiltCard) {
      const auraViews = {
        products: document.getElementById('aura-view-products'),
        about: document.getElementById('aura-view-about'),
        journal: document.getElementById('aura-view-journal')
      };

      const setAuraTab = (tabName) => {
        Object.keys(auraViews).forEach((key) => {
          if (auraViews[key]) {
            auraViews[key].classList.toggle('hidden', key !== tabName);
          }
        });
        tiltCard.querySelectorAll('[data-aura-tab]').forEach((btn) => {
          const isActive = btn.getAttribute('data-aura-tab') === tabName;
          btn.setAttribute('aria-selected', String(isActive));
          btn.classList.toggle('text-ink', isActive);
          btn.classList.toggle('font-medium', isActive);
          btn.classList.toggle('text-muted', !isActive);
        });
      };

      tiltCard.querySelectorAll('[data-aura-tab]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          setAuraTab(btn.getAttribute('data-aura-tab'));
        });
      });

      let auraCartCount = 0;
      const cartCountEl = document.getElementById('aura-cart-count');
      const cartBtn = document.getElementById('aura-cart-btn');

      tiltCard.querySelectorAll('[data-aura-add]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          auraCartCount += 1;
          if (cartCountEl) cartCountEl.textContent = String(auraCartCount);
          const item = btn.getAttribute('data-aura-add') || 'Item';
          showToast(`Added "${item}" to Aura preview cart`);
        });
      });

      if (cartBtn) {
        cartBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          if (auraCartCount > 0) {
            auraCartCount = 0;
            if (cartCountEl) cartCountEl.textContent = '0';
            showToast('Cleared Aura preview cart');
          } else {
            showToast('Aura preview cart is empty — click an item to test');
          }
        });
      }

      if (window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion) {
        tiltCard.addEventListener('mousemove', (e) => {
          const rect = tiltCard.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          tiltCard.style.transform = `rotateX(${(-y * 10).toFixed(2)}deg) rotateY(${(x * 12).toFixed(2)}deg) translateY(-4px)`;
        });
        tiltCard.addEventListener('mouseleave', () => {
          tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg) translateY(0px)';
        });
      }
    }

    // Animated Stat Counters
    const counters = document.querySelectorAll('.stat-counter');
    if (counters.length && 'IntersectionObserver' in window) {
      const obs = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseFloat(el.dataset.target || '0');
          const prefix = el.dataset.prefix || '';
          const suffix = el.dataset.suffix || '';
          const decimals = parseInt(el.dataset.decimals || '0', 10);

          if (prefersReducedMotion) {
            el.textContent = `${prefix}${target.toFixed(decimals)}${suffix}`;
            observer.unobserve(el);
            return;
          }

          const duration = 1100;
          const start = performance.now();

          const step = (now) => {
            const t = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - t, 3);
            const val = (target * eased).toFixed(decimals);
            el.textContent = `${prefix}${val}${suffix}`;
            if (t < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
          observer.unobserve(el);
        });
      }, { threshold: 0.4 });

      counters.forEach((c) => obs.observe(c));
    }
  }

  /* ---------------------------------------------------------
     7. WORK PAGE: PORTFOLIO GRID, BEFORE/AFTER SLIDER & SHAREABLE MODAL
  --------------------------------------------------------- */
  function initWorkPage() {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    let activeFilter = 'All';
    let sortMode = 'Latest';
    let currentFilteredList = [...PROJECTS];
    let currentModalProjectId = null;

    const PROJECT_PREVIEWS = {
      'donut-crew': `
        <div class="my-auto space-y-2.5">
          <div class="flex items-center justify-between gap-2">
            <span class="font-mono text-[8px] uppercase tracking-[.18em] text-sky-200">DONUTSMP COMMUNITY</span>
            <span class="rounded-full bg-sky-300/15 border border-sky-200/20 px-2 py-1 text-[8px] text-sky-100">JOIN THE CREW -></span>
          </div>
          <h2 class="font-sans font-bold text-xl sm:text-2xl leading-[1.05] tracking-tight">A place to play<br><span class="text-sky-200">together.</span></h2>
          <p class="text-[9px] text-white/65 max-w-[230px] leading-relaxed">Build, trade and meet other DonutSMP players.</p>
          <div class="flex flex-wrap gap-1.5 font-mono text-[8px] text-white/70"><span class="rounded-full bg-white/10 px-2 py-1">BUILDING</span><span class="rounded-full bg-white/10 px-2 py-1">MIDDLEMAN</span><span class="rounded-full bg-white/10 px-2 py-1">COMMUNITY</span></div>
        </div>`,
      'nova': `
        <div class="grid grid-cols-12 gap-2.5 items-center my-auto">
          <div class="col-span-7">
            <span class="inline-block px-2 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-400/30 font-mono text-[9px] text-indigo-300 mb-1.5"> 20,418 ONLINE</span>
            <h2 class="font-sans font-bold text-base sm:text-lg leading-[1.1] tracking-tight">A gaming hub that feels like home</h2>
            <span class="mt-2 inline-block px-2.5 py-1 rounded bg-indigo-500 text-white text-[9px] font-semibold">Join Discord -></span>
          </div>
          <div class="col-span-5 rounded-lg bg-black/55 border border-white/10 p-2.5 space-y-1.5 font-mono text-[8px]">
            <div class="flex justify-between text-indigo-300"><span># general</span><span>142</span></div>
            <div class="flex justify-between text-white/80"><span>VOICE / Scrims</span><span>18/20</span></div>
            <div class="flex justify-between text-white/60"><span> Cup</span><span>LIVE</span></div>
          </div>
        </div>`,
      'palmer': `
        <div class="grid grid-cols-12 gap-2.5 items-center my-auto">
          <div class="col-span-6">
            <span class="font-mono text-[8px] uppercase tracking-wider text-black/50">AW26 Capsule</span>
            <h2 class="font-sans font-bold text-base sm:text-lg leading-[1.05] tracking-tight mt-0.5">Good Clothes Further™</h2>
            <span class="mt-2 inline-block px-2.5 py-1 rounded-full bg-[#E05A47] text-white text-[9px] font-semibold">Shop Drop -></span>
          </div>
          <div class="col-span-6 grid grid-cols-2 gap-1.5">
            <div class="rounded-lg bg-white/85 border border-black/10 p-1.5">
              <div class="h-11 rounded bg-[#D5D0C5] mb-1"></div>
              <div class="font-sans font-semibold text-[8px] truncate">Boxy Hoodie</div>
              <div class="font-mono text-[8px] text-black/60">£78</div>
            </div>
            <div class="rounded-lg bg-white/85 border border-black/10 p-1.5">
              <div class="h-11 rounded bg-[#222224] mb-1"></div>
              <div class="font-sans font-semibold text-[8px] truncate">Work Jacket</div>
              <div class="font-mono text-[8px] text-black/60">£115</div>
            </div>
          </div>
        </div>`,
      'kairo-status': `
        <div class="my-auto space-y-2">
          <div class="flex items-center justify-between">
            <h2 class="font-sans font-bold text-base sm:text-lg tracking-tight">All Systems Operational</h2>
            <span class="px-2 py-0.5 rounded bg-emerald/15 text-emerald font-mono text-[8px]">SAMPLE STATUS UI</span>
          </div>
          <div class="rounded-lg bg-black/50 border border-white/10 p-2.5 space-y-1.5">
            <div class="flex justify-between font-mono text-[8px]"><span>EU-West Cluster</span><span class="text-emerald">11ms</span></div>
            <div class="grid grid-cols-12 gap-1 h-2.5">
              <span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span>
              <span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald/60"></span>
              <span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span><span class="rounded-sm bg-emerald"></span>
            </div>
          </div>
        </div>`,
      'kaizen-yt': `
        <div class="grid grid-cols-12 gap-2.5 items-center my-auto">
          <div class="col-span-6">
            <span class="font-mono text-[8px] text-amber-400">CREATOR CONCEPT</span>
            <h2 class="font-sans font-bold text-base sm:text-lg leading-[1.08] mt-0.5">Films, LUTs &amp; Creator Kit</h2>
            <span class="mt-2 inline-block px-2.5 py-1 rounded-full bg-amber-400 text-bg text-[9px] font-semibold">Get LUT Pack</span>
          </div>
          <div class="col-span-6 rounded-lg bg-black/60 border border-white/10 p-2 flex flex-col justify-between h-20">
            <div class="flex justify-between font-mono text-[7px] text-white/60"><span>LATEST FILM</span><span>4K</span></div>
            <div class="mx-auto w-6 h-6 rounded-full bg-amber-400 text-bg flex items-center justify-center text-[9px] font-bold">Play</div>
            <div class="font-sans text-[8px] font-medium truncate">Tokyo Night Color Grade</div>
          </div>
        </div>`,
      'veloce-rp': `
        <div class="my-auto space-y-2">
          <div class="flex items-center justify-between">
            <h2 class="font-sans font-bold text-base sm:text-lg tracking-tight">Season 3: Midnight Run</h2>
            <span class="px-2 py-0.5 rounded bg-purple-400/20 text-purple-300 font-mono text-[8px]">114/128 LIVE</span>
          </div>
          <div class="rounded-lg bg-black/55 border border-white/10 px-3 py-2 flex items-center justify-between font-mono text-[8px]">
            <span class="text-white/80">connect play.velocerp.gg</span>
            <span class="px-2 py-0.5 rounded bg-purple-400 text-bg font-semibold">COPY IP</span>
          </div>
        </div>`,
      'solis-audio': `
        <div class="my-auto space-y-2">
          <div class="flex items-center justify-between">
            <h2 class="font-sans font-bold text-base sm:text-lg tracking-tight">Solis Tube Saturator</h2>
            <span class="font-mono text-[9px] text-sky-400">$39 · VST3</span>
          </div>
          <div class="rounded-lg bg-black/55 border border-white/10 p-2 flex items-center justify-between gap-2">
            <span class="px-2 py-0.5 rounded bg-sky-400 text-bg font-mono text-[8px] font-bold">A/B WET</span>
            <div class="flex-1 flex items-center gap-1 h-5">
              <span class="flex-1 h-2 bg-sky-400/60 rounded"></span><span class="flex-1 h-4 bg-sky-400 rounded"></span><span class="flex-1 h-3 bg-sky-400/70 rounded"></span>
              <span class="flex-1 h-5 bg-sky-400 rounded"></span><span class="flex-1 h-3 bg-sky-400/80 rounded"></span><span class="flex-1 h-2 bg-sky-400/50 rounded"></span>
            </div>
            <span class="font-mono text-[8px] text-white/75">+6.4dB</span>
          </div>
        </div>`,
      'mira-dev': `
        <div class="my-auto space-y-2">
          <h2 class="font-sans font-bold text-base sm:text-lg leading-[1.1] tracking-tight">Interfaces built with precision</h2>
          <div class="grid grid-cols-2 gap-1.5 font-mono text-[8px]">
            <div class="rounded bg-black/45 border border-white/10 p-2">
              <div class="text-emerald font-semibold">ui-primitives</div>
              <div class="text-white/60 mt-0.5"> 1.4k · Zero deps</div>
            </div>
            <div class="rounded bg-black/45 border border-white/10 p-2">
              <div class="text-ink font-semibold">motion-spring</div>
              <div class="text-white/60 mt-0.5"> 890 · 1.8KB</div>
            </div>
          </div>
        </div>`,
      'pulse-metrics': `
        <div class="my-auto space-y-2">
          <div class="flex items-center justify-between">
            <h2 class="font-sans font-bold text-base sm:text-lg tracking-tight">Edge Webhook Telemetry</h2>
            <span class="font-mono text-[8px] text-blue-400">99.99% OK</span>
          </div>
          <div class="grid grid-cols-3 gap-1.5 font-mono text-[8px] text-center">
            <div class="rounded bg-black/50 border border-white/10 p-1.5"><div class="text-blue-400 font-bold">8ms</div><div class="text-white/60">LON</div></div>
            <div class="rounded bg-black/50 border border-white/10 p-1.5"><div class="text-blue-400 font-bold">24ms</div><div class="text-white/60">NYC</div></div>
            <div class="rounded bg-black/50 border border-white/10 p-1.5"><div class="text-blue-400 font-bold">41ms</div><div class="text-white/60">TYO</div></div>
          </div>
        </div>`,
      'aether-guild': `
        <div class="my-auto space-y-2">
          <div class="flex items-center justify-between">
            <h2 class="font-sans font-bold text-base sm:text-lg tracking-tight">World #38 Mythic Roster</h2>
            <span class="px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-mono text-[8px]">8/8 CLEARED</span>
          </div>
          <div class="flex flex-wrap gap-1.5 font-mono text-[8px]">
            <span class="px-2 py-1 rounded bg-black/55 border border-amber-400/30 text-amber-300"> Fire Mage (High)</span>
            <span class="px-2 py-1 rounded bg-black/55 border border-white/15 text-white/80"> Disc Priest (Open)</span>
          </div>
        </div>`,
      'kinto-roast': `
        <div class="grid grid-cols-12 gap-2.5 items-center my-auto">
          <div class="col-span-6">
            <span class="font-mono text-[8px] uppercase text-amber-800">East London</span>
            <h2 class="font-sans font-bold text-base sm:text-lg leading-[1.08] mt-0.5">Single-Origin Specialty Beans</h2>
            <span class="mt-2 inline-block px-2.5 py-1 rounded-full bg-amber-800 text-white text-[9px] font-semibold">Order Beans</span>
          </div>
          <div class="col-span-6 rounded-lg bg-white/85 border border-black/10 p-2 space-y-1">
            <div class="font-mono text-[7px] uppercase text-amber-800">Ethiopia · Washed</div>
            <div class="font-sans font-bold text-[10px]">Yirgacheffe Worka</div>
            <div class="font-mono text-[8px] text-black/60">Bergamot · Peach · £14</div>
          </div>
        </div>`,
      'vex-clips': `
        <div class="grid grid-cols-12 gap-2.5 items-center my-auto">
          <div class="col-span-7">
            <span class="font-mono text-[8px] text-pink-400">15.4M ORGANIC VIEWS</span>
            <h2 class="font-sans font-bold text-base sm:text-lg leading-[1.08] mt-0.5">High-Retention Short-Form</h2>
            <span class="mt-2 inline-block px-2.5 py-1 rounded-full bg-pink-400 text-bg text-[9px] font-semibold">Book Edit Pack</span>
          </div>
          <div class="col-span-5 rounded-lg bg-black/55 border border-white/10 p-2 font-mono text-[8px] space-y-1">
            <div class="text-pink-400 font-bold">78.4%</div>
            <div class="text-white/75">Avg. 30s Retention</div>
            <div class="text-white/50">Reels · Shorts</div>
          </div>
        </div>`,
      'chronos-bot': `
        <div class="my-auto space-y-2">
          <div class="flex items-center justify-between">
            <h2 class="font-sans font-bold text-base sm:text-lg tracking-tight">Timezone-Smart Events</h2>
            <span class="px-2 py-0.5 rounded bg-emerald/20 text-emerald font-mono text-[8px]">4,812 SERVERS</span>
          </div>
          <div class="rounded-lg bg-black/55 border border-white/10 px-3 py-2 font-mono text-[8px] flex items-center justify-between">
            <span class="text-emerald">/event create <span class="text-white/70">title:Scrims</span></span>
            <span class="px-2 py-0.5 rounded bg-emerald text-bg font-bold">Add Bot</span>
          </div>
        </div>`
    };

    const getOrderedProjects = () => {
      const list = activeFilter === 'All'
        ? [...PROJECTS]
        : PROJECTS.filter((p) => p.category === activeFilter);

      if (sortMode === 'Fastest') {
        list.sort((a, b) => a.hours - b.hours);
      } else {
        list.sort((a, b) => b.dateOrder - a.dateOrder);
      }
      return list;
    };

    const renderProjects = () => {
      const list = getOrderedProjects();
      currentFilteredList = list;

      grid.innerHTML = list.map((p) => {
        const isLight = Boolean(p.light);
        const cardSurface = isLight
          ? `${p.bg} text-[#171717]`
          : `bg-gradient-to-br ${p.bg} text-white`;
        const chromeBg = isLight ? 'bg-black/[0.05] border-black/10 text-black/65' : 'bg-black/45 border-white/10 text-white/70';
        const borderSub = isLight ? 'border-black/10 text-black/60' : 'border-white/10 text-white/60';
        const pillBg = isLight ? 'bg-black/10 text-[#171717]' : 'bg-white/10 text-white/90';

        const customBody = PROJECT_PREVIEWS[p.id] || `
          <div class="my-auto py-2">
            <span class="inline-block px-2 py-0.5 rounded font-mono text-[9px] mb-1.5 ${pillBg}">${p.badge}</span>
            <h2 class="font-sans font-bold text-lg sm:text-xl leading-[1.1] tracking-tight max-w-xs">${p.headline}</h2>
          </div>`;

        return `
          <article tabindex="0" role="button" aria-label="Open ${p.title} case study" class="group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald rounded-xl" data-project-id="${p.id}">
            <div class="aspect-[16/10] rounded-xl overflow-hidden border border-white/10 bg-surface">
              ${p.id === 'donut-crew' ? `
                <img src="${p.image}" alt="${p.title} website preview" class="block w-full h-full object-cover" loading="lazy" />
              ` : `
                <div class="w-full h-full ${cardSurface} flex flex-col justify-between relative overflow-hidden transition-transform duration-500 ease-out group-hover:scale-[1.03]">
                  <img src="${p.image}" alt="${p.title} preview" class="absolute inset-0 w-full h-full object-cover ${isLight ? 'opacity-15' : 'opacity-20 mix-blend-luminosity'}" loading="lazy" />
                  <div class="relative z-10 px-3.5 py-2 border-b ${chromeBg} flex items-center justify-between text-[9px] font-mono">
                    <div class="flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-current opacity-60"></span><span class="w-1.5 h-1.5 rounded-full bg-current opacity-35"></span><span class="font-sans font-semibold text-[10px] ml-0.5">${p.title}</span></div>
                    <span class="px-1.5 py-0.5 rounded ${pillBg}">${p.badge}</span>
                  </div>
                  <div class="relative z-10 px-4 py-2 flex-1 flex flex-col justify-center">${customBody}</div>
                  <div class="relative z-10 px-4 py-2 flex justify-between text-[9px] font-mono border-t ${borderSub} ${isLight ? 'bg-black/[0.03]' : 'bg-black/30'}"><span>${p.sub}</span><span class="font-semibold">Live Preview -></span></div>
                </div>
              `}
            </div>
            <div class="mt-3 flex items-center justify-between text-xs sm:text-sm">
              <span class="font-medium text-ink group-hover:text-emerald transition-colors">${p.title}</span>
              <span class="text-muted">${p.category} / ${p.hours ? `Built in ${p.hours}h` : p.badge}</span>
            </div>
            <a class="project-detail-link" href="projects/${p.id}.html" aria-label="View ${p.title} project details">View project details -></a>
          </article>
        `;
      }).join('');
    };

    renderProjects();

    // Filter chips
    document.querySelectorAll('.filter-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        activeFilter = chip.getAttribute('data-filter') || 'All';
        document.querySelectorAll('.filter-chip').forEach((c) => {
          c.classList.remove('active', 'bg-emerald', 'text-bg');
          c.classList.add('bg-white/[0.03]', 'border', 'border-white/10', 'text-muted');
        });
        chip.classList.add('active', 'bg-emerald', 'text-bg');
        chip.classList.remove('bg-white/[0.03]', 'border', 'border-white/10', 'text-muted');
        renderProjects();
      });
    });

    // Sort toggle
    const sortToggle = document.getElementById('sort-toggle');
    const sortLabel = document.getElementById('sort-label');
    if (sortToggle && sortLabel) {
      sortToggle.addEventListener('click', () => {
        sortMode = sortMode === 'Latest' ? 'Fastest' : 'Latest';
        sortLabel.textContent = sortMode;
        renderProjects();
      });
    }

    // Card click or Enter/Space -> Case Study Modal
    grid.addEventListener('click', (e) => {
      const card = e.target.closest('[data-project-id]');
      if (e.target.closest('a')) return;
      if (card) openCaseStudy(card.getAttribute('data-project-id'));
    });
    grid.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        if (e.target.closest('a')) return;
        const card = e.target.closest('[data-project-id]');
        if (card) {
          e.preventDefault();
          openCaseStudy(card.getAttribute('data-project-id'));
        }
      }
    });

    // Before / After Interactive Slider
    const baContainer = document.getElementById('ba-container');
    const baBefore = document.getElementById('ba-before-layer');
    const baDivider = document.getElementById('ba-divider');

    if (baContainer && baBefore && baDivider) {
      let percent = 50;
      let dragging = false;

      const setSlider = (pct) => {
        percent = Math.max(5, Math.min(95, pct));
        baBefore.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;
        baDivider.style.left = `${percent}%`;
        baContainer.setAttribute('aria-valuenow', String(Math.round(percent)));
      };

      const updateFromClientX = (clientX) => {
        const rect = baContainer.getBoundingClientRect();
        const pct = ((clientX - rect.left) / rect.width) * 100;
        setSlider(pct);
      };

      baContainer.addEventListener('mousedown', (e) => {
        dragging = true;
        updateFromClientX(e.clientX);
      });
      window.addEventListener('mousemove', (e) => {
        if (dragging) updateFromClientX(e.clientX);
      });
      window.addEventListener('mouseup', () => {
        dragging = false;
      });

      baContainer.addEventListener('touchstart', (e) => {
        if (e.touches[0]) updateFromClientX(e.touches[0].clientX);
      }, { passive: true });
      baContainer.addEventListener('touchmove', (e) => {
        if (e.touches[0]) updateFromClientX(e.touches[0].clientX);
      }, { passive: true });

      baContainer.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') setSlider(percent - 5);
        if (e.key === 'ArrowRight') setSlider(percent + 5);
      });
    }

    // Case Study Modal Logic (Shareable ?project= URLs + Prev/Next + Focus Trap)
    const modal = document.getElementById('case-modal');
    const backdrop = document.getElementById('case-modal-backdrop');
    const closeBtn = document.getElementById('case-modal-close');
    const prevBtn = document.getElementById('case-modal-prev');
    const nextBtn = document.getElementById('case-modal-next');
    const counterBadge = document.getElementById('case-modal-counter');
    const modalTrap = createFocusTrap(modal);

    const syncProjectQueryParam = (projectId) => {
      try {
        const url = new URL(window.location.href);
        if (projectId) {
          url.searchParams.set('project', projectId);
        } else {
          url.searchParams.delete('project');
        }
        window.history.replaceState(null, '', url.toString());
      } catch (_) {}
    };

    const closeModal = () => {
      if (!modal || modal.classList.contains('hidden')) return;
      modal.classList.add('hidden');
      document.body.style.overflow = '';
      currentModalProjectId = null;
      syncProjectQueryParam(null);
      modalTrap.deactivate();
    };

    const cycleModalProject = (delta) => {
      if (!currentModalProjectId) return;
      const navList = currentFilteredList.some((item) => item.id === currentModalProjectId)
        ? currentFilteredList
        : PROJECTS;
      const idx = navList.findIndex((item) => item.id === currentModalProjectId);
      if (idx === -1) return;
      const nextIdx = (idx + delta + navList.length) % navList.length;
      openCaseStudy(navList[nextIdx].id, true);
    };

    if (backdrop) backdrop.addEventListener('click', closeModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (prevBtn) prevBtn.addEventListener('click', () => cycleModalProject(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => cycleModalProject(1));

    document.addEventListener('keydown', (e) => {
      if (!modal || modal.classList.contains('hidden')) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        cycleModalProject(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        cycleModalProject(1);
      }
    });

    window.openCaseStudy = (projectId, keepFocus = false) => {
      const p = PROJECTS.find((item) => item.id === projectId) || PROJECTS[0];
      if (!modal || !p) return;

      const wasHidden = modal.classList.contains('hidden');
      currentModalProjectId = p.id;
      syncProjectQueryParam(p.id);

      const navList = currentFilteredList.some((item) => item.id === p.id)
        ? currentFilteredList
        : PROJECTS;
      const activeIdx = navList.findIndex((item) => item.id === p.id);
      if (counterBadge && activeIdx !== -1) {
        counterBadge.textContent = `${activeIdx + 1} / ${navList.length}`;
      }

      document.getElementById('case-modal-category').textContent = p.category;
      document.getElementById('case-modal-time').textContent = p.hours ? `Built in ${p.hours}h` : p.badge;
      document.getElementById('case-modal-title').textContent = p.title;
      document.getElementById('case-modal-brief').textContent = p.brief;
      document.getElementById('case-modal-built').textContent = p.built;

      const techEl = document.getElementById('case-modal-tech');
      techEl.innerHTML = p.tech.map((t) =>
        `<span class="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/10 font-mono text-[11px] text-ink">${t}</span>`
      ).join('');

      const galleryEl = document.getElementById('case-modal-gallery');
      galleryEl.className = 'pb-8';
      const isLight = Boolean(p.light);
      const frameBg = isLight
        ? `${p.bg} text-[#171717]`
        : `bg-gradient-to-br ${p.bg} text-white`;
      const borderCol = isLight ? 'border-black/10' : 'border-white/10';
      const subTextCol = isLight ? 'text-black/60' : 'text-white/60';
      const inactiveTabCls = isLight ? 'bg-black/10 text-[#171717]' : 'bg-white/10 text-white/90';

      galleryEl.innerHTML = `
        <div class="rounded-xl border border-white/15 bg-[#0A0A0B] overflow-hidden">
          <div class="px-4 py-2.5 border-b border-white/10 bg-white/[0.03] flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-center gap-1.5">
              <span class="w-2.5 h-2.5 rounded-full bg-white/25"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-white/15"></span>
              <span class="w-2.5 h-2.5 rounded-full bg-white/15"></span>
              <span class="ml-2 font-mono text-[11px] text-muted">https://${p.id}.cloudy-web.uk</span>
            </div>
            <div class="flex items-center gap-1.5 font-mono text-[11px]">
              <button type="button" data-preview-mode="desktop" class="px-2.5 py-1 rounded bg-emerald text-bg font-semibold transition-colors">Desktop</button>
              <button type="button" data-preview-mode="mobile" class="px-2.5 py-1 rounded bg-white/10 text-muted hover:text-ink transition-colors">Mobile</button>
            </div>
          </div>

          <div class="p-4 sm:p-6 bg-[#070708] flex justify-center">
            <div id="live-demo-frame" class="w-full transition-all duration-300 rounded-xl border border-white/10 p-5 sm:p-7 relative overflow-hidden ${frameBg}">
              <img src="${p.image}" alt="${p.title} visual" class="absolute inset-0 w-full h-full object-cover ${isLight ? 'opacity-20' : 'opacity-25 mix-blend-luminosity'} pointer-events-none" />
              <div class="relative z-10 flex flex-wrap items-center justify-between gap-2 text-xs pb-4 border-b ${borderCol}">
                <span class="font-bold flex items-center gap-2">
                  <span class="w-2 h-2 rounded-full" style="background:${p.accent}"></span>${p.title}
                </span>
                <div class="flex items-center gap-1.5 font-mono text-[10px]">
                  <button type="button" data-demo-tab="overview" class="demo-tab px-2.5 py-1 rounded font-semibold" style="background:${p.accent}; color:#0A0A0B;">Overview</button>
                  <button type="button" data-demo-tab="features" class="demo-tab px-2.5 py-1 rounded ${inactiveTabCls}">Features</button>
                  <button type="button" data-demo-tab="specs" class="demo-tab px-2.5 py-1 rounded ${inactiveTabCls}">Specs</button>
                </div>
              </div>

              <div id="live-demo-body" class="relative z-10 py-6">
                ${PROJECT_PREVIEWS[p.id] || `<span class="inline-block px-2.5 py-0.5 rounded-full font-mono text-[10px] mb-3 ${inactiveTabCls}">${p.badge}</span><h4 class="font-sans font-bold text-2xl sm:text-3xl tracking-tight max-w-md">${p.headline}</h4><p class="mt-2 text-xs sm:text-sm opacity-80 max-w-lg">${p.built}</p>`}
              </div>

              <div class="relative z-10 pt-3 border-t ${borderCol} ${subTextCol} flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
                <span>${p.sub}</span>
                <span>99/100 Lighthouse · Hand-coded</span>
              </div>
            </div>
          </div>
        </div>
      `;

      const frame = document.getElementById('live-demo-frame');
      if (frame) {
        frame.classList.add('demo-viewport');
        frame.dataset.concept = `EXAMPLE CONCEPT · ${String(p.category || 'WEBSITE').toUpperCase()}`;
        frame.dataset.previewUrl = p.id === 'nova' ? 'preview://nova-hub.gg' : p.id === 'palmer' ? 'preview://palmer.store' : `preview://${p.id}.concept`;
      }
      const demoBody = document.getElementById('live-demo-body');
      galleryEl.querySelectorAll('[data-preview-mode]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const isMobile = btn.getAttribute('data-preview-mode') === 'mobile';
          frame.style.maxWidth = isMobile ? '360px' : '100%';
          galleryEl.querySelectorAll('[data-preview-mode]').forEach((b) => {
            b.className = 'px-2.5 py-1 rounded bg-white/10 text-muted hover:text-ink transition-colors';
          });
          btn.className = 'px-2.5 py-1 rounded bg-emerald text-bg font-semibold transition-colors';
        });
      });

      const tabCardBg = isLight ? 'bg-white/75 backdrop-blur-md' : 'bg-black/45 backdrop-blur-md';
      const tabContent = {
        overview: PROJECT_PREVIEWS[p.id] || `<span class="inline-block px-2.5 py-0.5 rounded-full font-mono text-[10px] mb-3 ${inactiveTabCls}">${p.badge}</span><h4 class="font-sans font-bold text-2xl sm:text-3xl tracking-tight max-w-md">${p.headline}</h4><p class="mt-2 text-xs sm:text-sm opacity-80 max-w-lg">${p.built}</p>`,
        features: `<div class="grid grid-cols-1 sm:grid-cols-2 gap-3">${p.tech.map((t) => `<div class="p-3 rounded-lg ${tabCardBg} font-mono text-xs"> ${t}</div>`).join('')}</div>`,
        specs: `<div class="grid grid-cols-3 gap-3 text-center"><div class="p-3 rounded-lg ${tabCardBg}"><div class="font-bold text-xl">99/100</div><div class="font-mono text-[10px] opacity-70">Speed</div></div><div class="p-3 rounded-lg ${tabCardBg}"><div class="font-bold text-xl">${p.hours ? `${p.hours}h` : p.badge}</div><div class="font-mono text-[10px] opacity-70">${p.hours ? "Turnaround" : "Project type"}</div></div><div class="p-3 rounded-lg ${tabCardBg}"><div class="font-bold text-xl">£0/mo</div><div class="font-mono text-[10px] opacity-70">Hosting</div></div></div>`
      };

      galleryEl.querySelectorAll('[data-demo-tab]').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          const key = tabBtn.getAttribute('data-demo-tab');
          demoBody.innerHTML = tabContent[key];
          galleryEl.querySelectorAll('[data-demo-tab]').forEach((t) => {
            t.style.background = '';
            t.style.color = '';
            t.className = `demo-tab px-2.5 py-1 rounded ${inactiveTabCls}`;
          });
          tabBtn.style.background = p.accent;
          tabBtn.style.color = '#0A0A0B';
        });
      });

      const orderBtn = document.getElementById('case-modal-order-btn');
      if (orderBtn) {
        orderBtn.onclick = () => {
          safeSessionSet('cloudy_prefill', JSON.stringify({
            package: `${p.category} build (like ${p.title})`
          }));
          window.location.href = 'order.html';
        };
      }

      if (wasHidden) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        if (!keepFocus) {
          modalTrap.activate(closeBtn);
        }
      }
    };

    // Check URL query ?project=...
    const params = new URLSearchParams(window.location.search);
    const requestedProject = params.get('project');
    if (requestedProject) {
      openCaseStudy(requestedProject);
    }
  }

  /* ---------------------------------------------------------
     8. PRICING PAGE, MULTI-CURRENCY TOGGLE & QUOTE CONFIGURATOR
  --------------------------------------------------------- */
  function initPricingPage() {
    const colsContainer = document.getElementById('pricing-columns');
    const tierPillsEl = document.getElementById('quote-tier-pills');
    const addonPillsEl = document.getElementById('quote-addon-pills');
    const totalNumberEl = document.getElementById('quote-total-number');
    const currencySymbolEl = document.getElementById('quote-currency-symbol');
    const currencyLabelEl = document.getElementById('quote-currency-label');
    const deliveryDateEl = document.getElementById('quote-delivery-date');
    const applyBtn = document.getElementById('apply-quote-btn');

    if (!colsContainer) return;

    let selectedTierId = 'standard';
    const selectedAddons = new Set();

    const params = new URLSearchParams(window.location.search);
    const urlCurrency = (params.get('currency') || 'GBP').toUpperCase();
    let activeCurrency = STUDIO_CONFIG.currencies[urlCurrency] ? urlCurrency : 'GBP';

    const convertPrice = (basePrice) => {
      const cfg = STUDIO_CONFIG.currencies[activeCurrency] || STUDIO_CONFIG.currencies.GBP;
      return Math.round(basePrice * cfg.rate);
    };

    const getCurrencySymbol = () =>
      (STUDIO_CONFIG.currencies[activeCurrency] || STUDIO_CONFIG.currencies.GBP).symbol;

    const renderPricingColumns = () => {
      const sym = getCurrencySymbol();
      colsContainer.innerHTML = PRICING_TIERS.map((tier, idx) => {
        const borderClass = idx < 2 ? 'lg:border-r border-b lg:border-b-0 border-white/10' : '';
        const highlightBg = tier.featured ? 'bg-white/[0.025]' : '';
        const displayPrice = convertPrice(tier.price);

        return `
          <div class="p-7 sm:p-10 ${borderClass} ${highlightBg} flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-4">
                <span class="font-mono text-xs uppercase tracking-widest ${tier.featured ? 'text-emerald' : 'text-muted'}">${tier.name}</span>
                ${tier.featured ? '<span class="px-2.5 py-0.5 rounded-full bg-emerald/15 border border-emerald/40 font-mono text-[10px] text-emerald">Most popular</span>' : ''}
              </div>
              <div class="flex items-baseline gap-2">
                <span class="font-sans font-bold text-5xl sm:text-6xl tracking-tight text-ink">${sym}${displayPrice}</span>
                <span class="font-mono text-xs text-muted">one-time · ${tier.delivery}</span>
              </div>
              <p class="mt-3 text-sm text-muted">${tier.tagline}</p>

              <ul class="mt-7 space-y-3 text-sm text-ink/90 hairline-t pt-6">
                ${tier.features.map((f) => `
                  <li class="flex items-start gap-2.5">
                    <span class="text-emerald font-mono text-xs mt-0.5"></span>
                    <span>${f}</span>
                  </li>
                `).join('')}
              </ul>
            </div>

            <div class="mt-8 pt-4">
              <button type="button" data-select-tier="${tier.id}" class="w-full py-3.5 rounded-full font-sans font-medium text-sm transition-colors ${tier.featured ? 'bg-emerald text-bg hover:opacity-90' : 'border border-white/20 text-ink hover:border-emerald hover:text-emerald'}">
                Select ${tier.name} ->
              </button>
            </div>
          </div>
        `;
      }).join('');
    };

    const updateQuoteUI = () => {
      const sym = getCurrencySymbol();
      const tier = PRICING_TIERS.find((t) => t.id === selectedTierId) || PRICING_TIERS[1];
      let total = convertPrice(tier.price);
      selectedAddons.forEach((id) => {
        const found = PRICING_ADDONS.find((a) => a.id === id);
        if (found) total += convertPrice(found.price);
      });

      if (currencySymbolEl) currencySymbolEl.textContent = sym;
      if (totalNumberEl) totalNumberEl.textContent = String(total);
      if (currencyLabelEl) currencyLabelEl.textContent = `${activeCurrency} · one-time`;

      if (deliveryDateEl) {
        if (selectedAddons.has('rush')) {
          deliveryDateEl.textContent = 'Estimated delivery: Within 12 hours (Priority)';
        } else if (tier.id === 'pro') {
          deliveryDateEl.textContent = 'Estimated delivery: Within 48 hours';
        } else {
          deliveryDateEl.textContent = 'Estimated delivery: Tomorrow (24h)';
        }
      }

      if (tierPillsEl) {
        tierPillsEl.innerHTML = PRICING_TIERS.map((t) => {
          const active = t.id === selectedTierId;
          return `
            <button type="button" data-quote-tier="${t.id}" class="px-4 py-2 rounded-full text-xs font-mono transition-all ${active ? 'bg-emerald text-bg font-semibold' : 'bg-white/[0.03] border border-white/10 text-muted hover:text-ink'}">
              ${t.name} (${sym}${convertPrice(t.price)})
            </button>
          `;
        }).join('');
      }

      if (addonPillsEl) {
        addonPillsEl.innerHTML = PRICING_ADDONS.map((a) => {
          const active = selectedAddons.has(a.id);
          const addonCost = convertPrice(a.price);
          return `
            <button type="button" data-quote-addon="${a.id}" class="px-3.5 py-2 rounded-full text-xs font-mono transition-all ${active ? 'bg-emerald/20 border border-emerald text-emerald' : 'bg-white/[0.03] border border-white/10 text-muted hover:text-ink'}">
              ${active ? ' ' : '+ '}${a.name} (+${sym}${addonCost})
            </button>
          `;
        }).join('');
      }
    };

    const syncCurrencyButtons = () => {
      document.querySelectorAll('.currency-btn').forEach((btn) => {
        const isCurrent = btn.getAttribute('data-currency') === activeCurrency;
        btn.setAttribute('aria-pressed', String(isCurrent));
        if (isCurrent) {
          btn.classList.add('bg-emerald', 'text-bg', 'font-semibold');
          btn.classList.remove('text-muted', 'hover:text-ink');
        } else {
          btn.classList.remove('bg-emerald', 'text-bg', 'font-semibold');
          btn.classList.add('text-muted', 'hover:text-ink');
        }
      });
    };

    document.querySelectorAll('.currency-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-currency');
        if (!code || !STUDIO_CONFIG.currencies[code]) return;
        activeCurrency = code;
        syncCurrencyButtons();
        renderPricingColumns();
        updateQuoteUI();
      });
    });

    syncCurrencyButtons();
    renderPricingColumns();
    updateQuoteUI();

    colsContainer.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select-tier]');
      if (!btn) return;
      selectedTierId = btn.getAttribute('data-select-tier');
      updateQuoteUI();
      const builder = document.getElementById('quote-builder');
      if (builder) builder.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    if (tierPillsEl) {
      tierPillsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-quote-tier]');
        if (!btn) return;
        selectedTierId = btn.getAttribute('data-quote-tier');
        updateQuoteUI();
      });
    }

    if (addonPillsEl) {
      addonPillsEl.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-quote-addon]');
        if (!btn) return;
        const id = btn.getAttribute('data-quote-addon');
        if (selectedAddons.has(id)) selectedAddons.delete(id);
        else selectedAddons.add(id);
        updateQuoteUI();
      });
    }

    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        const sym = getCurrencySymbol();
        const tier = PRICING_TIERS.find((t) => t.id === selectedTierId) || PRICING_TIERS[1];
        const addonLabels = Array.from(selectedAddons).map((id) => {
          const found = PRICING_ADDONS.find((a) => a.id === id);
          return found ? `${found.name} (+${sym}${convertPrice(found.price)})` : '';
        }).filter(Boolean);

        const total = totalNumberEl ? totalNumberEl.textContent : convertPrice(tier.price);
        safeSessionSet('cloudy_prefill', JSON.stringify({
          package: `${tier.name} (${sym}${total} ${activeCurrency} est.${addonLabels.length ? ' + ' + addonLabels.join(', ') : ''})`
        }));
        window.location.href = 'order.html';
      });
    }
  }

  /* ---------------------------------------------------------
     9. PROCESS TIMELINE & SEARCHABLE/FILTERABLE FAQ (process.html)
  --------------------------------------------------------- */
  function initProcessAndFaqPage() {
    const stepsContainer = document.getElementById('process-steps-container');
    const progressLine = document.getElementById('process-progress-line');
    const steps = document.querySelectorAll('.process-step');

    if (stepsContainer && progressLine && steps.length) {
      const updateStepsOnScroll = () => {
        const rect = stepsContainer.getBoundingClientRect();
        const viewMid = window.innerHeight * 0.55;
        const pct = Math.max(0, Math.min(100, ((viewMid - rect.top) / rect.height) * 100));
        progressLine.style.height = `${pct}%`;

        steps.forEach((step) => {
          const sRect = step.getBoundingClientRect();
          const dot = step.querySelector('.step-dot');
          if (sRect.top <= viewMid) {
            step.classList.remove('opacity-60');
            if (dot) {
              dot.classList.remove('border-white/25');
              dot.classList.add('border-emerald', 'bg-emerald');
            }
          } else {
            step.classList.add('opacity-60');
            if (dot) {
              dot.classList.add('border-white/25');
              dot.classList.remove('border-emerald', 'bg-emerald');
            }
          }
        });
      };

      updateStepsOnScroll();
      window.addEventListener('scroll', updateStepsOnScroll, { passive: true });
    }


  }

  /* ---------------------------------------------------------
     10. ORDER CHAT INTAKE FLOW (?pkg= PREFILL + LOCALSTORAGE DRAFTS)
  --------------------------------------------------------- */
  function initOrderChat() {
    const messagesEl = document.getElementById('chat-messages');
    const controlsEl = document.getElementById('chat-controls');
    const resetBtn = document.getElementById('chat-reset-btn');
    if (!messagesEl || !controlsEl) return;

    const DRAFT_STORAGE_KEY = 'cloudy_order_draft_v8';

    const PACKAGE_QUERY_MAP = {
      starter: 'Starter (£10)',
      standard: 'Standard (£25)',
      pro: 'Pro / Storefront (£35)',
      storefront: 'Pro / Storefront (£35)',
      discord: 'Discord Server Hub'
    };

    const QUESTIONS = [
      {
        key: 'package',
        prompt: 'Hey! What kind of site or package are we building?',
        placeholder: 'Or type custom idea (e.g. Minecraft server hub)...',
        options: ['Starter (£10)', 'Standard (£25)', 'Pro / Storefront (£35)', 'Discord Server Hub']
      },
      {
        key: 'brand',
        prompt: 'Nice. What is the name of your brand, server, or project?',
        placeholder: 'e.g. Nova Network, Palmer, Alex...',
        options: []
      },
      {
        key: 'vibe',
        prompt: 'What aesthetic or vibe fits best? (Or drop reference links)',
        placeholder: 'Paste reference URLs or describe colours...',
        options: ['Dark & Minimal', 'Neon / Gaming', 'Editorial Light', 'Clean Glassmorphism']
      },
      {
        key: 'features',
        prompt: 'What sections or features should be included?',
        placeholder: 'e.g. Hero, pricing cards, Discord widget, shop...',
        options: ['Landing + Social Links', 'Multi-section + Gallery', 'Storefront + Cart', 'Status / Docs Hub']
      },
      {
        key: 'contact',
        prompt: 'Last one — what is your Discord username or email so I can send your 24h preview?',
        placeholder: 'e.g. username or you@email.com',
        options: []
      }
    ];

    let stepIndex = 0;
    let answers = {};

    const saveDraft = () => {
      try {
        if (Object.keys(answers).length === 0) {
          localStorage.removeItem(DRAFT_STORAGE_KEY);
        } else {
          localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify({ stepIndex, answers }));
        }
      } catch (_) {}
    };

    const clearDraft = () => {
      try {
        localStorage.removeItem(DRAFT_STORAGE_KEY);
      } catch (_) {}
    };

    const escapeHtml = (str) =>
      String(str).replace(/[&<>"']/g, (m) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[m]));

    const appendBubble = (sender, text) => {
      const wrap = document.createElement('div');
      wrap.className = sender === 'studio' ? 'flex items-start gap-3' : 'flex justify-end';

      if (sender === 'studio') {
        wrap.innerHTML = `
          <div class="w-7 h-7 rounded-full bg-emerald/15 border border-emerald/40 text-emerald font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">c.</div>
          <div class="px-4 py-3 rounded-2xl rounded-tl-sm bg-white/[0.04] border border-white/10 text-sm text-ink max-w-[85%] leading-relaxed">
            ${escapeHtml(text)}
          </div>
        `;
      } else {
        wrap.innerHTML = `
          <div class="px-4 py-3 rounded-2xl rounded-tr-sm bg-emerald text-bg font-medium text-sm max-w-[85%] leading-relaxed">
            ${escapeHtml(text)}
          </div>
        `;
      }
      messagesEl.appendChild(wrap);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    };

    let answerPending = false;
    const submitAnswer = (value) => {
      if (answerPending || stepIndex >= QUESTIONS.length || typeof value !== 'string') return;
      const clean = value.trim();
      if (!clean) return;
      answerPending = true;
      const currentQ = QUESTIONS[stepIndex];
      if (!currentQ) { answerPending = false; return; }
      answers[currentQ.key] = clean;
      appendBubble('user', clean);
      stepIndex += 1;
      saveDraft();

      if (stepIndex < QUESTIONS.length) {
        setTimeout(() => {
          appendBubble('studio', QUESTIONS[stepIndex].prompt);
          renderControls();
          answerPending = false;
        }, 220);
      } else {
        setTimeout(() => {
          appendBubble('studio', 'All set! Your project brief is ready below. Copy it and DM cloudy.uk on Discord, or send directly via email:');
          renderSummary();
          answerPending = false;
        }, 240);
      }
    };

    const goBack = () => {
      if (answerPending || stepIndex <= 0) return;
      stepIndex -= 1;
      const prevQ = QUESTIONS[stepIndex];
      const prevVal = answers[prevQ.key] || '';
      delete answers[prevQ.key];
      saveDraft();

      if (messagesEl.lastElementChild) messagesEl.removeChild(messagesEl.lastElementChild);
      if (messagesEl.lastElementChild) messagesEl.removeChild(messagesEl.lastElementChild);

      renderControls(prevVal);
    };

    const renderControls = (prefillValue = '') => {
      const q = QUESTIONS[stepIndex];
      if (!q) return;

      const pillsHtml = q.options.length
        ? `<div class="flex flex-wrap gap-2 mb-3">
            ${q.options.map((opt) => `
              <button type="button" data-chat-option="${escapeHtml(opt)}" class="px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/12 hover:border-emerald hover:text-emerald text-xs font-mono text-ink transition-colors">
                ${escapeHtml(opt)}
              </button>
            `).join('')}
          </div>`
        : '';

      const backBtnHtml = stepIndex > 0
        ? `<button id="chat-back-btn" type="button" class="px-3.5 py-2.5 rounded-full border border-white/15 text-xs font-mono text-muted hover:text-ink hover:border-white/30 transition-colors shrink-0">
            <- Back
          </button>`
        : '';

      controlsEl.innerHTML = `
        ${pillsHtml}
        <form id="chat-input-form" class="flex items-center gap-2">
          ${backBtnHtml}
          <input id="chat-text-input" type="text" required value="${escapeHtml(prefillValue)}" placeholder="${escapeHtml(q.placeholder)}" class="flex-1 bg-bg border border-white/15 focus:border-emerald rounded-full px-4 py-2.5 text-sm text-ink placeholder:text-muted outline-none transition-colors" />
          <button type="submit" class="px-5 py-2.5 rounded-full bg-emerald text-bg font-sans font-semibold text-sm hover:opacity-90 transition-opacity shrink-0">
            Send ->
          </button>
        </form>
      `;

      controlsEl.querySelectorAll('[data-chat-option]').forEach((btn) => {
        btn.addEventListener('click', () => {
          submitAnswer(btn.getAttribute('data-chat-option'));
        });
      });

      const backBtn = document.getElementById('chat-back-btn');
      if (backBtn) backBtn.addEventListener('click', goBack);

      const form = document.getElementById('chat-input-form');
      const input = document.getElementById('chat-text-input');
      if (form && input) {
        input.focus({ preventScroll: true });
        form.addEventListener('submit', (e) => {
          e.preventDefault();
          submitAnswer(input.value);
        });
      }
    };

    const renderSummary = () => {
      const briefText = [
        `NEW PROJECT BRIEF — cloudy.uk`,
        ` /  Package / Type: ${answers.package || 'Custom'}`,
        ` /  Brand / Project: ${answers.brand || 'N/A'}`,
        ` /  Aesthetic / Refs: ${answers.vibe || 'N/A'}`,
        ` /  Sections / Features: ${answers.features || 'N/A'}`,
        ` /  Client Contact: ${answers.contact || 'N/A'}`
      ].join('\\n');

      const mailtoHref = `mailto:${STUDIO_CONFIG.email}?subject=${encodeURIComponent(
        `New Website Project: ${answers.brand || 'cloudy.uk'}`
      )}&body=${encodeURIComponent(briefText)}`;

      controlsEl.innerHTML = `
        <div class="space-y-4">
          <pre class="p-4 rounded-xl bg-bg border border-white/10 font-mono text-xs text-ink/90 whitespace-pre-wrap leading-relaxed">${escapeHtml(briefText)}</pre>
          <div class="flex flex-wrap items-center gap-2.5">
            <button id="copy-brief-btn" type="button" class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald text-bg font-sans font-semibold text-sm hover:opacity-90 transition-opacity">
              <span>Copy brief (${STUDIO_CONFIG.discordHandle})</span>
            </button>
            <a href="${STUDIO_CONFIG.discordUrl}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-emerald text-bg font-sans font-semibold text-sm hover:opacity-90 transition-opacity">
              <span>Open Discord -></span>
            </a>
            <a href="${mailtoHref}" class="inline-flex items-center gap-2 px-4 py-3 rounded-full border border-white/20 text-ink font-sans font-medium text-sm hover:border-emerald transition-colors">
              <span>Email -></span>
            </a>
            <button id="summary-back-btn" type="button" class="px-4 py-3 rounded-full border border-white/15 font-mono text-xs text-muted hover:text-ink transition-colors">
              <- Edit
            </button>
          </div>
        </div>
      `;

      const copyBriefBtn = document.getElementById('copy-brief-btn');
      if (copyBriefBtn) {
        copyBriefBtn.addEventListener('click', () => {
          copyText(briefText, `Brief copied! Paste in Discord DM to ${STUDIO_CONFIG.discordHandle}`);
        });
      }
      const summaryBackBtn = document.getElementById('summary-back-btn');
      if (summaryBackBtn) {
        summaryBackBtn.addEventListener('click', goBack);
      }
    };

    const hydrateWithPackage = (pkgLabel) => {
      appendBubble('studio', QUESTIONS[0].prompt);
      answers.package = pkgLabel;
      appendBubble('user', pkgLabel);
      stepIndex = 1;
      saveDraft();
      appendBubble('studio', QUESTIONS[1].prompt);
      renderControls();
    };

    const startChat = (forceFresh = false) => {
      stepIndex = 0;
      answers = {};
      messagesEl.innerHTML = '';

      if (forceFresh) {
        clearDraft();
        try {
          const cleanUrl = new URL(window.location.href);
          cleanUrl.searchParams.delete('pkg');
          cleanUrl.searchParams.delete('package');
          window.history.replaceState(null, '', cleanUrl.toString());
        } catch (_) {}
      }

      // 1. Check URL ?pkg= or ?package= parameter
      if (!forceFresh) {
        const params = new URLSearchParams(window.location.search);
        const rawPkg = (params.get('pkg') || params.get('package') || '').trim();
        if (rawPkg) {
          const mappedPkg = PACKAGE_QUERY_MAP[rawPkg.toLowerCase()] || rawPkg;
          hydrateWithPackage(mappedPkg);
          return;
        }
      }

      // 2. Check sessionStorage prefill (from Pricing quote builder or Work modal)
      const prefillRaw = safeSessionGet('cloudy_prefill');
      if (prefillRaw) {
        try {
          const prefill = JSON.parse(prefillRaw);
          safeSessionRemove('cloudy_prefill');
          if (prefill.package) {
            hydrateWithPackage(prefill.package);
            return;
          }
        } catch (_) {}
      }

      // 3. Restore auto-saved localStorage draft if present
      if (!forceFresh) {
        try {
          const draftRaw = localStorage.getItem(DRAFT_STORAGE_KEY);
          if (draftRaw) {
            const draft = JSON.parse(draftRaw);
            if (draft && draft.answers && typeof draft.answers === 'object') {
              let restoredIdx = 0;
              for (let i = 0; i < QUESTIONS.length; i += 1) {
                const q = QUESTIONS[i];
                const val = draft.answers[q.key];
                if (val && typeof val === 'string') {
                  appendBubble('studio', q.prompt);
                  appendBubble('user', val);
                  answers[q.key] = val;
                  restoredIdx = i + 1;
                } else {
                  break;
                }
              }

              if (restoredIdx > 0) {
                stepIndex = restoredIdx;
                if (stepIndex < QUESTIONS.length) {
                  appendBubble('studio', QUESTIONS[stepIndex].prompt);
                  renderControls();
                } else {
                  appendBubble('studio', 'Welcome back! Here is your saved project brief — copy it for Discord or send via email:');
                  renderSummary();
                }
                return;
              }
            }
          }
        } catch (_) {}
      }

      // 4. Fresh conversation start
      appendBubble('studio', QUESTIONS[0].prompt);
      renderControls();
    };

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        let storedDraft = false;
        try { storedDraft = Boolean(localStorage.getItem(DRAFT_STORAGE_KEY)); } catch (_) {}
        const hasDraft = Object.keys(answers).length > 0 || storedDraft;
        if (hasDraft && !window.confirm('Clear your saved project brief and start again? This cannot be undone.')) return;
        startChat(true);
        showToast('Draft cleared — started fresh');
      });
    }
    startChat(false);
  }

  /* ---------------------------------------------------------
     11. QUALITY-OF-LIFE: LAZY MEDIA & BACK-TO-TOP
  --------------------------------------------------------- */
  function initQualityOfLife() {
    const applyImageDefaults = (root) => {
      const images = [];
      if (root instanceof HTMLImageElement) images.push(root);
      if (root && typeof root.querySelectorAll === 'function') {
        images.push(...root.querySelectorAll('img'));
      }
      images.forEach((img) => {
        if (!img.hasAttribute('loading')) img.loading = 'lazy';
        if (!img.hasAttribute('decoding')) img.decoding = 'async';
      });
    };

    applyImageDefaults(document);
    if ('MutationObserver' in window && document.body) {
      const imageObserver = new MutationObserver((records) => {
        records.forEach((record) => {
          record.addedNodes.forEach((node) => {
            if (node.nodeType === 1) applyImageDefaults(node);
          });
        });
      });
      imageObserver.observe(document.body, { childList: true, subtree: true });
    }

    if (!document.getElementById('back-to-top')) {
      const backToTop = document.createElement('button');
      backToTop.id = 'back-to-top';
      backToTop.type = 'button';
      backToTop.setAttribute('aria-label', 'Back to top');
      backToTop.setAttribute('title', 'Back to top');
      backToTop.innerHTML = '<span class="back-to-top-label">Back to top</span><svg aria-hidden="true" viewBox="0 0 20 20" fill="none"><path d="M10 15V5M5.5 9.5 10 5l4.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      backToTop.className = 'back-to-top fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[80] inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111412]/95 px-4 py-3 text-[11px] font-mono tracking-wide text-ink shadow-[0_12px_36px_rgba(0,0,0,.35)] backdrop-blur-xl opacity-0 pointer-events-none translate-y-3 transition-all duration-300 hover:border-emerald/60 hover:bg-[#151b17] hover:text-emerald focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald';
      document.body.appendChild(backToTop);

      const syncBackToTop = () => {
        const visible = window.scrollY > 520;
        backToTop.classList.toggle('opacity-0', !visible);
        backToTop.classList.toggle('pointer-events-none', !visible);
        backToTop.classList.toggle('translate-y-3', !visible);
        backToTop.classList.toggle('opacity-100', visible);
        backToTop.classList.toggle('translate-y-0', visible);
      };
      syncBackToTop();
      window.addEventListener('scroll', syncBackToTop, { passive: true });
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      });
    }
  }

  function applyStudioContentPolish() {
    const dollar = String.fromCharCode(36);
    const toGBP = (value) => String(value)
      .replaceAll(dollar + '10', '£10')
      .replaceAll(dollar + '15', '£15')
      .replaceAll(dollar + '25', '£25')
      .replaceAll(dollar + '35', '£35')
      .replaceAll(dollar + '50', '£50')
      .replaceAll(dollar + '0/mo', '£0/mo')
      .replaceAll('Order now', 'Start a project');

    document.querySelectorAll('[data-currency]').forEach((button) => {
      const isGBP = button.getAttribute('data-currency') === 'GBP';
      button.hidden = !isGBP;
      button.setAttribute('aria-pressed', String(isGBP));
      if (isGBP) button.classList.add('bg-emerald', 'text-bg');
    });
    const currencyGroup = document.querySelector('[aria-label="Select display currency"]');
    if (currencyGroup) {
      const label = document.createElement('span');
      label.className = 'currency-fixed font-mono text-xs uppercase tracking-[0.16em] text-muted';
      label.innerHTML = 'All prices in GBP <strong>£</strong> · one-time';
      currencyGroup.replaceWith(label);
    }
    document.querySelectorAll('select[name="budget"] option').forEach((option) => {
      option.textContent = option.textContent.split(dollar).join('£');
    });
    const orderTrust = document.querySelector('.guided-form-footer p');
    if (orderTrust) orderTrust.innerHTML = 'Quotes &amp; briefs only—no card details collected here. Complete source files delivered directly. <a href="privacy-policy.html">Privacy Policy</a> · <a href="terms-of-service.html">Terms</a>.';
    const heroActions = document.querySelector('.cloudy-hero .mt-8');
    if (heroActions && !(heroActions.nextElementSibling && heroActions.nextElementSibling.classList.contains('trust-note'))) {
      const trust = document.createElement('p');
      trust.className = 'trust-note';
      trust.innerHTML = 'Quotes &amp; briefs only—no card details collected here. Complete source files delivered directly. <a href="privacy-policy.html">Privacy Policy</a> · <a href="terms-of-service.html">Terms</a>.';
      heroActions.insertAdjacentElement('afterend', trust);
    }
    document.querySelectorAll('.process-step').forEach((step) => {
      const heading = step.querySelector('h2');
      const copy = step.querySelector('p');
      if (heading && /revisions/i.test(heading.textContent) && copy) copy.textContent = 'Two focused feedback rounds are included with Starter. Send one clear list of layout, colour and copy changes per round.';
      if (heading && /full files|launch help/i.test(heading.textContent) && copy) copy.textContent = 'Receive the complete HTML/CSS/JS source ZIP and a Cloudflare Pages or Vercel deployment guide.';
    });

    document.querySelectorAll('meta').forEach((element) => {
      if (element.content) element.content = toGBP(element.content);
    });
    document.querySelectorAll('script[type="application/ld+json"]').forEach((element) => {
      element.textContent = toGBP(element.textContent);
    });
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let textNode;
    while ((textNode = walker.nextNode())) textNode.nodeValue = toGBP(textNode.nodeValue);
    document.querySelectorAll('[title],[placeholder],[aria-label]').forEach((element) => {
      ['title', 'placeholder', 'aria-label'].forEach((attribute) => {
        if (element.hasAttribute(attribute)) element.setAttribute(attribute, toGBP(element.getAttribute(attribute)));
      });
    });
  }

  const bootStudioApp = () => {
    [
      initStudioConfig,
      applyStudioContentPolish,
      initLondonClock,
      initNavigation,
      initMagneticButtons,
      initHomePage,
      initWorkPage,
      initPricingPage,
      initProcessAndFaqPage,
      initOrderChat,
      initQualityOfLife
    ].forEach((fn) => {
      try {
        fn();
      } catch (err) {
        if (window.console && typeof window.console.warn === 'function') {
          window.console.warn('[cloudy.uk] Init warning:', fn.name, err);
        }
      }
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootStudioApp);
  } else {
    bootStudioApp();
  }
})();
