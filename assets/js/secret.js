import { APP } from "./config.js";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const TYPING_MS = reduceMotion ? 0 : 28;
const LINE_PAUSE_MS = reduceMotion ? 0 : 420;

let heartTimer = 0;
let typeAbort = null;

export function initSecretReveal() {
  const triggers = document.querySelectorAll("[data-secret-open]");
  const overlay = document.querySelector("[data-secret-overlay]");
  if (!triggers.length || !overlay) return;

  const { buttonLabel, replayLabel } = APP.secretMessage;

  triggers.forEach((btn) => {
    btn.textContent = buttonLabel;
    btn.addEventListener("click", () => open());
  });

  const replayBtn = overlay.querySelector("[data-secret-replay]");
  const closeBtn = overlay.querySelector("[data-secret-close]");
  const backdrop = overlay.querySelector(".secret-backdrop");
  if (replayBtn) replayBtn.textContent = replayLabel;

  let state = "idle";

  function open() {
    if (state === "playing") return;
    state = "playing";
    document.body.classList.add("secret-open");
    overlay.hidden = false;
    requestAnimationFrame(() => overlay.classList.add("is-visible"));

    resetStage(overlay);
    startHearts(overlay);
    runSequence(overlay);
  }

  function close() {
    cancelSequence();
    stopHearts();
    overlay.classList.remove("is-visible", "is-warm", "is-complete");
    document.body.classList.remove("secret-open");
    setTimeout(() => {
      overlay.hidden = true;
      resetStage(overlay);
      state = "idle";
    }, 450);
  }

  function replay() {
    cancelSequence();
    overlay.classList.remove("is-warm", "is-complete");
    resetStage(overlay);
    state = "playing";
    if (!heartTimer) startHearts(overlay);
    runSequence(overlay);
  }

  replayBtn?.addEventListener("click", replay);
  closeBtn?.addEventListener("click", close);
  backdrop?.addEventListener("click", close);

  overlay.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && state !== "idle") close();
  });
}

function resetStage(overlay) {
  const envelope = overlay.querySelector("[data-secret-envelope]");
  const card = overlay.querySelector("[data-secret-card]");
  const linesHost = overlay.querySelector("[data-secret-lines]");
  const closing = overlay.querySelector("[data-secret-closing]");

  envelope?.classList.remove("is-open", "is-hidden");
  card?.classList.remove("is-visible", "is-typing-done");
  if (linesHost) linesHost.innerHTML = "";
  if (closing) {
    closing.textContent = "";
    closing.classList.remove("is-visible");
  }
}

function startHearts(overlay) {
  const host = overlay.querySelector("[data-secret-hearts]");
  if (!host || reduceMotion) return;

  const spawn = () => {
    const heart = document.createElement("span");
    heart.className = "secret-heart";
    heart.textContent = Math.random() > 0.5 ? "♥" : "❤";
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.setProperty("--drift", `${(Math.random() - 0.5) * 40}px`);
    heart.style.setProperty("--duration", `${4 + Math.random() * 3}s`);
    heart.style.setProperty("--size", `${0.75 + Math.random() * 0.9}rem`);
    host.appendChild(heart);
    heart.addEventListener("animationend", () => heart.remove(), { once: true });
  };

  spawn();
  heartTimer = window.setInterval(spawn, reduceMotion ? 99999 : 520);
}

function stopHearts() {
  clearInterval(heartTimer);
  heartTimer = 0;
  document.querySelectorAll("[data-secret-hearts] .secret-heart").forEach((el) => el.remove());
}

function cancelSequence() {
  if (typeAbort) {
    typeAbort.aborted = true;
    typeAbort = null;
  }
}

async function runSequence(overlay) {
  const envelope = overlay.querySelector("[data-secret-envelope]");
  const card = overlay.querySelector("[data-secret-card]");
  const linesHost = overlay.querySelector("[data-secret-lines]");
  const closing = overlay.querySelector("[data-secret-closing]");
  const abort = { aborted: false };
  typeAbort = abort;

  const wait = (ms) =>
    new Promise((resolve) => {
      const id = setTimeout(() => resolve(), ms);
      const check = () => {
        if (abort.aborted) {
          clearTimeout(id);
          resolve();
        }
      };
      check();
    });

  await wait(reduceMotion ? 100 : 600);
  if (abort.aborted) return;

  envelope?.classList.add("is-open");
  await wait(reduceMotion ? 200 : 1400);
  if (abort.aborted) return;

  envelope?.classList.add("is-hidden");
  card?.classList.add("is-visible");
  overlay.classList.add("is-warm");

  await wait(reduceMotion ? 100 : 500);
  if (abort.aborted) return;

  await typeLines(linesHost, APP.secretMessage.lines, abort);
  if (abort.aborted) return;

  card?.classList.add("is-typing-done");
  if (closing) {
    closing.textContent = APP.secretMessage.closing;
    await wait(reduceMotion ? 50 : 400);
    closing.classList.add("is-visible");
  }

  overlay.classList.add("is-complete");
  typeAbort = null;
}

async function typeLines(host, lines, abort) {
  if (!host) return;

  for (const line of lines) {
    if (abort.aborted) return;

    const p = document.createElement("p");
    p.className = "secret-line";
    if (line.includes("I still choose you") || line.toLowerCase().includes("happy 3 months")) {
      p.classList.add("secret-line-highlight");
    }
    host.appendChild(p);

    if (reduceMotion || TYPING_MS === 0) {
      p.textContent = line;
      p.classList.add("is-done");
    } else {
      await typeLine(p, line, abort);
    }

    host.scrollTop = host.scrollHeight;
    await new Promise((r) => setTimeout(r, LINE_PAUSE_MS));
  }
}

function typeLine(element, text, abort) {
  return new Promise((resolve) => {
    let i = 0;
    const tick = () => {
      if (abort.aborted) {
        resolve();
        return;
      }
      element.textContent = text.slice(0, i);
      i += 1;
      if (i <= text.length) {
        setTimeout(tick, TYPING_MS);
      } else {
        element.classList.add("is-done");
        resolve();
      }
    };
    tick();
  });
}
