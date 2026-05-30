import { APP } from "./config.js";
import { initApp, refreshReveal, initCardTiltAfterDynamicContent } from "./app.js";
import { initAllSections } from "./pages.js";

function applyPersonalization() {
  const { copy, site } = APP;

  document.title = site.title;

  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute("content", site.description);

  const loaderText = document.querySelector(".loader-text");
  if (loaderText) loaderText.textContent = site.loaderText;

  const heroTitle = document.querySelector("[data-hero-title]");
  if (heroTitle) {
    heroTitle.innerHTML =
      'three months with <span class="text-highlight">my Habeeba</span> — and my favorite place is still <span class="text-highlight">your heart.</span>';
  }

  const heroTagline = document.querySelector("[data-hero-tagline]");
  if (heroTagline) {
    heroTagline.textContent =
      "I made this for my kitty. us, far apart, still choosing each other.";
  }

  const setText = (selector, value) => {
    const el = document.querySelector(selector);
    if (el && value) el.textContent = value;
  };

  setText("[data-why-heading]", copy.whyHeading);
  setText("[data-why-sub]", copy.whySub);
  setText("[data-letter-heading]", copy.letterHeading);
  setText("[data-letter-sub]", copy.letterSub);
  setText("[data-secret-cta-title]", copy.secretCtaTitle);
  setText("[data-secret-cta-sub]", copy.secretCtaSub);
  setText("[data-secret-panel-sub]", copy.secretPanelSub);

  const hiddenTitle = document.querySelector("#secretTitle");
  if (hiddenTitle) hiddenTitle.textContent = "just for my kitty";

  const finaleQuote = document.querySelector("[data-finale-quote]");
  if (finaleQuote) finaleQuote.textContent = "thank you for being mine, kitty.";

  const interactiveSub = document.querySelector("[data-interactive-sub]");
  if (interactiveSub) interactiveSub.textContent = "little things I made for us.";

  const memoriesSub = document.querySelector("[data-memories-sub]");
  if (memoriesSub) memoriesSub.textContent = "our moments — tap a card, sweetheart.";

  document.querySelectorAll("[data-secret-open]").forEach((btn) => {
    btn.textContent = copy.secretButton;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  applyPersonalization();
  initApp();
  initAllSections();
  refreshReveal();
  initCardTiltAfterDynamicContent();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
      });
    });
  }
});
