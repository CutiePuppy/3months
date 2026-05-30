const doc = document;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function initApp() {
  initLoader();
  initScrollProgress();
  initReveal();
  initAmbient();
  initCursorGlow();
  initAudioToggle();
  initFloatingHearts();
  initTimelineProgress();
  initCardTilt();
  initParallax();
  initSpotlight();
}

export function refreshReveal() {
  initReveal();
}

export function initCardTiltAfterDynamicContent() {
  initCardTilt();
}

function initLoader() {
  const loader = doc.querySelector("[data-loader]");
  if (!loader) return;

  window.addEventListener("load", () => {
    setTimeout(() => {
      loader.classList.add("hidden");
      setTimeout(() => {
        loader.style.display = "none";
      }, 600);
    }, 1000);
  });
}

function initScrollProgress() {
  const bar = doc.getElementById("progressBar");
  if (!bar) return;

  const update = () => {
    const height = doc.documentElement.scrollHeight - doc.documentElement.clientHeight;
    const scrolled = height > 0 ? (window.scrollY / height) * 100 : 0;
    bar.style.width = `${scrolled}%`;
  };

  update();
  window.addEventListener("scroll", update, { passive: true });
}

function initReveal() {
  const targets = doc.querySelectorAll("[data-animate]:not([data-reveal-bound])");
  if (!targets.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) entry.target.classList.add("in-view");
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
  );

  targets.forEach((el) => {
    el.dataset.revealBound = "true";
    observer.observe(el);
  });
}

function initAmbient() {
  const host = doc.querySelector("[data-ambient]");
  if (!host || reduceMotion) return;

  const count = window.innerWidth < 700 ? 12 : 22;
  for (let i = 0; i < count; i++) {
    const p = doc.createElement("span");
    p.className = "particle";
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 100}%;
      --tx: ${(Math.random() - 0.5) * 120}px;
      --ty: ${(Math.random() - 0.5) * 120}px;
      --max-opacity: ${Math.random() * 0.35 + 0.2};
      animation-duration: ${Math.random() * 12 + 14}s;
      animation-delay: ${Math.random() * 5}s;
      background: ${Math.random() > 0.5 ? "rgba(255,109,168,.55)" : "rgba(159,123,255,.45)"};
    `;
    host.append(p);
  }
}

function initCursorGlow() {
  if ("ontouchstart" in window) return;
  const node = doc.querySelector("[data-cursor]");
  if (!node) return;

  let x = -200;
  let y = -200;
  let tx = x;
  let ty = y;
  node.style.opacity = "1";

  doc.addEventListener("pointermove", (e) => {
    tx = e.clientX - 14;
    ty = e.clientY - 14;
  });

  const draw = () => {
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    node.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

function initAudioToggle() {
  const btn = doc.querySelector("[data-audio-toggle]");
  const audio = doc.querySelector("[data-audio]");
  if (!btn || !audio) return;

  const srcEl = audio.querySelector("source");
  const mediaPath = srcEl?.getAttribute("src");
  if (!mediaPath) {
    btn.style.display = "none";
    return;
  }

  fetch(mediaPath, { method: "HEAD" })
    .then((res) => {
      if (!res.ok) {
        btn.style.display = "none";
        audio.remove();
      }
    })
    .catch(() => {
      btn.style.display = "none";
      audio.remove();
    });

  const iconPlay = btn.querySelector(".icon-play");
  const iconPause = btn.querySelector(".icon-pause");

  const updateBtn = (playing) => {
    btn.setAttribute("aria-pressed", playing ? "true" : "false");
    if (iconPlay && iconPause) {
      iconPlay.style.display = playing ? "none" : "block";
      iconPause.style.display = playing ? "block" : "none";
    }
  };

  updateBtn(!audio.paused);

  btn.addEventListener("click", async () => {
    try {
      if (audio.paused) {
        audio.volume = 0.4;
        await audio.play();
        updateBtn(true);
      } else {
        audio.pause();
        updateBtn(false);
      }
    } catch {
      updateBtn(!audio.paused);
    }
  });
}

function initFloatingHearts() {
  if (reduceMotion) return;
  const container = doc.querySelector(".finale-hearts") || doc.body;

  setInterval(() => {
    const heart = doc.createElement("div");
    heart.className = "floating-heart";
    heart.textContent = "♥";
    heart.style.left = `${Math.random() * 100}vw`;
    heart.style.fontSize = `${Math.random() * 14 + 10}px`;
    heart.style.color = Math.random() > 0.5 ? "#ff6da8" : "#c9a0ff";
    container.appendChild(heart);
    setTimeout(() => heart.remove(), 4500);
  }, 2200);
}

function initParallax() {
  if (reduceMotion) return;
  let ticking = false;

  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const scrolled = window.scrollY;
        doc.querySelectorAll("[data-parallax]").forEach((el) => {
          const speed = Number(el.dataset.parallax) || 0.15;
          el.style.transform = `translate3d(0, ${scrolled * speed}px, 0)`;
        });
        ticking = false;
      });
    },
    { passive: true }
  );
}

function initTimelineProgress() {
  const timeline = doc.querySelector(".timeline");
  if (!timeline) return;

  const updateTimeline = () => {
    const rect = timeline.getBoundingClientRect();
    const height = rect.height;
    const visible = Math.max(0, Math.min(window.innerHeight - rect.top, height));
    const percent = height > 0 ? Math.max(0, Math.min(100, (visible / height) * 100)) : 0;
    timeline.style.setProperty("--timeline-fill", String(percent));
  };

  updateTimeline();
  window.addEventListener("scroll", updateTimeline, { passive: true });
  window.addEventListener("resize", updateTimeline);
}

function initCardTilt() {
  const cards = doc.querySelectorAll(".timeline-card, .polaroid");
  if (!cards.length) return;

  cards.forEach((card) => {
    card.addEventListener(
      "touchmove",
      (event) => {
        const touch = event.touches[0];
        const rect = card.getBoundingClientRect();
        const x = (touch.clientX - rect.left) / rect.width - 0.5;
        const y = (touch.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateX(${y * -8}deg) rotateY(${x * 8}deg)`;
      },
      { passive: true }
    );
    card.addEventListener("touchend", () => {
      card.style.transform = "";
    });
  });
}

function initSpotlight() {
  const why = doc.querySelector(".why-section");
  if (!why || reduceMotion) return;

  why.addEventListener(
    "pointermove",
    (e) => {
      const rect = why.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      why.style.setProperty("--spot-x", `${x}%`);
      why.style.setProperty("--spot-y", `${y}%`);
    },
    { passive: true }
  );
}
