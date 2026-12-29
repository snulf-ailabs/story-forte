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
     2. Interactive Vertical Founder Reels (Play / Pause / Captions / Progress)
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

  const reelCards = document.querySelectorAll(".reel");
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
    const progressBar = card.querySelector(".reel-progress-bar");
    const playBtn = card.querySelector("[data-action='toggle-play']");
    if (playIcon) playIcon.style.display = "";
    if (pauseIcon) pauseIcon.style.display = "none";
    if (progressBar) progressBar.style.width = "0%";
    if (playBtn) playBtn.setAttribute("aria-label", "Play story preview");
  }

  function startReel(card) {
    reelCards.forEach((other) => {
      if (other !== card) stopReel(other);
    });

    const idx = Number(card.dataset.reel || 0);
    const lines = reelScripts[idx] || reelScripts[0];
    const subtitleEl = card.querySelector(".reel-subtitle");
    const progressBar = card.querySelector(".reel-progress-bar");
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
      if (progressBar) progressBar.style.width = pct + "%";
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

  /* ------------------------------------------------------------------------
     3. Service Tier CTA -> Auto-Select Dropdown & Smooth Scroll to Form
     ------------------------------------------------------------------------ */
  const serviceSelect = document.getElementById("service-select");
  const leadFormWrap = document.getElementById("lead-form");
  const serviceButtons = document.querySelectorAll("[data-select-service]");

  serviceButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.getAttribute("data-select-service");
      if (serviceSelect && value) {
        serviceSelect.value = value;
      }
      if (leadFormWrap) {
        leadFormWrap.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     4. Client Registration Form Validation & Submission Feedback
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
     5. Mobile Sticky Bottom CTA: Show After Hero, Hide Near Registration Form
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
