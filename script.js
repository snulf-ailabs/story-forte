(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Scroll Reveal Observer (.rv -> .rv-in) — zero layout thrashing
     ------------------------------------------------------------------------ */
  const pendingReveal = new Set(document.querySelectorAll(".rv"));

  if ("IntersectionObserver" in window) {
    let revealTicking = false;

    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("rv-in");
            pendingReveal.delete(entry.target);
            revealObs.unobserve(entry.target);
          }
        });
        if (pendingReveal.size === 0) {
          window.removeEventListener("scroll", onRevealScroll);
          window.removeEventListener("hashchange", onRevealScroll);
        }
      },
      { threshold: 0.05, rootMargin: "120px 0px 120px 0px" }
    );

    function revealAboveFold() {
      revealTicking = false;
      const cutoff = window.innerHeight + 120;
      pendingReveal.forEach((el) => {
        if (el.getBoundingClientRect().top <= cutoff) {
          el.classList.add("rv-in");
          pendingReveal.delete(el);
          revealObs.unobserve(el);
        }
      });
      if (pendingReveal.size === 0) {
        window.removeEventListener("scroll", onRevealScroll);
        window.removeEventListener("hashchange", onRevealScroll);
      }
    }

    function onRevealScroll() {
      if (!revealTicking) {
        revealTicking = true;
        window.requestAnimationFrame(revealAboveFold);
      }
    }

    pendingReveal.forEach((el) => revealObs.observe(el));
    revealAboveFold();
    if (pendingReveal.size > 0) {
      window.addEventListener("scroll", onRevealScroll, { passive: true });
      window.addEventListener("hashchange", onRevealScroll, { passive: true });
    }
  } else {
    pendingReveal.forEach((el) => el.classList.add("rv-in"));
    pendingReveal.clear();
  }

  /* ------------------------------------------------------------------------
     2. Scrolled Nav & Active Section Spy
     ------------------------------------------------------------------------ */
  const siteHeader = document.getElementById("site-header");
  const desktopNavLinks = Array.from(document.querySelectorAll("#desktop-nav a"));
  const spyTargets = desktopNavLinks
    .map((link) => {
      const href = link.getAttribute("href") || "";
      if (!href.startsWith("#")) return null;
      const id = href.slice(1);
      const targetId = id === "faq" ? "apply" : id;
      const el = targetId ? document.getElementById(targetId) : null;
      return el ? { link, el } : null;
    })
    .filter(Boolean)
    .sort((a, b) =>
      a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1
    );

  let scrollTicking = false;
  function updateScrollUI() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 24);
    }

    if (spyTargets.length) {
      const atBottom = docHeight > 0 && scrollY >= docHeight - 40;
      const anchorOffset = window.innerHeight * 0.36;
      let activeItem = null;

      if (atBottom) {
        activeItem = spyTargets[spyTargets.length - 1];
      } else {
        for (let i = 0; i < spyTargets.length; i++) {
          const rect = spyTargets[i].el.getBoundingClientRect();
          if (rect.top <= anchorOffset) {
            activeItem = spyTargets[i];
          }
        }
      }

      desktopNavLinks.forEach((link) => {
        const isActive = activeItem && activeItem.link === link;
        link.classList.toggle("is-active", Boolean(isActive));
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });

      if (typeof syncNavIndicator === "function") {
        syncNavIndicator(activeItem ? activeItem.link : null);
      }
    }
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollUI);
      }
    },
    { passive: true }
  );

  /* ------------------------------------------------------------------------
     3. Mobile Frosted Glass Navigation Drawer
     ------------------------------------------------------------------------ */
  const mobileMenuBtn = document.getElementById("mobile-menu-btn");
  const mobileDrawer = document.getElementById("mobile-nav-drawer");

  if (mobileMenuBtn && mobileDrawer) {
    function setDrawerOpen(open) {
      mobileMenuBtn.setAttribute("aria-expanded", String(open));
      mobileDrawer.hidden = !open;
    }

    mobileMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const isOpen = mobileMenuBtn.getAttribute("aria-expanded") === "true";
      setDrawerOpen(!isOpen);
    });

    mobileDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setDrawerOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (mobileDrawer.hidden) return;
      if (!mobileDrawer.contains(e.target) && !mobileMenuBtn.contains(e.target)) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileDrawer.hidden) {
        setDrawerOpen(false);
        mobileMenuBtn.focus();
      }
    });

    window.addEventListener(
      "resize",
      () => {
        if (window.innerWidth > 760 && !mobileDrawer.hidden) {
          setDrawerOpen(false);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     4. Subtle Desktop Pointer Spotlight on Illuminated Gold-Rim Cards
     ------------------------------------------------------------------------ */
  const finePointer =
    window.matchMedia &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (finePointer) {
    document.querySelectorAll(".forte-rim").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", x.toFixed(1) + "%");
        card.style.setProperty("--my", y.toFixed(1) + "%");
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Service Tier CTA -> Auto-Select Dropdown, Pulse & Smooth Scroll
     ------------------------------------------------------------------------ */
  const serviceSelect = document.getElementById("service-select");
  const leadFormWrap = document.getElementById("lead-form");
  const serviceButtons = document.querySelectorAll("[data-select-service]");

  serviceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-select-service");
      if (serviceSelect && value) {
        serviceSelect.value = value;
        serviceSelect.classList.remove("select-pulse");
        void serviceSelect.offsetWidth;
        serviceSelect.classList.add("select-pulse");
      }
      if (leadFormWrap) {
        leadFormWrap.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Client Registration Form Validation & Submission Feedback
     ------------------------------------------------------------------------ */
  const form = document.getElementById("registration-form");
  const thanks = document.getElementById("form-thanks");
  const resetBtn = document.getElementById("reset-form-btn");

  if (form && thanks) {
    const requiredFields = form.querySelectorAll("[required]");
    let hasAttemptedSubmit = false;

    function validateField(input) {
      const field = input.closest(".field");
      if (!field) return true;
      const val = input.value.trim();
      let valid = val.length > 0;
      if (valid && input.id === "whatsapp") {
        const digits = val.replace(/\D/g, "");
        valid = digits.length >= 8;
      }
      field.classList.toggle("has-error", !valid);
      return valid;
    }

    requiredFields.forEach((input) => {
      input.addEventListener("input", () => {
        input.dataset.dirty = "true";
        if (hasAttemptedSubmit || input.closest(".field")?.classList.contains("has-error")) {
          validateField(input);
        }
      });
      input.addEventListener("blur", () => {
        if (hasAttemptedSubmit || input.dataset.dirty === "true") {
          validateField(input);
        }
      });
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      hasAttemptedSubmit = true;
      let allValid = true;
      let firstInvalid = null;

      requiredFields.forEach((input) => {
        const ok = validateField(input);
        if (!ok) {
          allValid = false;
          if (!firstInvalid) firstInvalid = input;
        }
      });

      if (!allValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      form.style.display = "none";
      thanks.classList.add("is-visible");
      if (leadFormWrap) {
        leadFormWrap.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        hasAttemptedSubmit = false;
        form.reset();
        requiredFields.forEach((input) => delete input.dataset.dirty);
        form.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
        thanks.classList.remove("is-visible");
        form.style.display = "";
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Desktop Header WOW Features:
        - Gliding Gold Pill Nav Indicator
        - Cursor-Reactive Cinema Softbox Spotlight & Founders Depth Parallax
        - Magnetic Hero CTA & Founder Hover Halo Focus
        - Animated Metric Count-Up & Interactive 4-Metric Banner Spotlight
     ------------------------------------------------------------------------ */
  const heroCta = document.getElementById("hero-cta-btn");
  const prefersReducedMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 8a. Gliding Gold Pill Indicator on Desktop Navbar
  const desktopNav = document.getElementById("desktop-nav");
  const navIndicator = document.getElementById("nav-indicator");
  let activeNavLink = desktopNav ? desktopNav.querySelector("a.is-active") : null;
  let hoveredNavLink = null;

  function moveNavIndicator(link) {
    if (!navIndicator || !desktopNav) return;
    if (!link || desktopNav.offsetParent === null) {
      navIndicator.classList.remove("is-visible");
      return;
    }
    const left = link.offsetLeft;
    const width = link.offsetWidth;
    navIndicator.style.width = width + "px";
    navIndicator.style.transform = "translate3d(" + left + "px, -50%, 0)";
    navIndicator.classList.add("is-visible");
  }

  function syncNavIndicator(activeLink) {
    activeNavLink = activeLink;
    if (!hoveredNavLink) {
      moveNavIndicator(activeNavLink);
    }
  }

  if (desktopNav && navIndicator) {
    desktopNavLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => {
        hoveredNavLink = link;
        moveNavIndicator(link);
      });
      link.addEventListener("focus", () => {
        hoveredNavLink = link;
        moveNavIndicator(link);
      });
      link.addEventListener("click", () => {
        hoveredNavLink = null;
        moveNavIndicator(link);
        link.blur();
      });
    });

    desktopNav.addEventListener("mouseleave", () => {
      hoveredNavLink = null;
      moveNavIndicator(activeNavLink);
    });

    desktopNav.addEventListener("focusout", (e) => {
      if (!desktopNav.contains(e.relatedTarget)) {
        hoveredNavLink = null;
        moveNavIndicator(activeNavLink);
      }
    });

    window.addEventListener(
      "resize",
      () => moveNavIndicator(hoveredNavLink || activeNavLink),
      { passive: true }
    );

    window.addEventListener("load", () => {
      if (!hoveredNavLink && activeNavLink) {
        moveNavIndicator(activeNavLink);
      }
    });
  }

  // Trigger initial scrollspy + nav indicator sync now that syncNavIndicator is defined
  updateScrollUI();
  if (!spyTargets.length && activeNavLink) {
    moveNavIndicator(activeNavLink);
  }

  // 8b. Release hero entrance animation layers after completion so mix-blend-mode never isolates on mobile
  const heroSection = document.getElementById("top");
  const heroFounders = heroSection ? heroSection.querySelector(".hero-founders") : null;
  const heroStats = document.getElementById("hero-stats");

  if (heroSection) {
    heroSection.querySelectorAll(".hero-enter").forEach((el) => {
      el.addEventListener(
        "animationend",
        () => {
          el.classList.remove("hero-enter");
        },
        { once: true }
      );
    });
  }

  if (finePointer && heroSection) {
    let targetX = 0.66;
    let targetY = 0.42;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    function animateHeroLight() {
      currentX += (targetX - currentX) * 0.11;
      currentY += (targetY - currentY) * 0.11;

      heroSection.style.setProperty("--hx", (currentX * 100).toFixed(2) + "%");
      heroSection.style.setProperty("--hy", (currentY * 100).toFixed(2) + "%");

      if (heroFounders) {
        const dx = currentX - 0.5;
        const dy = currentY - 0.5;
        heroFounders.style.setProperty("--kx", (dx * 10).toFixed(2) + "px");
        heroFounders.style.setProperty("--ky", (dy * 7).toFixed(2) + "px");
        heroFounders.style.setProperty("--bx", (dx * 6).toFixed(2) + "px");
        heroFounders.style.setProperty("--by", (dy * 5).toFixed(2) + "px");
      }

      if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
        rafId = window.requestAnimationFrame(animateHeroLight);
      } else {
        rafId = null;
      }
    }

    function scheduleHeroLight() {
      if (!rafId) {
        rafId = window.requestAnimationFrame(animateHeroLight);
      }
    }

    heroSection.addEventListener("pointerenter", () => {
      heroSection.classList.add("is-lit");
    });

    heroSection.addEventListener("pointermove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      targetX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      targetY = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      heroSection.classList.add("is-lit");
      scheduleHeroLight();
    });

    heroSection.addEventListener("pointerleave", () => {
      heroSection.classList.remove("is-lit");
      targetX = 0.66;
      targetY = 0.42;
      scheduleHeroLight();
    });

    // Founder portrait hotspot & pill hover shifts the studio rim backlight smoothly toward that founder
    if (heroFounders) {
      const foundersPortrait = heroFounders.querySelector(".founders-portrait");
      heroFounders.querySelectorAll(".founder-tag, .founder-hotspot").forEach((el) => {
        el.addEventListener("mouseenter", () => {
          heroFounders.classList.add("is-focused");
          heroFounders.style.setProperty(
            "--halo-x",
            el.dataset.founder === "left" ? "34%" : "68%"
          );
          if (foundersPortrait) {
            foundersPortrait.classList.toggle("is-priska-hover", el.dataset.founder === "left");
            foundersPortrait.classList.toggle("is-eric-hover", el.dataset.founder === "right");
          }
        });
        el.addEventListener("mouseleave", () => {
          heroFounders.classList.remove("is-focused");
          heroFounders.style.setProperty("--halo-x", "52%");
          if (foundersPortrait) {
            foundersPortrait.classList.remove("is-priska-hover", "is-eric-hover");
          }
        });
      });
    }

    // Subtle Magnetic Pull on Primary Hero CTA
    if (heroCta) {
      heroCta.addEventListener("pointermove", (e) => {
        const rect = heroCta.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
        heroCta.style.transform =
          "translate3d(" + (nx * 5).toFixed(2) + "px, " + (ny * 3.5 - 1).toFixed(2) + "px, 0)";
      });
      heroCta.addEventListener("pointerleave", () => {
        heroCta.style.transform = "";
      });
    }

    // Interactive Cursor Spotlight on 4-Metric Gold-Halo Banner
    if (heroStats) {
      heroStats.addEventListener("pointermove", (e) => {
        const rect = heroStats.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const sx = ((e.clientX - rect.left) / rect.width) * 100;
        const sy = ((e.clientY - rect.top) / rect.height) * 100;
        heroStats.style.setProperty("--sx", sx.toFixed(1) + "%");
        heroStats.style.setProperty("--sy", sy.toFixed(1) + "%");
      });
    }
  }

  // 8c. Smooth Cubic-Out Count-Up for Hero Metrics on Initial Load
  if (heroStats && !prefersReducedMotion) {
    const counters = Array.from(heroStats.querySelectorAll("strong[data-count]"));
    if (counters.length) {
      const duration = 1150;
      const startDelay = 340;

      window.setTimeout(() => {
        const startTime = performance.now();

        function stepCounters(now) {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);

          counters.forEach((el) => {
            const target = parseInt(el.dataset.count, 10);
            const suffix = el.dataset.suffix || "";
            const val = progress >= 1 ? target : Math.max(1, Math.round(target * eased));
            el.textContent = val + suffix;
          });

          if (progress < 1) {
            window.requestAnimationFrame(stepCounters);
          }
        }

        window.requestAnimationFrame(stepCounters);
      }, startDelay);
    }
  }

  /* ------------------------------------------------------------------------
     9. FORTE 100K Method: Interactive F·O·R·T·E Rail, Spotlight & Cinema Wave
     ------------------------------------------------------------------------ */
  const forteSection = document.getElementById("how");
  const forteGrid = document.getElementById("forte-grid");
  const forteRailFill = document.getElementById("forte-rail-fill");

  if (forteSection && forteGrid) {
    const pillars = Array.from(forteGrid.querySelectorAll(".forte-pillar"));
    const steps = Array.from(forteSection.querySelectorAll(".forte-step"));
    const glowStops = ["14%", "32%", "50%", "68%", "86%"];
    let activeIdx = 0;
    let isInteracting = false;
    let isSectionVisible = false;
    let cycleTimer = null;

    function setActiveForte(idx) {
      activeIdx = ((idx % pillars.length) + pillars.length) % pillars.length;

      pillars.forEach((card, i) => {
        card.classList.toggle("is-active", i === activeIdx);
      });

      steps.forEach((btn, i) => {
        const active = i === activeIdx;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      if (forteRailFill && pillars.length > 1) {
        const ratio = activeIdx / (pillars.length - 1);
        forteRailFill.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      }

      forteSection.style.setProperty("--glow-x", glowStops[activeIdx] || "50%");
    }

    function stopAutoWave() {
      if (cycleTimer) {
        window.clearInterval(cycleTimer);
        cycleTimer = null;
      }
    }

    function startAutoWave() {
      if (prefersReducedMotion || isInteracting || !isSectionVisible || cycleTimer) return;
      cycleTimer = window.setInterval(() => {
        if (!isInteracting && isSectionVisible) {
          setActiveForte(activeIdx + 1);
        }
      }, 2800);
    }

    pillars.forEach((card, i) => {
      card.addEventListener("mouseenter", () => {
        isInteracting = true;
        stopAutoWave();
        forteGrid.classList.add("has-hover");
        setActiveForte(i);
      });
      card.addEventListener("focus", () => {
        isInteracting = true;
        stopAutoWave();
        setActiveForte(i);
      });
      card.addEventListener("click", () => {
        setActiveForte(i);
      });
    });

    forteGrid.addEventListener("mouseleave", () => {
      isInteracting = false;
      forteGrid.classList.remove("has-hover");
      startAutoWave();
    });

    steps.forEach((btn, i) => {
      btn.addEventListener("mouseenter", () => {
        isInteracting = true;
        stopAutoWave();
        setActiveForte(i);
      });
      btn.addEventListener("click", () => {
        setActiveForte(i);
      });
    });

    const forteRail = forteSection.querySelector(".forte-rail");
    if (forteRail) {
      forteRail.addEventListener("mouseleave", () => {
        isInteracting = false;
        startAutoWave();
      });
    }

    setActiveForte(0);

    if ("IntersectionObserver" in window && !prefersReducedMotion) {
      const forteObs = new IntersectionObserver(
        (entries) => {
          isSectionVisible = entries[0].isIntersecting;
          if (isSectionVisible) {
            startAutoWave();
          } else {
            stopAutoWave();
          }
        },
        { threshold: 0.25 }
      );
      forteObs.observe(forteSection);
    }
  }
})();
