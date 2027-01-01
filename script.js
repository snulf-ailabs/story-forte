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
      const targetId = id === "faq" ? "apply" : id;
      const el = targetId ? document.getElementById(targetId) : null;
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
     7. Mobile Sticky Bottom CTA: Show After Hero, Hide Near Registration Form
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
