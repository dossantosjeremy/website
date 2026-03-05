/* ============================================================
   main.js — Jérémy Dos Santos site
   ============================================================ */

document.addEventListener("DOMContentLoaded", function () {
  initMobileNav();
  initStickyNav();
  setActiveNavLink();
  initWorkFilter();
  initProcessTabs();
  initAccordion();
  initPasswordGate();
  initBrandLogoHover();
});

/* ============================================================
   Navigation
   ============================================================ */

function initMobileNav() {
  const toggle   = document.getElementById("nav-toggle");
  const menu     = document.getElementById("mobile-menu");
  const iconMenu  = document.getElementById("icon-menu");
  const iconClose = document.getElementById("icon-close");
  if (!toggle || !menu) return;

  function openMenu() {
    menu.classList.remove("hidden");
    iconMenu.classList.add("hidden");
    iconClose.classList.remove("hidden");
    toggle.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    menu.classList.add("hidden");
    iconMenu.classList.remove("hidden");
    iconClose.classList.add("hidden");
    toggle.setAttribute("aria-expanded", "false");
  }

  toggle.addEventListener("click", function () {
    const isOpen = !menu.classList.contains("hidden");
    isOpen ? closeMenu() : openMenu();
  });

  // Close on outside click
  document.addEventListener("click", function (e) {
    const nav = document.getElementById("site-nav");
    if (nav && !nav.contains(e.target)) closeMenu();
  });

  // Close on Escape
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });
}

function initStickyNav() {
  const nav = document.getElementById("site-nav");
  if (!nav) return;

  function updateNav() {
    if (window.scrollY > 10) {
      nav.classList.add("shadow-md");
    } else {
      nav.classList.remove("shadow-md");
    }
  }

  window.addEventListener("scroll", updateNav, { passive: true });
  updateNav();
}

function setActiveNavLink() {
  const path = window.location.pathname.replace(/\/$/, "");
  document.querySelectorAll(".nav-link").forEach(function (link) {
    const href = link.getAttribute("href");
    if (!href) return;
    const linkPath = href.replace(/\/$/, "");
    if (linkPath === path || (linkPath !== "" && path.startsWith(linkPath + "/"))) {
      link.classList.add("nav-link-active");
    }
  });
}

/* ============================================================
   Work page filter
   ============================================================ */

function initWorkFilter() {
  const filterBtns = document.querySelectorAll("[data-filter]");
  const cards       = document.querySelectorAll("[data-category]");
  if (!filterBtns.length) return;

  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      const filter = btn.dataset.filter;

      // Update active button styles
      filterBtns.forEach(function (b) {
        b.classList.remove("bg-brand-blue", "text-white");
        b.classList.add("bg-white", "text-brand-text");
      });
      btn.classList.add("bg-brand-blue", "text-white");
      btn.classList.remove("bg-white", "text-brand-text");

      // Show/hide cards
      cards.forEach(function (card) {
        if (filter === "all" || card.dataset.category === filter) {
          card.style.display = "";
          card.classList.remove("opacity-0");
        } else {
          card.style.display = "none";
        }
      });
    });
  });
}

/* ============================================================
   Process page tabs
   ============================================================ */

function initProcessTabs() {
  const tabs    = document.querySelectorAll("[data-tab-trigger]");
  const panels  = document.querySelectorAll("[data-tab-panel]");
  if (!tabs.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      const target = tab.dataset.tabTrigger;

      // Update tab styles
      tabs.forEach(function (t) {
        t.classList.remove("border-brand-blue", "text-brand-blue");
        t.classList.add("border-transparent", "text-brand-muted");
        t.setAttribute("aria-selected", "false");
      });
      tab.classList.add("border-brand-blue", "text-brand-blue");
      tab.classList.remove("border-transparent", "text-brand-muted");
      tab.setAttribute("aria-selected", "true");

      // Show correct panel
      panels.forEach(function (panel) {
        if (panel.dataset.tabPanel === target) {
          panel.classList.remove("hidden");
        } else {
          panel.classList.add("hidden");
        }
      });
    });
  });
}

/* ============================================================
   FAQ Accordion
   ============================================================ */

function initAccordion() {
  const triggers = document.querySelectorAll(".accordion-trigger");
  if (!triggers.length) return;

  triggers.forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const item     = trigger.closest(".accordion-item");
      const content  = item.querySelector(".accordion-content");
      const icon     = trigger.querySelector(".accordion-icon");
      const isOpen   = content.classList.contains("open");

      // Close all open items
      document.querySelectorAll(".accordion-content.open").forEach(function (c) {
        c.classList.remove("open");
        const parentIcon = c.closest(".accordion-item").querySelector(".accordion-icon");
        if (parentIcon) parentIcon.style.transform = "";
      });

      // Toggle clicked
      if (!isOpen) {
        content.classList.add("open");
        if (icon) icon.style.transform = "rotate(180deg)";
      }
    });
  });
}

/* ============================================================
   Password Gate
   ============================================================ */

function initPasswordGate() {
  const gate = document.getElementById("password-gate");
  if (!gate) return;

  const slug   = document.body.dataset.slug || "";
  const key    = "unlocked-" + slug;

  // Already unlocked this session
  if (sessionStorage.getItem(key)) {
    gate.remove();
    return;
  }

  const submitBtn = document.getElementById("pw-submit");
  const pwInput   = document.getElementById("pw-input");
  const pwError   = document.getElementById("pw-error");

  function attempt() {
    const input   = pwInput.value.trim();
    const correct = gate.dataset.password || "";
    if (input === correct) {
      sessionStorage.setItem(key, "1");
      gate.style.opacity = "0";
      gate.style.transition = "opacity 0.3s";
      setTimeout(function () { gate.remove(); }, 300);
    } else {
      pwError.classList.remove("hidden");
      pwInput.value = "";
      pwInput.focus();
      pwInput.classList.add("border-red-400");
      setTimeout(function () { pwInput.classList.remove("border-red-400"); }, 800);
    }
  }

  submitBtn.addEventListener("click", attempt);
  pwInput.addEventListener("keydown", function (e) {
    if (e.key === "Enter") attempt();
    pwError.classList.add("hidden");
  });
}

/* ============================================================
   Brand logos: grayscale → color on hover
   ============================================================ */

function initBrandLogoHover() {
  document.querySelectorAll(".brand-logo").forEach(function (logo) {
    logo.addEventListener("mouseenter", function () {
      logo.style.filter = "none";
      logo.style.opacity = "1";
    });
    logo.addEventListener("mouseleave", function () {
      logo.style.filter = "grayscale(100%)";
      logo.style.opacity = "0.6";
    });
  });
}
