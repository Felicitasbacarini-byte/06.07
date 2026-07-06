// =========================
// NAVBAR SCROLLED
// =========================

const navbar = document.querySelector(".navbar");

function updateNavbar() {
  if (!navbar) return;

  if (window.scrollY > 24) {
    navbar.classList.add("is-scrolled");
  } else {
    navbar.classList.remove("is-scrolled");
  }
}

window.addEventListener("scroll", updateNavbar);
updateNavbar();


// =========================
// CURSOR GLOW
// =========================

const cursorGlow = document.querySelector(".cursor-glow");

if (cursorGlow) {
  window.addEventListener("mousemove", (event) => {
    cursorGlow.classList.add("is-visible");

    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  });

  window.addEventListener("mouseleave", () => {
    cursorGlow.classList.remove("is-visible");
  });

  const hoverElements = document.querySelectorAll("a, button, .btn");

  hoverElements.forEach((element) => {
    element.addEventListener("mouseenter", () => {
      cursorGlow.classList.add("is-hover");
    });

    element.addEventListener("mouseleave", () => {
      cursorGlow.classList.remove("is-hover");
    });
  });
}


// =========================
// SCROLL REVEAL
// =========================

const revealElements = document.querySelectorAll(".reveal");

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.16,
    rootMargin: "0px 0px -80px 0px"
  }
);

revealElements.forEach((element) => {
  revealObserver.observe(element);
});

/* =========================
   02 SOBRE APEX
   circuito + contadores
========================= */

(function () {
  const section = document.querySelector("#sobre-apex");
  if (!section) return;

  const points = Array.from(section.querySelectorAll(".track-point"));
  const popup = section.querySelector("#trackPopup");
  const popupTitle = section.querySelector("#trackPopupTitle");
  const popupText = section.querySelector("#trackPopupText");

  /* -------------------------
     CIRCUITO
     Las cards NO aparecen al inicio.
     Solo aparecen con hover.
  ------------------------- */

  const popupData = [
    {
      title: "Telemetría",
      text: "Detecta frenadas, aceleración y trazadas con datos reales.",
      left: 2,
      top: 55
    },
    {
      title: "Trazadas",
      text: "Ajusta entrada, vértice y salida para ganar precisión.",
      left: 24,
      top: 6
    },
    {
      title: "Comparativas",
      text: "Compara vueltas y sectores para ver dónde perdés tiempo.",
      left: 58,
      top: 66
    },
    {
      title: "Decisiones",
      text: "Convertí datos en acciones concretas durante carrera.",
      left: 8,
      top: 68
    }
  ];

  function showCard(index) {
    const item = popupData[index];
    if (!item || !popup || !popupTitle || !popupText) return;

    points.forEach((point, pointIndex) => {
      point.classList.toggle("is-active", pointIndex === index);
    });

    popupTitle.textContent = item.title;
    popupText.textContent = item.text;

    popup.style.left = `${item.left}%`;
    popup.style.top = `${item.top}%`;

    popup.classList.add("is-visible");
  }

  function hideCard() {
    points.forEach((point) => {
      point.classList.remove("is-active");
    });

    if (popup) {
      popup.classList.remove("is-visible");
    }
  }

  points.forEach((point, index) => {
    point.classList.remove("is-active");

    point.addEventListener("mouseenter", () => {
      showCard(index);
    });

    point.addEventListener("mouseleave", () => {
      hideCard();
    });

    point.addEventListener("focus", () => {
      showCard(index);
    });

    point.addEventListener("blur", () => {
      hideCard();
    });
  });

  hideCard();

  /* -------------------------
     CONTADORES
  ------------------------- */

  const counterSpans = Array.from(section.querySelectorAll(".count-up"));
  let countersStarted = false;

  const counterItems = counterSpans.map((span) => {
    const strong = span.closest("strong");
    const target = parseInt(span.dataset.target, 10) || 0;

    if (strong) {
      strong.textContent = "+0";
    }

    return { strong, target };
  });

  function animateCounter(strong, target, delay) {
    if (!strong) return;

    setTimeout(() => {
      const duration = 2200;
      const startTime = performance.now();

      function update(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = Math.floor(target * eased);

        strong.textContent = `+${value.toLocaleString("es-AR")}`;

        if (progress < 1) {
          requestAnimationFrame(update);
        } else {
          strong.textContent = `+${target.toLocaleString("es-AR")}`;
        }
      }

      requestAnimationFrame(update);
    }, delay);
  }

  function startCounters() {
    if (countersStarted) return;
    countersStarted = true;

    counterItems.forEach((item, index) => {
      animateCounter(item.strong, item.target, index * 180);
    });
  }

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        startCounters();
      }
    });
  }, {
    threshold: 0.45,
    rootMargin: "0px 0px -120px 0px"
  });

  counterObserver.observe(section);
})();

// =========================
// STATEMENT - LETRA POR LETRA CON PANTALLA FIJA
// =========================

function initStatementSection() {
  const section = document.querySelector(".statement-section");
  if (!section) return;

  const splitElements = section.querySelectorAll("[data-split]");
  let chars = [];

  splitElements.forEach((element) => {
    if (element.dataset.splitted === "true") return;

    const text = element.textContent;
    element.textContent = "";
    element.dataset.splitted = "true";

    [...text].forEach((char) => {
      const span = document.createElement("span");
      span.className = "statement-char";

      if (char === " ") {
        span.innerHTML = "&nbsp;";
      } else {
        span.textContent = char;
      }

      element.appendChild(span);
      chars.push(span);
    });
  });

  function updateStatementReveal() {
    const rect = section.getBoundingClientRect();
    const windowHeight = window.innerHeight;

    /*
      La animación empieza cuando la sección llega arriba de la pantalla.
      Mientras scrolleás dentro de la sección, la pantalla queda fija
      por el position: sticky del CSS.
    */

    const scrollInsideSection = -rect.top;
    const maxScroll = section.offsetHeight - windowHeight;

    let progress = scrollInsideSection / (maxScroll * 0.88);
    progress = Math.max(0, Math.min(progress, 1));

    const visibleCount = Math.floor(progress * chars.length);

    chars.forEach((char, index) => {
      if (index < visibleCount) {
        char.classList.add("is-visible");
      } else {
        char.classList.remove("is-visible");
      }
    });
  }

  updateStatementReveal();

  window.addEventListener("scroll", updateStatementReveal);
  window.addEventListener("resize", updateStatementReveal);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initStatementSection);
} else {
  initStatementSection();
}

// =========================
// PILARES - ACCORDION HORIZONTAL
// =========================

(() => {
  const pillarCards = document.querySelectorAll(".pillar-card");
  if (!pillarCards.length) return;

  pillarCards.forEach((card) => {
    card.addEventListener("click", () => {
      pillarCards.forEach((otherCard) => {
        otherCard.classList.remove("is-active");
      });

      card.classList.add("is-active");
    });

    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        card.click();
      }
    });
  });
})();

// =========================
// 04 TECNOLOGÍA INTERACTIVA
// =========================

function initTech2Section() {
  const section = document.querySelector(".tech2-section");
  const scene = document.querySelector(".tech2-scene");
  const hotspots = document.querySelectorAll(".tech2-hotspot");

  const title = document.getElementById("tech2Title");
  const text = document.getElementById("tech2Text");
  const data = document.getElementById("tech2Data");
  const eyebrow = document.getElementById("tech2Eyebrow");

  if (!section || !scene || !hotspots.length) return;

  const info = {
    screen: {
      eyebrow: "Display central",
      title: "Pantalla LCD",
      text: "Lectura de velocidad, marcha, delta y datos clave para corregir decisiones en tiempo real.",
      data: ["200 km/h", "Delta en vivo", "Lectura rápida"]
    },
    bottom: {
      eyebrow: "Control dinámico",
      title: "Ajuste rápido",
      text: "Controles inferiores para modificar parámetros durante la sesión sin perder foco en la conducción.",
      data: ["4 encoders", "Setup dinámico", "Respuesta inmediata"]
    },
    left: {
      eyebrow: "Input lateral",
      title: "Sector izquierdo",
      text: "Comandos de precisión para acciones rápidas, gestión de funciones y reducción del tiempo de reacción.",
      data: ["Acceso con pulgar", "Control lateral", "Menor reacción"]
    },
    right: {
      eyebrow: "Gestión avanzada",
      title: "Sector derecho",
      text: "Área destinada a funciones de carrera, cambios de configuración y control avanzado del vehículo.",
      data: ["Gestión de carrera", "Inputs rápidos", "Mayor precisión"]
    }
  };

  function limit(value, min, max) {
    return Math.min(Math.max(value, min), max);
  }

  function mix(a, b, t) {
    return a + (b - a) * t;
  }

  function isMobile() {
    return window.innerWidth <= 980;
  }

  function clearSelectedHotspots() {
    hotspots.forEach((hotspot) => {
      hotspot.classList.remove("is-selected");
    });
  }

  function setDefaultPanel() {
    if (eyebrow) {
      eyebrow.textContent = isMobile() ? "Interacción táctil" : "Interacción guiada";
    }

    if (title) {
      title.textContent = "Explorá el volante";
    }

    if (text) {
      text.textContent = isMobile()
        ? "Tocá una zona del volante para ver la información correspondiente."
        : "Hacé scroll y pasá el cursor sobre cada zona del volante.";
    }

    if (data) {
      data.innerHTML = `
        <small>Display</small>
        <small>Inputs</small>
        <small>Precisión</small>
      `;
    }
  }

  function updateTech2() {
    if (isMobile()) {
      scene.classList.add("is-interactive");
      scene.style.setProperty("--copy-opacity", 1);
      scene.style.setProperty("--wheel-left", "50%");
      scene.style.setProperty("--wheel-width", "min(96vw, 760px)");
      return;
    }

    const rect = section.getBoundingClientRect();
    const sceneHeight = scene.offsetHeight;
    const total = section.offsetHeight - sceneHeight;
    const progress = limit(-rect.top / total, 0, 1);

    let left = 68;
    let top = 44;
    let width = 38;
    let copyOpacity = 1;

    scene.classList.remove("is-interactive");
    scene.classList.remove("has-zone");
    scene.dataset.zone = "";
    clearSelectedHotspots();
    setDefaultPanel();

    /* FASE 1: desaparece rápido el texto institucional */
    if (progress <= 0.16) {
      const t = progress / 0.16;

      left = 68;
      top = 44;
      width = mix(38, 42, t);

      copyOpacity = 1 - limit(t * 2.6, 0, 1);
    }

    /* FASE 2: el volante viaja hacia el centro */
    if (progress > 0.16 && progress <= 0.42) {
      const t = (progress - 0.16) / 0.26;

      left = mix(68, 40, t);
      top = mix(44, 45, t);
      width = mix(42, 50, t);

      copyOpacity = 0;

      if (t > 0.35) {
        scene.classList.add("is-interactive");
      }
    }

    /* FASE 3: volante grande + panel al costado */
    if (progress > 0.42) {
      const t = (progress - 0.42) / 0.58;

      left = 40;
      top = 45;
      width = mix(50, 56, t);

      copyOpacity = 0;
      scene.classList.add("is-interactive");
    }

    scene.style.setProperty("--wheel-left", `${left}vw`);
    scene.style.setProperty("--wheel-top", `${top}%`);
    scene.style.setProperty("--wheel-width", `${width}vw`);
    scene.style.setProperty("--copy-opacity", copyOpacity);
  }

  function showZone(zone, keepSelected = false) {
    const item = info[zone];
    if (!item) return;

    scene.dataset.zone = zone;
    scene.classList.add("has-zone");

    if (eyebrow) eyebrow.textContent = item.eyebrow;
    if (title) title.textContent = item.title;
    if (text) text.textContent = item.text;

    if (data) {
      data.innerHTML = item.data.map((value) => `<small>${value}</small>`).join("");
    }

    clearSelectedHotspots();

    if (keepSelected) {
      const active = document.querySelector(`.tech2-hotspot[data-zone="${zone}"]`);
      if (active) active.classList.add("is-selected");
    }
  }

  function hideZone() {
    if (isMobile()) return;

    scene.dataset.zone = "";
    scene.classList.remove("has-zone");
    clearSelectedHotspots();
    setDefaultPanel();
  }

  hotspots.forEach((hotspot) => {
    const zone = hotspot.dataset.zone;

    hotspot.addEventListener("mouseenter", () => {
      if (!isMobile() && scene.classList.contains("is-interactive")) {
        showZone(zone, false);
      }
    });

    hotspot.addEventListener("mouseleave", () => {
      if (!isMobile()) {
        hideZone();
      }
    });

    hotspot.addEventListener("click", () => {
      if (isMobile()) {
        showZone(zone, true);
      } else if (scene.classList.contains("is-interactive")) {
        showZone(zone, true);
      }
    });

    hotspot.addEventListener("focus", () => {
      if (!isMobile() && scene.classList.contains("is-interactive")) {
        showZone(zone, false);
      }
    });

    hotspot.addEventListener("blur", () => {
      if (!isMobile()) {
        hideZone();
      }
    });
  });

  setDefaultPanel();
  updateTech2();

  window.addEventListener("scroll", updateTech2);
  window.addEventListener("resize", () => {
    setDefaultPanel();
    updateTech2();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initTech2Section);
} else {
  initTech2Section();
}

// =========================
// 05 CURSOS - HOVER / TAP
// =========================

function initCoursesSection() {
  const section = document.querySelector(".courses-section");
  if (!section) return;

  const cards = section.querySelectorAll(".course-card");

  cards.forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.closest("a")) return;

      cards.forEach((item) => {
        if (item !== card) {
          item.classList.remove("is-active");
        }
      });

      card.classList.toggle("is-active");
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCoursesSection);
} else {
  initCoursesSection();
}

/* =========================
   FORMULA 3 - DRAG SCROLL MOBILE
========================= */

function initF3Section() {
  const track = document.querySelector("[data-drag-scroll]");
  if (!track) return;

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;

  function isMobileLayout() {
    return window.innerWidth <= 768;
  }

  track.addEventListener("pointerdown", (event) => {
    if (!isMobileLayout()) return;

    isDown = true;
    startX = event.pageX - track.offsetLeft;
    scrollLeft = track.scrollLeft;

    track.classList.add("is-dragging");
  });

  track.addEventListener("pointerleave", () => {
    isDown = false;
    track.classList.remove("is-dragging");
  });

  track.addEventListener("pointerup", () => {
    isDown = false;
    track.classList.remove("is-dragging");
  });

  track.addEventListener("pointermove", (event) => {
    if (!isDown || !isMobileLayout()) return;

    event.preventDefault();

    const x = event.pageX - track.offsetLeft;
    const walk = (x - startX) * 1.15;

    track.scrollLeft = scrollLeft - walk;
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initF3Section);
} else {
  initF3Section();
}

/* =========================
   CIRCUITOS - SCROLL HORIZONTAL
========================= */

function initCircuitsHorizontalScroll() {
  const section = document.querySelector(".circuits-section");
  const track = document.querySelector("#circuitsTrack");

  if (!section || !track) return;

  function isMobile() {
    return window.innerWidth <= 768;
  }

  function updateHeight() {
    if (isMobile()) {
      section.style.height = "auto";
      track.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    const viewportWidth = window.innerWidth;
    const trackWidth = track.scrollWidth;

    const scrollDistance = Math.max(0, trackWidth - viewportWidth + 260);

    section.style.height = `${window.innerHeight + scrollDistance}px`;
  }

  function updateScroll() {
    if (isMobile()) {
      track.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    const rect = section.getBoundingClientRect();
    const maxScroll = section.offsetHeight - window.innerHeight;

    const current = Math.min(Math.max(-rect.top, 0), maxScroll);
    const progress = maxScroll === 0 ? 0 : current / maxScroll;

    const viewportWidth = window.innerWidth;
    const trackWidth = track.scrollWidth;
    const maxTranslate = Math.max(0, trackWidth - viewportWidth + 260);

    track.style.transform = `translate3d(${-maxTranslate * progress}px, 0, 0)`;
  }

  let ticking = false;

  function onScroll() {
    if (ticking) return;

    ticking = true;

    window.requestAnimationFrame(() => {
      updateScroll();
      ticking = false;
    });
  }

  window.addEventListener("resize", () => {
    updateHeight();
    updateScroll();
  });

  window.addEventListener("scroll", onScroll, { passive: true });

  window.addEventListener("load", () => {
    updateHeight();
    updateScroll();
  });

  updateHeight();
  updateScroll();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initCircuitsHorizontalScroll);
} else {
  initCircuitsHorizontalScroll();
}

/* =========================
   SECCIÓN 02 - CARD PEGADA AL CUADRADO
   NO MODIFICA LA ANIMACIÓN DEL CIRCUITO
========================= */

function initAboutCircuitCardNextToPoint() {
  const section = document.querySelector("#sobre-apex");
  if (!section) return;

  const wrap = section.querySelector(".circuit-wrap");
  const info = section.querySelector(".circuit-wrap > .circuit-info");
  const points = section.querySelectorAll(".circuit-point");

  if (!wrap || !info || !points.length) return;

  const content = [
    {
      step: "01",
      title: "Telemetría en tiempo real",
      text: "Lectura de frenadas, aceleración y trazadas para entender cada vuelta."
    },
    {
      step: "02",
      title: "Comparación de sectores",
      text: "Comparamos cada sector para detectar dónde se pierde tiempo y dónde se puede mejorar."
    },
    {
      step: "03",
      title: "Mejora aplicada",
      text: "Convertimos los datos en decisiones concretas para corregir la conducción."
    }
  ];

  const stepEl = info.querySelector("#circuitStep");
  const titleEl = info.querySelector("#circuitTitle");
  const textEl = info.querySelector("#circuitText");

  function moveCardToPoint(point) {
    const wrapRect = wrap.getBoundingClientRect();
    const pointRect = point.getBoundingClientRect();

    const cardWidth = info.offsetWidth || 198;
    const cardHeight = info.offsetHeight || 118;
    const gap = 22;

    const pointCenterX = pointRect.left - wrapRect.left + pointRect.width / 2;
    const pointCenterY = pointRect.top - wrapRect.top + pointRect.height / 2;

    let left = pointCenterX + gap;
    let top = pointCenterY;

    /* Si la card se va para la derecha, aparece a la izquierda del cuadrado */
    if (left + cardWidth > wrapRect.width) {
      left = pointCenterX - cardWidth - gap;
    }

    /* Si se va muy a la izquierda, la vuelve a meter */
    if (left < 8) {
      left = pointCenterX + gap;
    }

    /* Evita que se corte arriba o abajo */
    const minTop = cardHeight / 2 + 8;
    const maxTop = wrapRect.height - cardHeight / 2 - 8;
    top = Math.max(minTop, Math.min(top, maxTop));

    /* IMPORTANTE: esto pisa cualquier posición vieja */
    info.style.setProperty("left", `${left}px`, "important");
    info.style.setProperty("top", `${top}px`, "important");
    info.style.setProperty("right", "auto", "important");
    info.style.setProperty("bottom", "auto", "important");
    info.style.setProperty("inset", "auto", "important");
  }

  function activatePoint(index) {
    const point = points[index];
    const data = content[index];

    if (!point || !data) return;

    points.forEach((item, i) => {
      item.classList.toggle("is-active", i === index);
    });

    if (stepEl) stepEl.textContent = data.step;
    if (titleEl) titleEl.textContent = data.title;
    if (textEl) textEl.textContent = data.text;

    wrap.classList.add("has-info");

    requestAnimationFrame(() => {
      moveCardToPoint(point);
    });
  }

  points.forEach((point, index) => {
    point.addEventListener("mouseenter", () => {
      setTimeout(() => activatePoint(index), 0);
    });

    point.addEventListener("click", () => {
      setTimeout(() => activatePoint(index), 0);
    });

    point.addEventListener("focus", () => {
      setTimeout(() => activatePoint(index), 0);
    });
  });

  window.addEventListener("resize", () => {
    const activeIndex = [...points].findIndex((point) =>
      point.classList.contains("is-active")
    );

    if (activeIndex >= 0) {
      activatePoint(activeIndex);
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAboutCircuitCardNextToPoint);
} else {
  initAboutCircuitCardNextToPoint();
}

/* =========================================
   ADVANCED - PROGRAMA DEL CURSO / SCROLL HORIZONTAL
========================================= */

(function () {
  const section = document.querySelector('.advanced-program-section');
  const sticky = document.querySelector('.advanced-program-sticky');
  const track = document.getElementById('advancedProgramTrack');

  if (!section || !sticky || !track) return;

  function updateAdvancedProgramScroll() {
    if (window.innerWidth <= 1024) {
      track.style.transform = 'translate3d(0,0,0)';
      return;
    }

    const sectionTop = section.offsetTop;
    const sectionHeight = section.offsetHeight;
    const maxScrollableY = sectionHeight - window.innerHeight;

    const currentY = window.scrollY - sectionTop;
    const progress = Math.min(Math.max(currentY / maxScrollableY, 0), 1);

    const trackScrollDistance = track.scrollWidth - sticky.clientWidth + 120;
    const moveX = progress * trackScrollDistance;

    track.style.transform = `translate3d(${-moveX}px, 0, 0)`;
  }

  window.addEventListener('scroll', updateAdvancedProgramScroll, { passive: true });
  window.addEventListener('resize', updateAdvancedProgramScroll);
  window.addEventListener('load', updateAdvancedProgramScroll);
})();

/* =========================================
   REVEAL ON SCROLL
========================================= */

(function () {
  const items = document.querySelectorAll('.reveal');
  if (!items.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
      }
    });
  }, {
    threshold: 0.18
  });

  items.forEach((item) => io.observe(item));
})();

/* =========================
   ADVANCED - COACHES ACORDEÓN
========================= */

(function () {
  const accordion = document.querySelector(".coach-accordion");
  if (!accordion) return;

  const panels = accordion.querySelectorAll(".coach-panel");

  panels.forEach((panel, index) => {
    const trigger = panel.querySelector(".coach-trigger");

    trigger.addEventListener("click", () => {
      accordion.dataset.active = index;

      panels.forEach((item, itemIndex) => {
        item.classList.toggle("is-active", itemIndex === index);
      });
    });
  });
})();

/* =========================
   ADVANCED - FAQ ACORDEÓN
========================= */

(function () {
  const faqItems = document.querySelectorAll(".faq-item");

  if (!faqItems.length) return;

  faqItems.forEach((item) => {
    const button = item.querySelector(".faq-question");

    button.addEventListener("click", () => {
      const isOpen = item.classList.contains("is-open");

      faqItems.forEach((faq) => {
        faq.classList.remove("is-open");
      });

      if (!isOpen) {
        item.classList.add("is-open");
      }
    });
  });
})();

/* =========================
   PANTALLA DE CARGA GLOBAL
   solo marca - 2 segundos
========================= */

(function () {
  const loader = document.getElementById("pageLoader");
  if (!loader) return;

  const LOADER_TIME = 1000;

  function showLoader() {
    loader.classList.remove("is-hidden");
  }

  function hideLoader() {
    loader.classList.add("is-hidden");
  }

  /* Al entrar a cualquier página */
  document.addEventListener("DOMContentLoaded", () => {
    showLoader();

    setTimeout(() => {
      hideLoader();
    }, LOADER_TIME);
  });

  /* Al pasar entre index y advanced */
  document.querySelectorAll("a[href]").forEach((link) => {
    const href = link.getAttribute("href");

    if (!href) return;

    const isMail = href.startsWith("mailto:");
    const isTel = href.startsWith("tel:");
    const isAnchorOnly = href.startsWith("#");
    const opensNewTab = link.target === "_blank";

    const goesToIndex = href.includes("index.html");
    const goesToAdvanced = href.includes("advanced.html");

    if (isMail || isTel || isAnchorOnly || opensNewTab) return;
    if (!goesToIndex && !goesToAdvanced) return;

    link.addEventListener("click", function (event) {
      event.preventDefault();

      showLoader();

      setTimeout(() => {
        window.location.href = href;
      }, LOADER_TIME);
    });
  });
})();

