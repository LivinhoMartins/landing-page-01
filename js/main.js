/* ==========================================================
   LUKAS MARTINS | SOLUÇÕES EM EXCEL

   LANDING PAGE 01
   MAIN.JS — VERSÃO 1.5

   JAVASCRIPT VANILLA
   CANVAS API
   INTERSECTION OBSERVER
   REQUEST ANIMATION FRAME

   Sem bibliotecas externas.
========================================================== */

(function () {
  "use strict";

  /* ======================================================
       01. CONFIGURAÇÕES GERAIS
    ====================================================== */

  const CONFIG = {
    reveal: {
      threshold: 0.12,
      staggerDelay: 95,
      maxStaggerDelay: 475,
    },

    particles: {
      desktop: 64,
      mobile: 24,

      fps: 30,

      connectionDistance: 125,

      mouseRadius: 115,

      speed: 12,

      maxPixelRatio: 1.5,
    },

    tilt: {
      maxRotation: 4,
      smoothing: 0.065,
    },

    calculator: {
      animationDuration: 650,

      defaults: {
        cost: 60,
        fee: 10,
        margin: 20,
      },
    },
  };

  /* ======================================================
       02. UTILITÁRIOS
    ====================================================== */

  const $ = (selector, context = document) => {
    return context.querySelector(selector);
  };

  const $$ = (selector, context = document) => {
    return Array.from(context.querySelectorAll(selector));
  };

  const clamp = (value, min, max) => {
    return Math.min(Math.max(value, min), max);
  };

  const random = (min, max) => {
    return min + Math.random() * (max - min);
  };

  /* PREFERÊNCIAS DO USUÁRIO */

  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );

  const pointerPreference = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  );

  const mobilePreference = window.matchMedia("(max-width: 767px)");

  function reducedMotion() {
    return motionPreference.matches;
  }

  // Preferência explícita deste site, sem alterar a configuração do sistema.
  let ambientChoice = null;
  try {
    const saved = localStorage.getItem("excel-ambient-motion");
    if (saved === "on" || saved === "off") ambientChoice = saved;
  } catch (_) { /* armazenamento indisponível */ }
  function ambientEnabled() {
    return ambientChoice === null ? !reducedMotion() : ambientChoice === "on";
  }
  function syncAmbient() {
    document.documentElement.dataset.ambientMotion = ambientEnabled() ? "on" : "off";
    document.dispatchEvent(new Event("excel-ambient-change"));
  }
  function toggleAmbient() {
    ambientChoice = ambientEnabled() ? "off" : "on";
    try { localStorage.setItem("excel-ambient-motion", ambientChoice); } catch (_) {}
    syncAmbient();
  }
  motionPreference.addEventListener("change", syncAmbient);

  /* FORMATAÇÃO BRASILEIRA */

  const currencyFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  });

  const numberFormatter = new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  function formatCurrency(value) {
    return currencyFormatter.format(value);
  }

  function formatPercentage(value) {
    return numberFormatter.format(value) + "%";
  }

  /* ======================================================
       03. INICIALIZAÇÃO SEGURA DOS COMPONENTES
    ====================================================== */

  function initializeComponent(name, callback) {
    try {
      callback();
    } catch (error) {
      console.warn("[Excel Landing] Falha em:", name, error);
    }
  }

  /* ======================================================
       04. BLUR REVEAL + SCROLL REVEAL
    ====================================================== */

  function initRevealAnimations() {
    const elements = $$("[data-reveal]");

    if (!elements.length) return;

    /* FALLBACK */

    if (reducedMotion() || !("IntersectionObserver" in window)) {
      elements.forEach((element) => {
        element.classList.add("is-visible");
      });

      return;
    }

    /* ANIMAÇÃO SEQUENCIAL */

    $$("[data-stagger]").forEach((group) => {
      const children = $$("[data-reveal]", group);

      children.forEach((element, index) => {
        const delay = Math.min(
          index * CONFIG.reveal.staggerDelay,

          CONFIG.reveal.maxStaggerDelay,
        );

        element.style.transitionDelay = delay + "ms";
      });
    });

    /* OBSERVADOR DE ENTRADA NA TELA */

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          const element = entry.target;

          element.classList.add("is-visible");

          observer.unobserve(element);

          /* REMOVE ATRASO APÓS A ENTRADA */

          window.setTimeout(() => {
            element.style.transitionDelay = "";
          }, 1300);
        });
      },

      {
        threshold: CONFIG.reveal.threshold,

        rootMargin: "0px 0px -20px 0px",
      },
    );

    /* ATIVA O SISTEMA SOMENTE APÓS PREPARAÇÃO */

    elements.forEach((element) => {
      observer.observe(element);
    });

    document.documentElement.classList.add("reveal-ready");
    elements.forEach(element => element.addEventListener("focusin", () => {
      element.classList.add("is-visible");
      observer.unobserve(element);
    }));

    /* ALTERAÇÃO DE PREFERÊNCIA DE MOVIMENTO */

    motionPreference.addEventListener("change", (event) => {
      if (!event.matches) return;

      observer.disconnect();

      document.documentElement.classList.remove("reveal-ready");

      elements.forEach((element) => {
        element.classList.add("is-visible");

        element.style.transitionDelay = "";
      });
    });
  }

  /* ======================================================
       05. MOUSE GLOW
       ILUMINAÇÃO REATIVA DOS CARDS
    ====================================================== */

  function initMouseGlow() {
    const cards = $$('[data-effect="mouse-glow"]');

    if (!cards.length) return;

    cards.forEach((card) => {
      let frameId = null;

      let mouseX = 0;
      let mouseY = 0;

      card.addEventListener(
        "pointermove",

        (event) => {
          if (
            reducedMotion() ||
            !pointerPreference.matches ||
            event.pointerType === "touch"
          )
            return;

          const rect = card.getBoundingClientRect();

          mouseX = event.clientX - rect.left;
          mouseY = event.clientY - rect.top;

          if (frameId !== null) return;

          frameId = requestAnimationFrame(() => {
            card.style.setProperty("--mouse-x", mouseX + "px");

            card.style.setProperty("--mouse-y", mouseY + "px");

            frameId = null;
          });
        },

        { passive: true },
      );

      card.addEventListener(
        "pointerleave",

        () => {
          if (frameId !== null) {
            cancelAnimationFrame(frameId);

            frameId = null;
          }

          card.style.removeProperty("--mouse-x");

          card.style.removeProperty("--mouse-y");
        },
      );
    });
  }

  /* ======================================================
       06. DASHBOARD 3D TILT

       MOVIMENTO SUAVE COM INTERPOLAÇÃO
    ====================================================== */

  function initDashboardTilt() {
    const visual = $(".hero-visual");

    const dashboard = $(".hero-dashboard");

    if (!visual || !dashboard) return;

    let currentX = 3;
    let currentY = -4;

    let targetX = 3;
    let targetY = -4;

    let frameId = null;

    function animate() {
      if (reducedMotion() || !pointerPreference.matches || document.hidden) {
        dashboard.style.transform = "";

        frameId = null;

        return;
      }

      currentX += (targetX - currentX) * CONFIG.tilt.smoothing;

      currentY += (targetY - currentY) * CONFIG.tilt.smoothing;

      dashboard.style.transform = `rotateX(${currentX.toFixed(2)}deg)
                 rotateY(${currentY.toFixed(2)}deg)`;

      const difference =
        Math.abs(targetX - currentX) + Math.abs(targetY - currentY);

      if (difference > 0.025) {
        frameId = requestAnimationFrame(animate);
      } else {
        frameId = null;
      }
    }

    function startAnimation() {
      if (frameId === null) {
        frameId = requestAnimationFrame(animate);
      }
    }

    visual.addEventListener(
      "pointermove",

      (event) => {
        if (
          reducedMotion() ||
          !pointerPreference.matches ||
          event.pointerType === "touch"
        )
          return;

        const rect = visual.getBoundingClientRect();

        const x = clamp(
          (event.clientX - rect.left) / rect.width,

          0,

          1,
        );

        const y = clamp(
          (event.clientY - rect.top) / rect.height,

          0,

          1,
        );

        targetY = (x - 0.5) * CONFIG.tilt.maxRotation * 2;

        targetX = (0.5 - y) * CONFIG.tilt.maxRotation * 2;

        /* EVITA CONFLITO COM TRANSIÇÃO CSS */

        dashboard.style.transition = "none";

        startAnimation();
      },

      { passive: true },
    );

    visual.addEventListener(
      "pointerleave",

      () => {
        targetX = 3;

        targetY = -4;

        startAnimation();
      },
    );

    function resetTilt() {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);

        frameId = null;
      }

      currentX = targetX = 3;

      currentY = targetY = -4;

      dashboard.style.transform = "";

      dashboard.style.transition = "";
    }

    motionPreference.addEventListener("change", resetTilt);

    pointerPreference.addEventListener("change", resetTilt);

    document.addEventListener("visibilitychange", resetTilt);
  }

  /* ======================================================
       07. CANVAS PARTICLE ENGINE

       SISTEMA INSPIRADO NO NAUTILUS LAB

       - Partículas luminosas
       - Conexões entre pontos
       - Repulsão suave do cursor
       - Controle de FPS
       - Pausa fora da área visível
       - Resolução adaptativa
    ====================================================== */

  function initParticleEngine() {
    const canvas = $("#hero-canvas");

    const hero = $(".hero");

    if (!canvas || !hero) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let width = 0;
    let height = 0;

    let pixelRatio = 1;

    let particles = [];

    let frameId = null;

    let lastFrame = 0;

    let isVisible = true;

    const mouse = {
      x: -10000,
      y: -10000,
      active: false,
    };

    /* CRIAÇÃO DE PARTÍCULAS */

    function createParticle() {
      const angle = random(0, Math.PI * 2);

      const speed = random(4, CONFIG.particles.speed);

      return {
        x: random(0, width),

        y: random(0, height),

        vx: Math.cos(angle) * speed,

        vy: Math.sin(angle) * speed,

        radius: random(1.1, 2.5),

        opacity: random(0.40, 0.85),

        phase: random(0, Math.PI * 2),
      };
    }

    function createParticles() {
      const quantity = mobilePreference.matches
        ? CONFIG.particles.mobile
        : CONFIG.particles.desktop;

      particles = Array.from(
        { length: quantity },

        createParticle,
      );
    }

    /* DIMENSIONAMENTO RESPONSIVO */

    function resizeCanvas() {
      const rect = canvas.getBoundingClientRect();

      width = rect.width;

      height = rect.height;

      if (!width || !height) return;

      pixelRatio = Math.min(
        window.devicePixelRatio || 1,

        CONFIG.particles.maxPixelRatio,
      );

      canvas.width = Math.round(width * pixelRatio);

      canvas.height = Math.round(height * pixelRatio);

      ctx.setTransform(
        pixelRatio,

        0,

        0,

        pixelRatio,

        0,

        0,
      );

      createParticles();

      drawParticles(!ambientEnabled() ? 0 : performance.now());
    }

    /* FÍSICA SIMPLIFICADA */

    function updateParticle(particle, dt) {
      particle.x += particle.vx * dt;

      particle.y += particle.vy * dt;

      /* REPULSÃO DO CURSOR */

      if (mouse.active) {
        const dx = particle.x - mouse.x;

        const dy = particle.y - mouse.y;

        const distance = Math.hypot(dx, dy);

        if (distance > 0.1 && distance < CONFIG.particles.mouseRadius) {
          const intensity = 1 - distance / CONFIG.particles.mouseRadius;

          const force = intensity * 36;

          particle.vx += (dx / distance) * force * dt;

          particle.vy += (dy / distance) * force * dt;
        }
      }

      /* LIMITE DE VELOCIDADE */

      const speed = Math.hypot(
        particle.vx,

        particle.vy,
      );

      const maximumSpeed = CONFIG.particles.speed * 2;

      if (speed > maximumSpeed) {
        particle.vx = (particle.vx / speed) * maximumSpeed;

        particle.vy = (particle.vy / speed) * maximumSpeed;
      }

      /* REAPARECIMENTO NAS BORDAS */

      if (particle.x < -10) {
        particle.x = width + 10;
      }

      if (particle.x > width + 10) {
        particle.x = -10;
      }

      if (particle.y < -10) {
        particle.y = height + 10;
      }

      if (particle.y > height + 10) {
        particle.y = -10;
      }
    }

    /* DESENHO DAS CONEXÕES */

    function drawConnections() {
      const maximumDistance = CONFIG.particles.connectionDistance;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];

          const b = particles[j];

          const distance = Math.hypot(
            a.x - b.x,

            a.y - b.y,
          );

          if (distance > maximumDistance) continue;

          const opacity = (1 - distance / maximumDistance) * 0.20;

          ctx.beginPath();

          ctx.moveTo(a.x, a.y);

          ctx.lineTo(b.x, b.y);

          ctx.strokeStyle = `rgba(110,231,183,${opacity})`;

          ctx.lineWidth = 0.7;

          ctx.stroke();
        }
      }
    }

    /* DESENHO DOS PONTOS LUMINOSOS */

    function drawParticles(time) {
      ctx.clearRect(
        0,

        0,

        width,

        height,
      );

      drawConnections();

      particles.forEach((particle) => {
        const pulse = 0.8 + Math.sin(time * 0.001 + particle.phase) * 0.2;

        const opacity = particle.opacity * pulse;

        /* HALO */

        const glow = ctx.createRadialGradient(
          particle.x,

          particle.y,

          0,

          particle.x,

          particle.y,

          particle.radius * 5,
        );

        glow.addColorStop(
          0,

          `rgba(110,231,183,${opacity})`,
        );

        glow.addColorStop(
          1,

          "rgba(110,231,183,0)",
        );

        ctx.fillStyle = glow;

        ctx.beginPath();

        ctx.arc(
          particle.x,

          particle.y,

          particle.radius * 5,

          0,

          Math.PI * 2,
        );

        ctx.fill();

        /* NÚCLEO */

        ctx.beginPath();

        ctx.arc(
          particle.x,

          particle.y,

          particle.radius,

          0,

          Math.PI * 2,
        );

        ctx.fillStyle = `rgba(167,243,208,${opacity})`;

        ctx.fill();
      });
    }

    /* MOTOR PRINCIPAL */

    function animate(time) {
      frameId = null;

      if (!isVisible || document.hidden || !ambientEnabled()) return;

      const interval = 1000 / CONFIG.particles.fps;

      if (!lastFrame) {
        lastFrame = time;
      }

      const elapsed = time - lastFrame;

      if (elapsed >= interval) {
        const dt = Math.min(
          elapsed / 1000,

          0.06,
        );

        lastFrame = time;

        particles.forEach((particle) => {
          updateParticle(particle, dt);
        });

        drawParticles(time);
      }

      frameId = requestAnimationFrame(animate);
    }

    function stop() {
      if (frameId !== null) {
        cancelAnimationFrame(frameId);

        frameId = null;
      }

      lastFrame = 0;
    }

    function start() {
      if (frameId !== null || !isVisible || document.hidden || !ambientEnabled())
        return;

      lastFrame = 0;

      frameId = requestAnimationFrame(animate);
    }

    /* DETECÇÃO DO CURSOR */

    hero.addEventListener(
      "pointermove",

      (event) => {
        if (!pointerPreference.matches || event.pointerType === "touch") return;

        const rect = canvas.getBoundingClientRect();

        mouse.x = event.clientX - rect.left;

        mouse.y = event.clientY - rect.top;

        mouse.active = true;
      },

      { passive: true },
    );

    hero.addEventListener(
      "pointerleave",

      () => {
        mouse.active = false;
      },
    );

    /* PAUSA FORA DA ÁREA VISÍVEL */

    if ("IntersectionObserver" in window) {
      const visibilityObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            isVisible = entry.isIntersecting;

            if (isVisible) {
              start();
            } else {
              stop();
            }
          });
        },

        { threshold: 0 },
      );

      visibilityObserver.observe(hero);
    }

    /* PAUSA QUANDO A ABA ESTÁ OCULTA */

    document.addEventListener(
      "visibilitychange",

      () => {
        if (document.hidden) {
          stop();
        } else {
          start();
        }
      },
    );

    /* REDIMENSIONAMENTO */

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(() => {
        resizeCanvas();
      });

      resizeObserver.observe(hero);
    } else {
      window.addEventListener(
        "resize",

        resizeCanvas,

        { passive: true },
      );
    }

    /* PREFERÊNCIAS DE ACESSIBILIDADE */

    document.addEventListener(
      "excel-ambient-change",

      () => {
        if (!ambientEnabled()) {
          stop();

          drawParticles(0); // composição estática, sem animação
        } else {
          resizeCanvas();

          start();
        }
      },
    );

    /* INICIALIZAÇÃO */

    resizeCanvas();

    start();
  }

  /* ======================================================
       08. BARRA DE PROGRESSO DE ROLAGEM
    ====================================================== */

  // V1.3 — gráfico em esteira contínua com grade em parallax.
  function initLiveChart() {
    const svg = $(".dashboard-chart");
    if (!svg) return;
    const line = $(".chart-line", svg);
    const area = $(".chart-area", svg);
    const tip = $(".chart-tip", svg);
    const halo = $(".chart-halo", svg);
    const grid = $(".chart-grid-moving", svg);
    const toggle = $(".chart-toggle");
    if (!line || !area || !tip || !halo || !grid || !toggle) return;

    const endX = 290;
    const speed = 13; // unidades SVG por segundo: ~22s para atravessar o gráfico
    const gridSpeed = 4; // fundo mais lento que a curva
    let distance = 0, gridOffset = 0, previous = null, lastDraw = null, raf = null;
    let visible = true;
    let paused = !ambientEnabled();

    // Ondas viajam para a esquerda: o ponto à direita recebe novos dados.
    // A tendência é normalizada na janela para não sair dos limites do SVG.
    function sample(x) {
      const t = x + distance;
      const trend = 91 - 65 * x / endX;
      return trend + 12 * Math.sin(t * Math.PI / 61)
        + 5 * Math.sin(t * Math.PI / 24 + .8)
        + 3 * Math.cos(t * Math.PI / 95);
    }
    function render() {
      const points = [];
      for (let i = 0; i <= 96; i++) {
        const x = endX * i / 96;
        points.push([x, clamp(sample(x), 9, 110)]);
      }
      const d = points.map(([x,y], i) =>
        `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`).join(" ");
      line.setAttribute("d", d);
      area.setAttribute("d", `${d} V120 H0 Z`);
      grid.setAttribute("transform", `translate(${-gridOffset.toFixed(2)} 0)`);
      const [x,y] = points[points.length - 1];
      for (const dot of [tip, halo]) {
        dot.setAttribute("cx", x);
        dot.setAttribute("cy", y.toFixed(2));
      }
    }
    function stop() {
      if (raf !== null) cancelAnimationFrame(raf);
      raf = previous = lastDraw = null;
    }
    function frame(now) {
      raf = null;
      if (!visible || document.hidden || paused) return;
      if (previous !== null) {
        const dt = Math.min((now - previous) / 1000, .1);
        distance += dt * speed;
        gridOffset = (gridOffset + dt * gridSpeed) % 40;
      }
      previous = now;
      if (lastDraw === null || now - lastDraw >= 1000 / 30 - 1) {
        render();
        lastDraw = now;
      }
      raf = requestAnimationFrame(frame);
    }
    function sync() {
      toggle.textContent = paused ? "Ativar animações" : "Pausar animações";
      toggle.title = "Controla gráfico, partículas e brilhos decorativos";
      if (!visible || document.hidden || paused) { stop(); return; }
      if (raf === null) raf = requestAnimationFrame(frame);
    }
    toggle.hidden = false;
    toggle.addEventListener("click", toggleAmbient);
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        sync();
      });
      observer.observe(svg);
    }
    document.addEventListener("visibilitychange", sync);
    document.addEventListener("excel-ambient-change", () => {
      paused = !ambientEnabled();
      sync();
    });
    render();
    sync();
  }

  function initScrollProgress() {
    const progress = document.createElement("div");

    progress.className = "scroll-progress";

    progress.setAttribute("aria-hidden", "true");

    /* ESTILO MÍNIMO TEMPORÁRIO DO COMPONENTE */

    Object.assign(progress.style, {
      position: "fixed",

      top: "0",

      left: "0",

      width: "100%",

      height: "3px",

      background: "linear-gradient(90deg,#107c41,#6ee7b7)",

      transform: "scaleX(0)",

      transformOrigin: "left center",

      pointerEvents: "none",

      zIndex: "1000",
    });

    document.body.appendChild(progress);

    let scheduled = false;

    function update() {
      const maximum =
        document.documentElement.scrollHeight - window.innerHeight;

      const percentage =
        maximum > 0
          ? clamp(
              window.scrollY / maximum,

              0,

              1,
            )
          : 0;

      progress.style.transform = `scaleX(${percentage})`;

      scheduled = false;
    }

    function scheduleUpdate() {
      if (scheduled) return;

      scheduled = true;

      requestAnimationFrame(update);
    }

    window.addEventListener(
      "scroll",

      scheduleUpdate,

      { passive: true },
    );

    window.addEventListener(
      "resize",

      scheduleUpdate,

      { passive: true },
    );

    update();
  }

  /* ======================================================
       09. NAVEGAÇÃO ATIVA
    ====================================================== */

  function initActiveNavigation() {
    const links = $$(".site-nav a");

    if (!links.length || !("IntersectionObserver" in window)) return;

    const sections = links

      .map((link) => {
        const id = link.getAttribute("href");

        if (!id || !id.startsWith("#")) {
          return null;
        }

        return document.getElementById(id.substring(1));
      })

      .filter(Boolean);

    function activate(id) {
      links.forEach((link) => {
        const active = link.getAttribute("href") === "#" + id;

        link.classList.toggle(
          "is-active",

          active,
        );

        if (active) {
          link.setAttribute(
            "aria-current",

            "location",
          );

          link.style.color = "var(--excel-green)";
        } else {
          link.removeAttribute("aria-current");

          link.style.color = "";
        }
      });
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries

          .filter((entry) => {
            return entry.isIntersecting;
          })

          .sort((a, b) => {
            return b.intersectionRatio - a.intersectionRatio;
          });

        if (visible.length) {
          activate(visible[0].target.id);
        }
      },

      {
        rootMargin: "-20% 0px -55% 0px",

        threshold: 0,
      },
    );

    sections.forEach((section) => {
      observer.observe(section);
    });
  }

  /* ======================================================
       10. MENU MOBILE

       PREPARADO PARA MEDIA-QUERIES.CSS
    ====================================================== */

  function initMobileMenu() {
    const toggle = $("#menu-toggle");

    const navigation = $("#menu-principal");

    const header = $(".site-header");

    if (!toggle || !navigation || !header) {
      return;
    }

    const breakpoint = window.matchMedia("(max-width: 1023px)");

    function closeMenu() {
      toggle.setAttribute(
        "aria-expanded",

        "false",
      );

      toggle.setAttribute(
        "aria-label",

        "Abrir menu",
      );

      navigation.classList.remove("is-open");

      header.classList.remove("menu-open");

      navigation.hidden = breakpoint.matches;
    }

    function openMenu() {
      navigation.hidden = false;

      toggle.setAttribute(
        "aria-expanded",

        "true",
      );

      toggle.setAttribute(
        "aria-label",

        "Fechar menu",
      );

      navigation.classList.add("is-open");

      header.classList.add("menu-open");
    }

    function synchronize() {
      toggle.hidden = !breakpoint.matches;

      closeMenu();
    }

    toggle.addEventListener("click", () => {
      const expanded = toggle.getAttribute("aria-expanded") === "true";

      if (expanded) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    $$("a", navigation).forEach((link) => {
      link.addEventListener(
        "click",

        closeMenu,
      );
    });

    // Os atalhos fixos também fecham o menu, sem impedir a navegação nativa.
    $$(".brand, .header-cta", header).forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener(
      "keydown",

      (event) => {
        if (
          event.key === "Escape" &&
          toggle.getAttribute("aria-expanded") === "true"
        ) {
          closeMenu();

          toggle.focus();
        }
      },
    );

    document.addEventListener(
      "click",

      (event) => {
        if (breakpoint.matches && !header.contains(event.target)) {
          closeMenu();
        }
      },
    );

    breakpoint.addEventListener(
      "change",

      synchronize,
    );

    synchronize();
  }

  /* ======================================================
       11. ACCORDION INTELIGENTE
    ====================================================== */

  function initAccordion() {
    const items = $$(".faq-item");

    if (!items.length) return;

    items.forEach((item) => {
      item.addEventListener(
        "toggle",

        () => {
          if (!item.open) return;

          items.forEach((other) => {
            if (other !== item && other.open) {
              other.open = false;
            }
          });
        },
      );
    });
  }

  /* ======================================================
       12. MOTOR DE ANIMAÇÃO NUMÉRICA
    ====================================================== */

  const activeCounters = new WeakMap();

  const counterValues = new WeakMap();

  function animateNumber(
    element,

    target,

    formatter,

    duration = 650,
  ) {
    if (!element) return;

    const previousFrame = activeCounters.get(element);

    if (previousFrame !== undefined) {
      cancelAnimationFrame(previousFrame);
    }

    const initial = counterValues.get(element) ?? 0;

    if (
      reducedMotion() ||
      document.hidden ||
      Math.abs(target - initial) < 0.005
    ) {
      element.textContent = formatter(target);

      counterValues.set(element, target);

      activeCounters.delete(element);

      return;
    }

    const started = performance.now();

    function frame(now) {
      const progress = clamp(
        (now - started) / duration,

        0,

        1,
      );

      /* EASE OUT CUBIC */

      const eased = 1 - Math.pow(1 - progress, 3);

      const current = initial + (target - initial) * eased;

      element.textContent = formatter(current);

      counterValues.set(
        element,

        current,
      );

      if (progress < 1) {
        const id = requestAnimationFrame(frame);

        activeCounters.set(element, id);
      } else {
        element.textContent = formatter(target);

        counterValues.set(
          element,

          target,
        );

        activeCounters.delete(element);
      }
    }

    activeCounters.set(
      element,

      requestAnimationFrame(frame),
    );
  }

  /* ======================================================
       13. CALCULADORA DE PRECIFICAÇÃO

       FÓRMULAS:

       Preço = Custo / (1 - Taxa - Margem)

       Resultado = Preço - Custo - Taxas

       Markup = (Preço / Custo - 1) * 100
    ====================================================== */

  function initCalculator() {
    const calculator = $("#pricing-calculator");

    if (!calculator) return;

    const cost = $("#cost", calculator);

    const fee = $("#fee", calculator);

    const margin = $("#margin", calculator);

    const priceResult = $("#price-result");

    const profitResult = $("#profit-result");

    const markupResult = $("#markup-result");

    const calculateButton = $("#calculate-price");

    const resetButton = $("#reset-calculator");

    const errorMessage = $("#calc-error");

    const note = $("#calc-note");

    if (
      !cost ||
      !fee ||
      !margin ||
      !priceResult ||
      !profitResult ||
      !markupResult ||
      !calculateButton ||
      !resetButton ||
      !errorMessage
    )
      return;

    const inputs = [cost, fee, margin];

    /* ESTADO INICIAL */

    counterValues.set(
      priceResult,

      85.71,
    );

    counterValues.set(
      profitResult,

      17.14,
    );

    counterValues.set(
      markupResult,

      42.86,
    );

    /* EVITA LEITURA DE CADA QUADRO DA ANIMAÇÃO */

    const resultsContainer = $(".calculator-results", calculator);

    if (resultsContainer) {
      resultsContainer.setAttribute(
        "aria-live",

        "off",
      );
    }

    function clearErrors() {
      errorMessage.textContent = "";

      inputs.forEach((input) => {
        input.removeAttribute("aria-invalid");
      });
    }

    function showError(message, fields = []) {
      errorMessage.textContent = message;

      fields.forEach((field) => {
        field.setAttribute(
          "aria-invalid",

          "true",
        );
      });
    }

    function invalidateResults() {
      [priceResult, profitResult, markupResult].forEach((element) => {
        const frameId = activeCounters.get(element);

        if (frameId !== undefined) {
          cancelAnimationFrame(frameId);

          activeCounters.delete(element);
        }

        element.textContent = "—";
      });

      if (note) {
        note.textContent = "Corrija os valores para calcular.";
      }
    }

    function calculate(animate = true) {
      clearErrors();

      const costValue = cost.valueAsNumber;

      const feeValue = fee.valueAsNumber;

      const marginValue = margin.valueAsNumber;

      /* VALIDAÇÃO DO CUSTO */

      if (
        !Number.isFinite(costValue) ||
        costValue < 0.01 ||
        !cost.validity.valid
      ) {
        showError(
          "Informe um custo válido, a partir de R$ 0,01.",

          [cost],
        );

        invalidateResults();

        return false;
      }

      /* VALIDAÇÃO DAS TAXAS */

      if (
        !Number.isFinite(feeValue) ||
        feeValue < 0 ||
        feeValue >= 100 ||
        !fee.validity.valid
      ) {
        showError(
          "Informe uma taxa entre 0% e 99,99%.",

          [fee],
        );

        invalidateResults();

        return false;
      }

      /* VALIDAÇÃO DA MARGEM */

      if (
        !Number.isFinite(marginValue) ||
        marginValue < 0 ||
        marginValue >= 100 ||
        !margin.validity.valid
      ) {
        showError(
          "Informe uma margem entre 0% e 99,99%.",

          [margin],
        );

        invalidateResults();

        return false;
      }

      /* TAXA + MARGEM NÃO PODEM ATINGIR 100% */

      if (feeValue + marginValue >= 100) {
        showError(
          "A soma das taxas e da margem deve ser inferior a 100%.",

          [fee, margin],
        );

        invalidateResults();

        return false;
      }

      const feeDecimal = feeValue / 100;

      const marginDecimal = marginValue / 100;

      const denominator = 1 - feeDecimal - marginDecimal;

      const price = costValue / denominator;

      const totalFees = price * feeDecimal;

      const profit = price - costValue - totalFees;

      const markup = (price / costValue - 1) * 100;

      if (
        !Number.isFinite(price) ||
        !Number.isFinite(profit) ||
        !Number.isFinite(markup)
      ) {
        showError("Não foi possível calcular esses valores.");

        invalidateResults();

        return false;
      }

      /* ATUALIZAÇÃO DOS RESULTADOS */

      if (animate) {
        animateNumber(
          priceResult,

          price,

          formatCurrency,

          CONFIG.calculator.animationDuration,
        );

        animateNumber(
          profitResult,

          profit,

          formatCurrency,

          CONFIG.calculator.animationDuration,
        );

        animateNumber(
          markupResult,

          markup,

          formatPercentage,

          CONFIG.calculator.animationDuration,
        );
      } else {
        priceResult.textContent = formatCurrency(price);

        profitResult.textContent = formatCurrency(profit);

        markupResult.textContent = formatPercentage(markup);

        counterValues.set(priceResult, price);

        counterValues.set(profitResult, profit);

        counterValues.set(markupResult, markup);
      }

      /* CONFIRMAÇÃO ACESSÍVEL */

      errorMessage.textContent = "";

      if (note) {
        note.textContent = `Simulação atualizada. Preço sugerido:
                    ${formatCurrency(price)}.
                    Valores aproximados, sem orientação fiscal.`;
      }

      return true;
    }

    /* ATIVAR BOTÕES */

    calculateButton.disabled = false;

    resetButton.disabled = false;

    calculateButton.addEventListener(
      "click",

      () => {
        calculate(true);
      },
    );

    /* RESTAURAR EXEMPLO */

    resetButton.addEventListener(
      "click",

      () => {
        cost.value = CONFIG.calculator.defaults.cost;

        fee.value = CONFIG.calculator.defaults.fee;

        margin.value = CONFIG.calculator.defaults.margin;

        calculate(true);
      },
    );

    /* INTERAÇÃO COM OS CAMPOS */

    inputs.forEach((input) => {
      input.addEventListener(
        "input",

        () => {
          clearErrors();

          invalidateResults();

          if (note) {
            note.textContent = "Valores alterados. Clique em Calcular preço.";
          }
        },
      );

      input.addEventListener(
        "keydown",

        (event) => {
          if (event.key === "Enter") {
            event.preventDefault();

            calculate(true);
          }
        },
      );
    });

    if (note) {
      note.setAttribute("role", "status");
    }

    calculate(false);
  }

  /* ======================================================
       14. DIAGNÓSTICO DO PROJETO
    ====================================================== */

  function showDiagnostics() {
    console.info(
      "%c LUKAS MARTINS ",

      `background:#107c41;
             color:#ffffff;
             padding:8px 14px;
             font-weight:bold;
             border-radius:5px;`,
    );

    console.info("[Excel Landing] JavaScript V1.5 inicializado.", { movimentoReduzido: reducedMotion() });
  }

  /* ======================================================
       15. INICIALIZAÇÃO GERAL
    ====================================================== */

  function initialize() {
    /* EVITA INICIALIZAÇÃO DUPLICADA */

    if (document.documentElement.dataset.excelReady === "true") return;

    document.documentElement.dataset.excelReady = "true";
    syncAmbient();

    initializeComponent(
      "Reveal Animations",

      initRevealAnimations,
    );

    initializeComponent(
      "Mouse Glow",

      initMouseGlow,
    );

    initializeComponent(
      "Dashboard Tilt",

      initDashboardTilt,
    );

    initializeComponent(
      "Canvas Particle Engine",

      initParticleEngine,
    );

    initializeComponent("Live SVG Chart", initLiveChart);

    initializeComponent(
      "Scroll Progress",

      initScrollProgress,
    );

    initializeComponent(
      "Active Navigation",

      initActiveNavigation,
    );

    initializeComponent(
      "Mobile Menu",

      initMobileMenu,
    );

    initializeComponent(
      "FAQ Accordion",

      initAccordion,
    );

    initializeComponent(
      "Pricing Calculator",

      initCalculator,
    );

    showDiagnostics();
  }

  /* AGUARDAR ESTRUTURA HTML */

  if (document.readyState === "loading") {
    document.addEventListener(
      "DOMContentLoaded",

      initialize,

      { once: true },
    );
  } else {
    initialize();
  }
})();

/* ==========================================================

   FIM DO MAIN.JS — VERSÃO 1.5

   LUKAS MARTINS
   LANDING PAGE 01 — EXCEL

========================================================== */
