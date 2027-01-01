(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     1. Scroll Reveal Observer (.rv -> .rv-in)
     ------------------------------------------------------------------------ */
  const revealEls = Array.from(document.querySelectorAll(".rv"));

  function revealAboveFold() {
    const cutoff = window.innerHeight + 120;
    revealEls.forEach((el) => {
      if (!el.classList.contains("rv-in")) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= cutoff) {
          el.classList.add("rv-in");
        }
      }
    });
  }

  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("rv-in");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "120px 0px 120px 0px" }
    );
    revealEls.forEach((el) => revealObs.observe(el));
    revealAboveFold();
    window.addEventListener("scroll", revealAboveFold, { passive: true });
  } else {
    revealEls.forEach((el) => el.classList.add("rv-in"));
  }

  /* ------------------------------------------------------------------------
     2. Hairline Reading Progress Bar, Scrolled Nav & Active Section Spy
     ------------------------------------------------------------------------ */
  const progressBar = document.getElementById("scroll-progress-bar");
  const siteHeader = document.getElementById("site-header");
  const desktopNavLinks = Array.from(document.querySelectorAll("#desktop-nav a"));
  const spyTargets = desktopNavLinks
    .map((link) => {
      const id = (link.getAttribute("href") || "").replace(/^#/, "");
      const el = id ? document.getElementById(id) : null;
      return el ? { link, el } : null;
    })
    .filter(Boolean);

  let scrollTicking = false;
  function updateScrollUI() {
    scrollTicking = false;
    const scrollY = window.scrollY || window.pageYOffset;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    if (siteHeader) {
      siteHeader.classList.toggle("is-scrolled", scrollY > 24);
    }

    if (spyTargets.length) {
      const anchorOffset = window.innerHeight * 0.34;
      let activeItem = null;
      for (let i = 0; i < spyTargets.length; i++) {
        const rect = spyTargets[i].el.getBoundingClientRect();
        if (rect.top <= anchorOffset) {
          activeItem = spyTargets[i];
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
  updateScrollUI();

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
     5. Interactive Vertical Founder Reels (Play / Pause / Captions / Progress)
     ------------------------------------------------------------------------ */
  const reelScripts = [
    [
      "“For six years I thought great operations would speak for themselves.”",
      "“Then I watched louder competitors win the partnerships we deserved.”",
      "“Story Forte turned our real lessons into 60-second films — in 4 hours a month.”"
    ],
    [
      "“We spent millions on ads before anyone knew who actually built the brand.”",
      "“Once we started telling our real story, buyers arrived already trusting us.”",
      "“I never became an influencer — I just became impossible to overlook.”"
    ]
  ];

  const reelCards = Array.from(document.querySelectorAll(".reel"));
  const reelTimers = new Map();

  function stopReel(card) {
    card.classList.remove("is-playing");
    const timer = reelTimers.get(card);
    if (timer) {
      clearInterval(timer);
      reelTimers.delete(card);
    }
    const playIcon = card.querySelector(".icon-play");
    const pauseIcon = card.querySelector(".icon-pause");
    const progressBarEl = card.querySelector(".reel-progress-bar");
    const playBtn = card.querySelector("[data-action='toggle-play']");
    if (playIcon) playIcon.style.display = "";
    if (pauseIcon) pauseIcon.style.display = "none";
    if (progressBarEl) progressBarEl.style.width = "0%";
    if (playBtn) playBtn.setAttribute("aria-label", "Play story preview");
  }

  function startReel(card) {
    reelCards.forEach((other) => {
      if (other !== card) stopReel(other);
    });

    const idx = Number(card.dataset.reel || 0);
    const lines = reelScripts[idx] || reelScripts[0];
    const subtitleEl = card.querySelector(".reel-subtitle");
    const progressBarEl = card.querySelector(".reel-progress-bar");
    const playIcon = card.querySelector(".icon-play");
    const pauseIcon = card.querySelector(".icon-pause");
    const playBtn = card.querySelector("[data-action='toggle-play']");

    card.classList.add("is-playing");
    if (playIcon) playIcon.style.display = "none";
    if (pauseIcon) pauseIcon.style.display = "";
    if (playBtn) playBtn.setAttribute("aria-label", "Pause story preview");

    let elapsed = 0;
    const totalMs = 9600;
    const tickMs = 120;

    function updateFrame() {
      const pct = Math.min(100, (elapsed / totalMs) * 100);
      if (progressBarEl) progressBarEl.style.width = pct + "%";
      const lineIdx = Math.min(lines.length - 1, Math.floor((elapsed / totalMs) * lines.length));
      if (subtitleEl) subtitleEl.textContent = lines[lineIdx];
    }

    updateFrame();
    const timer = setInterval(() => {
      elapsed += tickMs;
      if (elapsed >= totalMs) {
        elapsed = 0;
      }
      updateFrame();
    }, tickMs);
    reelTimers.set(card, timer);
  }

  reelCards.forEach((card) => {
    const screen = card.querySelector(".screen");
    const playBtn = card.querySelector("[data-action='toggle-play']");
    const soundBtn = card.querySelector("[data-action='toggle-sound']");

    function togglePlay(e) {
      if (e) e.stopPropagation();
      if (card.classList.contains("is-playing")) {
        stopReel(card);
      } else {
        startReel(card);
      }
    }

    if (playBtn) playBtn.addEventListener("click", togglePlay);
    if (screen) {
      screen.addEventListener("click", (e) => {
        if (e.target.closest("button")) return;
        togglePlay(e);
      });
    }

    if (soundBtn) {
      soundBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const pressed = soundBtn.getAttribute("aria-pressed") === "true";
        soundBtn.setAttribute("aria-pressed", String(!pressed));
        const mutedIcon = soundBtn.querySelector(".icon-muted");
        const unmutedIcon = soundBtn.querySelector(".icon-unmuted");
        if (mutedIcon) mutedIcon.style.display = pressed ? "" : "none";
        if (unmutedIcon) unmutedIcon.style.display = pressed ? "none" : "";
        if (!card.classList.contains("is-playing")) {
          startReel(card);
        }
      });
    }
  });

  /* Mobile Carousel Pagination Sync for Hero Reels */
  const heroReels = document.getElementById("hero-reels");
  const reelDots = Array.from(document.querySelectorAll("[data-reel-dot]"));

  if (heroReels && reelDots.length && reelCards.length) {
    function setActiveDot(idx) {
      reelDots.forEach((dot, i) => {
        const active = i === idx;
        dot.classList.toggle("is-active", active);
        dot.setAttribute("aria-pressed", String(active));
      });
    }

    reelDots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const idx = Number(dot.getAttribute("data-reel-dot") || 0);
        const target = reelCards[idx];
        if (target) {
          const targetLeft = target.offsetLeft - (heroReels.clientWidth - target.offsetWidth) / 2;
          heroReels.scrollTo({ left: Math.max(0, targetLeft), behavior: "smooth" });
          setActiveDot(idx);
        }
      });
    });

    let carouselTimer = null;
    heroReels.addEventListener(
      "scroll",
      () => {
        if (carouselTimer) clearTimeout(carouselTimer);
        carouselTimer = setTimeout(() => {
          const trackCenter = heroReels.scrollLeft + heroReels.clientWidth / 2;
          let closestIdx = 0;
          let minDist = Infinity;
          reelCards.forEach((card, i) => {
            const cardCenter = card.offsetLeft + card.offsetWidth / 2;
            const dist = Math.abs(trackCenter - cardCenter);
            if (dist < minDist) {
              minDist = dist;
              closestIdx = i;
            }
          });
          setActiveDot(closestIdx);
        }, 60);
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     6. Service Tier CTA -> Auto-Select Dropdown, Pulse & Smooth Scroll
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
     7. Client Registration Form Validation & Submission Feedback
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
     8. Mobile Sticky Bottom CTA: Show After Hero, Hide Near Registration Form
     ------------------------------------------------------------------------ */
  const mobileSticky = document.getElementById("mobile-sticky");
  const heroCta = document.getElementById("hero-cta-btn");
  if (mobileSticky && leadFormWrap) {
    let formVisible = false;
    let passedHero = false;

    function syncSticky() {
      mobileSticky.classList.toggle("off", !passedHero || formVisible);
    }

    if ("IntersectionObserver" in window) {
      const formObs = new IntersectionObserver(
        (entries) => {
          formVisible = entries[0].isIntersecting;
          syncSticky();
        },
        { threshold: 0.1 }
      );
      formObs.observe(leadFormWrap);

      if (heroCta) {
        const heroObs = new IntersectionObserver(
          (entries) => {
            passedHero = !entries[0].isIntersecting && entries[0].boundingClientRect.top < 0;
            syncSticky();
          },
          { threshold: 0 }
        );
        heroObs.observe(heroCta);
      }
    }
  }
})();
