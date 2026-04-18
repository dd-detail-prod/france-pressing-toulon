(() => {
  const SCHEDULE = {
    0: null,
    1: null,
    2: [[8 * 60 + 30, 15 * 60]],
    3: [[8 * 60 + 30, 15 * 60]],
    4: [[8 * 60 + 30, 15 * 60]],
    5: [[8 * 60 + 30, 15 * 60]],
    6: [[8 * 60 + 30, 12 * 60 + 30]],
  };

  const DAY_NAMES = {
    0: "dimanche", 1: "lundi", 2: "mardi", 3: "mercredi",
    4: "jeudi", 5: "vendredi", 6: "samedi",
  };

  const pad = (n) => String(n).padStart(2, "0");
  const toHM = (mins) => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m === 0 ? `${h}h` : `${h}h${pad(m)}`;
  };

  function currentStatus(now = new Date()) {
    const day = now.getDay();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const today = SCHEDULE[day];

    if (today) {
      for (const [open, close] of today) {
        if (minutes >= open && minutes < close) {
          return { open: true, label: `Ouvert · ferme à ${toHM(close)}` };
        }
        if (minutes < open) {
          return { open: false, label: `Ouvre à ${toHM(open)}` };
        }
      }
    }

    for (let i = 1; i <= 7; i++) {
      const nextDay = (day + i) % 7;
      const slots = SCHEDULE[nextDay];
      if (slots && slots.length) {
        const [openMin] = slots[0];
        const label = i === 1
          ? `Fermé · ouvre demain à ${toHM(openMin)}`
          : `Fermé · ouvre ${DAY_NAMES[nextDay]} à ${toHM(openMin)}`;
        return { open: false, label };
      }
    }
    return { open: false, label: "Fermé" };
  }

  function renderStatus() {
    const el = document.getElementById("status");
    const label = document.getElementById("status-label");
    if (!el || !label) return;
    const { open, label: text } = currentStatus();
    el.classList.toggle("is-open", open);
    el.classList.toggle("is-closed", !open);
    label.textContent = text;
  }

  function markToday() {
    const list = document.getElementById("hours-list");
    if (!list) return;
    const today = new Date().getDay();
    list.querySelectorAll("li").forEach((li) => {
      li.classList.toggle("is-today", Number(li.dataset.day) === today);
    });
  }

  function stickyNav() {
    const nav = document.getElementById("nav");
    if (!nav) return;
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  const prefersReduced =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function reveal() {
    const targets = document.querySelectorAll(".card, .quote, .hours__card, .section__head, .gallery__item");
    if (!("IntersectionObserver" in window) || prefersReduced) {
      targets.forEach((el) => el.classList.add("is-in"));
      return;
    }
    targets.forEach((el, i) => {
      el.classList.add("reveal");
      el.style.transitionDelay = `${Math.min(i * 40, 240)}ms`;
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    targets.forEach((el) => io.observe(el));
  }

  function heroParallax() {
    if (prefersReduced) return;
    const frame = document.querySelector(".hero__frame");
    if (!frame) return;

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = Math.min(window.scrollY, 600);
        frame.style.transform = `rotate(${-1.5 + y * 0.004}deg) translateY(${y * -0.06}px)`;
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  function buttonRipple() {
    document.querySelectorAll(".btn").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        btn.style.setProperty("--x", `${e.clientX - rect.left}px`);
        btn.style.setProperty("--y", `${e.clientY - rect.top}px`);
      });
    });
  }

  function year() {
    const el = document.getElementById("year");
    if (el) el.textContent = new Date().getFullYear();
  }

  function init() {
    renderStatus();
    markToday();
    stickyNav();
    reveal();
    heroParallax();
    buttonRipple();
    year();
    setInterval(renderStatus, 60 * 1000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
