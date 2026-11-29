const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Mobile Navigation ---------- */
(function navigation() {
  const btn = $("#menuToggle");
  const nav = $("#primaryNav");
  if (!btn || !nav) return;

  btn.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", String(open));
  });

  $$("a", nav).forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      btn.setAttribute("aria-expanded", "false");
    });
  });
})();

/* ---------- Hero Studio Console: Tabs, Copy & Subtle Tilt ---------- */
(function studioConsole() {
  const tabs = $$(".cc-console-tabs button");
  const panels = $$(".cc-code");
  const copyBtn = $("#copyCodeBtn");
  const hero = $("#hero");
  const consoleEl = $("#studioConsole");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      tabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      panels.forEach((p) => {
        const show = p.dataset.panel === target;
        p.classList.toggle("is-active", show);
        p.hidden = !show;
      });
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener("click", async () => {
      const activePanel = $(".cc-code.is-active");
      if (!activePanel) return;
      try {
        await navigator.clipboard.writeText(activePanel.textContent.trim());
        copyBtn.textContent = "Copied!";
      } catch (_) {
        copyBtn.textContent = "Ready";
      }
      setTimeout(() => {
        copyBtn.textContent = "Copy";
      }, 1500);
    });
  }

  if (!reduceMotion && hero && consoleEl) {
    hero.addEventListener("pointermove", (e) => {
      const r = hero.getBoundingClientRect();
      const px = ((e.clientX - r.left) / r.width) * 2 - 1;
      const py = ((e.clientY - r.top) / r.height) * 2 - 1;
      consoleEl.style.transform = `rotateY(${px * 3.2}deg) rotateX(${-py * 2.4}deg)`;
    });
    hero.addEventListener("pointerleave", () => {
      consoleEl.style.transform = "";
    });
  }
})();

/* ---------- Scroll Reveal & Work Filter ---------- */
const workCards = $$(".cc-card");

(function workGallery() {
  if (reduceMotion || !("IntersectionObserver" in window)) {
    workCards.forEach((card) => card.classList.add("is-visible"));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    workCards.forEach((card) => io.observe(card));
  }

  const filterBtns = $$(".cc-filters button");
  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-selected", String(on));
      });

      workCards.forEach((card) => {
        const match = filter === "All" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !match);
        if (match) card.classList.add("is-visible");
      });
    });
  });
})();

/* ---------- Case Study Modal ---------- */
(function caseStudies() {
  const DATA = {
    tracegrid: {
      category: "Developer Tools",
      title: "TraceGrid Telemetry",
      summary: "High-density trace waterfall and distributed query UI built for SRE and platform engineering teams.",
      challenge: "Existing dashboards froze when rendering 10,000+ spans per trace, forcing engineers to sample blindly during outages.",
      solution: "Engineered a virtualized Canvas/SVG hybrid timeline paired with a Web Worker span indexer and streaming filter queries.",
      stack: ["TypeScript", "Web Workers", "Canvas 2D", "ClickHouse", "OpenTelemetry"],
      metric: "-64% query latency · 60fps pan & zoom"
    },
    ledgerflow: {
      category: "Fintech & API",
      title: "LedgerFlow Clearing",
      summary: "Fault-tolerant B2B settlement engine with signed webhooks, audit trails, and ergonomic TypeScript SDKs.",
      challenge: "Duplicate retry requests from legacy partner banks caused reconciliation drift during peak end-of-month settlement windows.",
      solution: "Designed an idempotency-key state machine backed by serializable Postgres transactions and exponential-backoff webhook delivery.",
      stack: ["Go", "PostgreSQL", "Redis Streams", "TypeScript SDK", "OpenAPI 3.1"],
      metric: "99.995% webhook SLA · $420M+ cleared"
    },
    meridian: {
      category: "Web Platform",
      title: "Meridian Climate Grid",
      summary: "Collaborative geospatial forecasting workspace translating live regional weather telemetry into dispatch plans.",
      challenge: "Grid analysts waited up to 18 seconds per scenario recalculation while switching across multi-layer regional datasets.",
      solution: "Introduced tiled vector caching at the edge, incremental diffing, and keyboard-navigable scenario comparison tables.",
      stack: ["React", "TypeScript", "Edge Workers", "Deck.gl", "PostGIS"],
      metric: "3.2x faster reports · 45ms tile reads"
    },
    lattice: {
      category: "Design System",
      title: "Lattice UI Foundation",
      summary: "Unified multi-brand component kit and automated token compiler powering 14 independent product teams.",
      challenge: "Fourteen squads maintained divergent button, modal, and form implementations, stalling accessibility compliance.",
      solution: "Built a headless ARIA-compliant primitive layer, automated contrast checks in CI, and versioned CSS custom property releases.",
      stack: ["Design Tokens", "Web Components", "Storybook", "Playwright", "CSS Layers"],
      metric: "100% WCAG AA pass · 38% smaller CSS"
    },
    harbor: {
      category: "Web Platform",
      title: "Harbor Freight Portal",
      summary: "Offline-first container manifest and terminal dispatch app resilient to spotty dockside connectivity.",
      challenge: "Yard supervisors lost manifest edits whenever tablets dropped off cellular coverage between shipping bays.",
      solution: "Implemented an IndexedDB mutation queue with deterministic conflict resolution and background sync telemetry.",
      stack: ["TypeScript", "Service Workers", "IndexedDB", "Node.js", "WebSockets"],
      metric: "41% fewer dispatch errors"
    },
    forgecli: {
      category: "Developer Tools",
      title: "ForgePreview Cloud",
      summary: "Automated pull-request preview platform provisioning ephemeral app + seeded database environments in seconds.",
      challenge: "Staging bottlenecks left 30+ engineers waiting hours to verify frontend and schema migrations together.",
      solution: "Combined copy-on-write Postgres snapshots with lightweight container routing and an interactive CLI status stream.",
      stack: ["Go", "Firecracker", "Copy-on-Write PG", "TypeScript CLI", "TLS Edge"],
      metric: "8.4s cold boot · 1,400+ daily previews"
    }
  };

  const modal = $("#caseModal");
  if (!modal) return;
  let lastTrigger = null;

  const open = (id, trigger) => {
    const item = DATA[id];
    if (!item) return;
    lastTrigger = trigger;
    $("#modalCategory").textContent = item.category;
    $("#modalTitle").textContent = item.title;
    $("#modalSummary").textContent = item.summary;
    $("#modalChallenge").textContent = item.challenge;
    $("#modalSolution").textContent = item.solution;
    $("#modalMetric").textContent = item.metric;

    const stackList = $("#modalStack");
    stackList.innerHTML = item.stack.map((tech) => `<li>${tech}</li>`).join("");

    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#closeModalBtn").focus();
  };

  const close = () => {
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastTrigger) lastTrigger.focus();
  };

  $$("[data-open-case]").forEach((btn) => {
    btn.addEventListener("click", () => open(btn.dataset.openCase, btn));
  });

  $$("[data-close-modal]", modal).forEach((el) => el.addEventListener("click", close));
  $("#closeModalBtn").addEventListener("click", close);
  $("#modalCta").addEventListener("click", close);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) close();
  });
})();

/* ---------- Process Step Switcher ---------- */
(function processSteps() {
  const PHASES = [
    {
      tag: "Phase 01",
      title: "Discovery & Architecture",
      desc: "We map domain boundaries, traffic profiles, and third-party dependencies before writing application code so there are no costly rewrites mid-build.",
      checks: [
        "Technical RFC & system architecture diagram",
        "Database schema & API contract specification",
        "Performance & accessibility budget baselines",
        "Fixed-scope milestone schedule"
      ]
    },
    {
      tag: "Phase 02",
      title: "Interactive Prototype",
      desc: "Instead of static slide decks, we ship a clickable browser prototype backed by realistic data structures within the first two weeks.",
      checks: [
        "Live staging URL with core user journeys",
        "Responsive layout & design token validation",
        "Early usability and keyboard navigation review",
        "De-risked third-party API integrations"
      ]
    },
    {
      tag: "Phase 03",
      title: "Production Sprints",
      desc: "Weekly vertical slices shipped directly to preview environments with automated type checks, unit tests, and end-to-end assertions.",
      checks: [
        "Weekly async Loom demos & PR walkthroughs",
        "Automated Playwright & CI quality gates",
        "Structured logging & OpenTelemetry traces",
        "Zero-surprise scope tracking"
      ]
    },
    {
      tag: "Phase 04",
      title: "Launch & Handover",
      desc: "We manage production cutover, verify Core Web Vitals and error budgets, and leave your internal team with clean docs and runbooks.",
      checks: [
        "Canary rollout & rollback verification",
        "Architecture decision records (ADRs)",
        "Team onboarding workshop & runbooks",
        "30-day post-launch warranty support"
      ]
    }
  ];

  const buttons = $$(".cc-step-btn");
  const detail = $("#processDetail");
  if (!detail || !buttons.length) return;

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.step);
      const phase = PHASES[idx];
      if (!phase) return;

      buttons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });

      detail.innerHTML = `
        <div class="cc-detail-head">
          <span class="cc-tag">${phase.tag}</span>
          <span class="cc-mono">Deliverables &amp; Gate</span>
        </div>
        <h3>${phase.title}</h3>
        <p>${phase.desc}</p>
        <ul class="cc-check-list">
          ${phase.checks.map((c) => `<li>${c}</li>`).join("")}
        </ul>
      `;
    });
  });
})();

/* ---------- Interactive Scope Estimator ---------- */
(function estimator() {
  const typeGroup = $('[data-group="type"]');
  const cadenceGroup = $('[data-group="cadence"]');
  const addonsGroup = $('[data-group="addons"]');
  const priceEl = $("#estPrice");
  const metaEl = $("#estMeta");
  const squadEl = $("#estSquad");
  const addonsEl = $("#estAddons");
  const applyBtn = $("#applyScopeBtn");
  const banner = $("#attachedScopeBanner");
  const bannerText = $("#attachedScopeText");
  const clearScopeBtn = $("#clearScopeBtn");

  if (!typeGroup || !cadenceGroup || !addonsGroup) return;

  let currentSummary = "";

  const compute = () => {
    const activeType = $(".cc-chip.is-active", typeGroup);
    const activeCadence = $(".cc-chip.is-active", cadenceGroup);
    const activeAddons = $$(".cc-chip.is-active", addonsGroup);

    const minBase = Number(activeType.dataset.min);
    const maxBase = Number(activeType.dataset.max);
    const mult = Number(activeCadence.dataset.mult);
    const addonCost = activeAddons.reduce((sum, el) => sum + Number(el.dataset.cost), 0);

    const minTotal = Math.round((minBase + addonCost) * mult);
    const maxTotal = Math.round((maxBase + addonCost) * mult);

    const isRetainer = activeCadence.dataset.value === "retainer";
    const priceStr = isRetainer
      ? `$${Math.round(minTotal / 2)}k – $${Math.round(maxTotal / 2)}k / mo`
      : `$${minTotal}k – $${maxTotal}k`;

    const typeLabel = activeType.dataset.label;
    const cadenceLabel = activeCadence.dataset.label;
    const weeks = activeType.dataset.weeks;
    const addonNames = activeAddons.map((a) => a.dataset.addon);

    priceEl.textContent = priceStr;
    metaEl.textContent = `${typeLabel} · ${cadenceLabel} · ${weeks}`;
    squadEl.textContent =
      addonNames.length >= 3 || mult > 1
        ? "2 Senior Engineers + 1 Product Designer"
        : "1 Staff Engineer + 1 Product Designer";
    addonsEl.textContent = addonNames.length
      ? addonNames.join(", ")
      : "Core architecture & production deploy";

    currentSummary = `${typeLabel} (${cadenceLabel}, ${priceStr}${addonNames.length ? " + " + addonNames.join(", ") : ""})`;
  };

  [typeGroup, cadenceGroup].forEach((group) => {
    group.addEventListener("click", (e) => {
      const btn = e.target.closest(".cc-chip");
      if (!btn) return;
      $$(".cc-chip", group).forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      compute();
    });
  });

  addonsGroup.addEventListener("click", (e) => {
    const btn = e.target.closest(".cc-chip");
    if (!btn) return;
    btn.classList.toggle("is-active");
    compute();
  });

  if (applyBtn && banner && bannerText) {
    applyBtn.addEventListener("click", () => {
      compute();
      bannerText.textContent = `Attached scope: ${currentSummary}`;
      banner.hidden = false;
      $("#contact").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      $("#clientBrief").focus({ preventScroll: true });
    });
  }

  if (clearScopeBtn && banner) {
    clearScopeBtn.addEventListener("click", () => {
      banner.hidden = true;
      bannerText.textContent = "";
    });
  }

  compute();
})();

/* ---------- Contact Form & Utilities ---------- */
(function contact() {
  const yearEl = $("#yearNow");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const copyEmailBtn = $("#copyEmailBtn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("hello@codecraft.studio");
        copyEmailBtn.textContent = "Copied!";
      } catch (_) {
        copyEmailBtn.textContent = "hello@codecraft.studio";
      }
      setTimeout(() => {
        copyEmailBtn.textContent = "Copy email";
      }, 1600);
    });
  }

  const form = $("#contactForm");
  const status = $("#formStatus");
  if (!form || !status) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#clientName").value.trim();
    const email = $("#clientEmail").value.trim();
    const brief = $("#clientBrief").value.trim();
    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    status.classList.remove("is-error", "is-ok");

    if (!name) {
      status.classList.add("is-error");
      status.textContent = "Please enter your name so we know who to reply to.";
      $("#clientName").focus();
      return;
    }

    if (!emailValid) {
      status.classList.add("is-error");
      status.textContent = "Please enter a valid work email address.";
      $("#clientEmail").focus();
      return;
    }

    if (brief.length < 12) {
      status.classList.add("is-error");
      status.textContent = "Share a couple of sentences about your goals or timeline.";
      $("#clientBrief").focus();
      return;
    }

    status.classList.add("is-ok");
    status.textContent = `Thanks, ${name}! Your CodeCraft inquiry has been drafted locally — we'll follow up at ${email}.`;
    form.reset();
    const banner = $("#attachedScopeBanner");
    if (banner) banner.hidden = true;
  });
})();
