import { APP } from "./config.js";
import { initSecretReveal } from "./secret.js";

export function initAllSections() {
  initTimeline();
  initWhyYou();
  initGallery();
  initLetter();
  initHealing();
  initInteractive();
  initFinale();
}

function initTimeline() {
  const list = document.querySelector("[data-timeline]");
  if (!list) return;

  list.innerHTML = APP.timelineEvents
    .map(
      (event, i) => `
      <article class="timeline-card" data-animate data-timeline-item data-index="${i}">
        <p class="chip timeline-date">${event.date}</p>
        <h3>${event.title}</h3>
        <p class="sub">${event.description}</p>
        <p class="caption-hand timeline-note">"${event.note}"</p>
      </article>`
    )
    .join("");

  const cards = list.querySelectorAll("[data-timeline-item]");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-active", entry.isIntersecting);
      });
    },
    { rootMargin: "-20% 0px -35% 0px", threshold: 0.4 }
  );
  cards.forEach((card) => observer.observe(card));
}

function initWhyYou() {
  const wrap = document.querySelector("[data-why-you]");
  if (!wrap) return;

  const { opening, paragraphs, closing } = APP.whyYou;

  wrap.innerHTML = `
    <div class="why-spotlight" aria-hidden="true"></div>
    <p class="why-opening" data-animate>${opening}</p>
    <div class="why-body">
      ${paragraphs
        .map(
          (p, i) => `
        <p class="why-paragraph ${p.highlight ? "why-glow" : ""}" data-animate data-delay="${i * 80}">
          ${p.text}
        </p>`
        )
        .join("")}
    </div>
    <blockquote class="quote-block why-closing" data-animate>
      <strong>and if someone asked me why you? I'd still say —</strong>
      ${closing}
    </blockquote>
  `;

  wrap.querySelectorAll("[data-delay]").forEach((el) => {
    const delay = el.dataset.delay;
    if (delay) el.style.transitionDelay = `${delay}ms`;
  });
}

function initGallery() {
  const gallery = document.querySelector("[data-gallery]");
  const track = document.querySelector("[data-gallery-track]");
  const modal = document.querySelector("[data-modal]");
  const counter = document.querySelector("[data-memory-counter]");
  const noteHost = document.querySelector("[data-gallery-note]");
  if (!gallery || !modal) return;

  const items = APP.gallery;
  const cardHtml = (item, i) => `
    <figure class="polaroid memory" data-animate data-memory-index="${i}" style="--float-delay:${i * 0.4}s">
      <button type="button" data-open-memory="${i}" aria-label="View ${item.title}">
        <div class="polaroid-inner">
          <div class="ph ${item.type === "chat" ? "ph-chat" : "ph-photo"}">
            <span class="ph-label">${item.type === "chat" ? "Chat Screenshot" : "Photo Placeholder"}</span>
          </div>
          <figcaption>${item.title}</figcaption>
          <time datetime="${item.date}">${item.date}</time>
        </div>
      </button>
    </figure>`;

  if (track) {
    track.innerHTML = items.map(cardHtml).join("");
    initGallerySwipe(track, items.length);
  } else {
    gallery.innerHTML = items.map(cardHtml).join("");
  }

  if (noteHost) {
    noteHost.innerHTML = APP.galleryNote.map((line) => `<p data-animate>${line}</p>`).join("");
  }

  if (counter) {
    animateCounter(counter, items.length, "memories captured");
  }

  const modalCaption = modal.querySelector("[data-modal-caption]");
  const modalImage = modal.querySelector(".modal-image");
  const host = track || gallery;

  host.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-open-memory]");
    if (!btn) return;
    const idx = Number(btn.dataset.openMemory);
    const item = items[idx];
    modalCaption.textContent = `${item.title} · ${item.date}`;
    if (modalImage) {
      modalImage.className = `modal-image ${item.type === "chat" ? "ph-chat" : "ph-photo"}`;
    }
    modal.classList.add("show");
  });

  const closeBtn = modal.querySelector(".modal-close-btn");
  closeBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    modal.classList.remove("show");
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.classList.remove("show");
  });

  initSwipeClose(modal);
}

function initGallerySwipe(track, total) {
  const dots = document.querySelector("[data-gallery-dots]");
  if (!dots) return;

  dots.innerHTML = Array.from({ length: total })
    .map((_, i) => `<button type="button" aria-label="Memory ${i + 1}" data-dot="${i}"></button>`)
    .join("");

  let index = 0;
  const update = () => {
    track.style.transform = `translate3d(-${index * 100}%, 0, 0)`;
    dots.querySelectorAll("[data-dot]").forEach((dot, i) => {
      dot.classList.toggle("active", i === index);
    });
  };

  dots.addEventListener("click", (e) => {
    const dot = e.target.closest("[data-dot]");
    if (!dot) return;
    index = Number(dot.dataset.dot);
    update();
  });

  let startX = 0;
  track.addEventListener(
    "touchstart",
    (e) => {
      startX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  track.addEventListener(
    "touchend",
    (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) < 40) return;
      if (diff < 0 && index < total - 1) index += 1;
      if (diff > 0 && index > 0) index -= 1;
      update();
    },
    { passive: true }
  );

  update();
}

function initSwipeClose(modal) {
  let startX = 0;
  modal.addEventListener(
    "touchstart",
    (e) => {
      startX = e.changedTouches[0].clientX;
    },
    { passive: true }
  );
  modal.addEventListener(
    "touchend",
    (e) => {
      if (Math.abs(e.changedTouches[0].clientX - startX) > 48) {
        modal.classList.remove("show");
      }
    },
    { passive: true }
  );
}

function animateCounter(el, target, label) {
  let current = 0;
  const step = () => {
    current += 1;
    el.textContent = `${current} ${label}`;
    if (current < target) requestAnimationFrame(step);
  };
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        step();
        observer.disconnect();
      }
    },
    { threshold: 0.5 }
  );
  observer.observe(el);
}

function initLetter() {
  const typewriterTarget = document.querySelector("[data-typewriter]");
  const letterBody = document.getElementById("letterBody");
  if (!letterBody) return;

  letterBody.innerHTML = APP.letterContent.paragraphs.map((p) => `<p data-animate>${p}</p>`).join("");

  const sig = document.querySelector(".letter .signature");
  if (sig) sig.textContent = APP.letterContent.signature;

  if (!typewriterTarget) return;
  const text = APP.letterContent.opening;
  let charIndex = 0;
  const type = () => {
    typewriterTarget.textContent = text.slice(0, charIndex);
    charIndex += 1;
    if (charIndex <= text.length) setTimeout(type, 42);
  };
  type();
}

function initHealing() {
  const host = document.querySelector("[data-healing]");
  if (!host) return;

  const c = APP.healingContent;
  host.innerHTML = `
    <div class="healing-visual" aria-hidden="true">
      <canvas data-healing-canvas></canvas>
      <div class="healing-lines">
        <span class="healing-line line-a"></span>
        <span class="healing-line line-b"></span>
        <span class="healing-line line-c"></span>
      </div>
      <div class="healing-glow"></div>
    </div>
    <div class="healing-copy">
      <p class="healing-intro" data-animate>${c.intro}</p>
      <ul class="healing-lessons">
        ${c.lessons.map((l) => `<li data-animate>${l}</li>`).join("")}
      </ul>
      <div class="healing-middle">
        ${c.middle.map((m) => `<p data-animate>${m}</p>`).join("")}
      </div>
      <div class="healing-truth glass-panel" data-animate>
        <p class="caption-hand">The truth is</p>
        ${c.truth.map((t) => `<p>${t}</p>`).join("")}
      </div>
      <p class="healing-closing" data-animate>${c.closing}</p>
      <div class="healing-extended">
        ${c.extended.map((p) => `<p data-animate>${p}</p>`).join("")}
      </div>
    </div>
  `;

  initHealingCanvas(host.querySelector("[data-healing-canvas]"));
  initHealingScroll(host);
}

function initHealingCanvas(canvas) {
  if (!(canvas instanceof HTMLCanvasElement)) return;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const particles = [];
  const count = window.innerWidth < 700 ? 28 : 48;

  const resize = () => {
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;
  };

  resize();
  window.addEventListener("resize", resize, { passive: true });

  for (let i = 0; i < count; i++) {
    const ox = 0.15 + Math.random() * 0.7;
    const oy = 0.15 + Math.random() * 0.7;
    particles.push({
      ox,
      oy,
      bx: ox + (Math.random() - 0.5) * 0.35,
      by: oy + (Math.random() - 0.5) * 0.35
    });
  }

  let scrollProgress = 0;
  let time = 0;
  const section = canvas.closest(".healing-section");
  const onScroll = () => {
    if (!section) return;
    const rect = section.getBoundingClientRect();
    const vh = window.innerHeight;
    scrollProgress = Math.max(0, Math.min(1, 1 - rect.top / vh));
    section.style.setProperty("--heal-progress", String(scrollProgress));
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  const draw = () => {
    time += 0.008;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const join = Math.min(1, scrollProgress * 1.15 + time * 0.08);

    particles.forEach((p) => {
      p.x = p.bx + (p.ox - p.bx) * join;
      p.y = p.by + (p.oy - p.by) * join;

      const px = p.x * w;
      const py = p.y * h;
      const alpha = 0.3 + join * 0.55;
      const hue = 330 + join * 45;

      ctx.beginPath();
      ctx.fillStyle = `hsla(${hue}, 85%, 68%, ${alpha})`;
      ctx.arc(px, py, 2.5 * dpr, 0, Math.PI * 2);
      ctx.fill();
    });

    if (scrollProgress > 0.35) {
      ctx.strokeStyle = `rgba(255, 200, 120, ${scrollProgress * 0.35})`;
      ctx.lineWidth = 1.2 * dpr;
      for (let i = 0; i < particles.length - 1; i += 3) {
        const a = particles[i];
        const b = particles[i + 1];
        if (!b) continue;
        ctx.beginPath();
        ctx.moveTo(a.x * w, a.y * h);
        ctx.lineTo(b.x * w, b.y * h);
        ctx.stroke();
      }
    }

    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

function initHealingScroll(section) {
  const onScroll = () => {
    const rect = section.getBoundingClientRect();
    const progress = Math.max(0, Math.min(1, 1 - rect.top / window.innerHeight));
    section.style.setProperty("--heal-warmth", String(progress));
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

function initInteractive() {
  initLoveMeter();
  initDurationCounter();
  initQuiz();
  initSecretReveal();
  initRandomMessage();
  initFloatingHeartTap();
}

function initRandomMessage() {
  const msg = document.querySelector("[data-random-message]");
  const btn = document.querySelector("[data-new-message]");
  if (!msg) return;
  const pick = () => {
    msg.textContent = APP.loveMessages[Math.floor(Math.random() * APP.loveMessages.length)];
  };
  pick();
  btn?.addEventListener("click", pick);
}

function initFloatingHeartTap() {
  const zone = document.querySelector("[data-heart-zone]");
  if (!zone) return;
  zone.addEventListener("click", (e) => {
    const heart = document.createElement("span");
    heart.className = "tap-heart";
    heart.textContent = "♥";
    heart.style.left = `${e.clientX}px`;
    heart.style.top = `${e.clientY}px`;
    document.body.appendChild(heart);
    setTimeout(() => heart.remove(), 900);
  });
}

function initLoveMeter() {
  const meter = document.querySelector("[data-meter]");
  if (!meter) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) {
        requestAnimationFrame(() => {
          meter.style.width = "97%";
        });
        observer.disconnect();
      }
    },
    { threshold: 0.5 }
  );
  observer.observe(meter.parentElement);
}

function initDurationCounter() {
  const counter = document.querySelector("[data-counter]");
  const since = document.querySelector("[data-since]");
  const finaleDays = document.querySelector("[data-finale-days]");
  if (!counter) return;

  const firstTalk = new Date(APP.firstTalkDate).getTime();
  const update = () => {
    const diff = Date.now() - firstTalk;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);
    counter.textContent = `${days}d ${hours}h ${mins}m ${secs}s`;
    if (since) since.textContent = `${days} days since my kitty and I started talking`;
    if (finaleDays) finaleDays.textContent = String(days);
  };
  update();
  setInterval(update, 1000);
}

function initQuiz() {
  const quizHost = document.querySelector("[data-quiz]");
  if (!quizHost) return;

  quizHost.innerHTML = APP.quiz
    .map(
      (item, qi) => `
    <div class="quiz-question" data-animate>
      <p>${item.question}</p>
      <div class="quiz-options">
        ${item.options
          .map(
            (opt, oi) =>
              `<button class="quiz-option" type="button" data-qi="${qi}" data-oi="${oi}">${opt}</button>`
          )
          .join("")}
      </div>
    </div>`
    )
    .join("");

  quizHost.addEventListener("click", (e) => {
    const btn = e.target.closest(".quiz-option");
    if (!btn || btn.dataset.answered) return;
    const qi = Number(btn.dataset.qi);
    const oi = Number(btn.dataset.oi);
    const isCorrect = oi === APP.quiz[qi].answer;
    btn.classList.add(isCorrect ? "correct" : "incorrect");
    btn.dataset.answered = "1";
  });
}

function initFinale() {
  const canvas = document.querySelector("[data-confetti]");
  const titleEl = document.querySelector("[data-finale-title]");
  const msgEl = document.querySelector("[data-finale-message]");
  const badgeEl = document.querySelector("[data-finale-badge]");

  if (titleEl) titleEl.textContent = APP.finaleMessage.title;
  if (msgEl) msgEl.textContent = APP.finaleMessage.message;
  if (badgeEl) badgeEl.textContent = APP.finaleMessage.badge;
  const subEl = document.querySelector("[data-finale-subtitle]");
  if (subEl) subEl.textContent = APP.finaleMessage.subtitle;

  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const pieces = [];
  const fireworks = [];

  const resize = () => {
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
  };

  resize();
  window.addEventListener("resize", resize, { passive: true });

  const count = window.innerWidth < 700 ? 70 : 120;
  for (let i = 0; i < count; i++) {
    pieces.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * -1,
      vx: (Math.random() - 0.5) * 1.5,
      vy: Math.random() * 2.5 + 1.5,
      size: Math.random() * 6 + 2,
      hue: Math.random() > 0.5 ? 330 : 275,
      rotation: Math.random() * 360,
      rotationSpeed: (Math.random() - 0.5) * 3,
      opacity: Math.random() * 0.5 + 0.5
    });
  }

  const spawnFirework = () => {
    if (fireworks.length > 6) return;
    fireworks.push({
      x: Math.random() * canvas.width,
      y: canvas.height * 0.35,
      particles: Array.from({ length: 18 }).map(() => ({
        x: 0,
        y: 0,
        vx: (Math.random() - 0.5) * 4,
        vy: (Math.random() - 0.5) * 4,
        life: 1
      }))
    });
  };

  setInterval(spawnFirework, 2800);

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    pieces.forEach((p) => {
      p.y += p.vy;
      p.x += p.vx;
      p.rotation += p.rotationSpeed;
      if (p.y > canvas.height + 20) {
        p.y = -20;
        p.x = Math.random() * canvas.width;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = `hsl(${p.hue}, 85%, 65%)`;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    });

    fireworks.forEach((fw, fi) => {
      fw.particles.forEach((p) => {
        p.x += p.vx * dpr;
        p.y += p.vy * dpr;
        p.life -= 0.015;
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = `hsl(${320 + fi * 10}, 90%, 70%)`;
        ctx.beginPath();
        ctx.arc(fw.x + p.x, fw.y + p.y, 2 * dpr, 0, Math.PI * 2);
        ctx.fill();
      });
    });

    requestAnimationFrame(draw);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries[0].isIntersecting) requestAnimationFrame(draw);
    },
    { threshold: 0.2 }
  );
  observer.observe(canvas);
}
