const swatches = document.querySelectorAll(".swatch");
const bikeImage = document.querySelector("#cafe-bike");
const bikeCaption = document.querySelector("#bike-caption");
const reserveForm = document.querySelector(".reserve-form");
const formNote = document.querySelector(".form-note");
const header = document.querySelector(".site-header");
const progress = document.querySelector(".scroll-progress");
const stickyReserve = document.querySelector(".sticky-reserve");
const countNumbers = document.querySelectorAll(".count-number");
const revealItems = document.querySelectorAll("[data-reveal]");
const fitTabs = document.querySelectorAll(".fit-tab");
const fitPanels = document.querySelectorAll(".fit-panel");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

swatches.forEach((button) => {
  button.addEventListener("click", () => {
    const image = button.dataset.bike;
    const label = button.dataset.label;

    swatches.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    if (bikeImage) {
      bikeImage.src = image;
      bikeImage.alt = `Old Soren Cafe Racer in ${label}`;
    }
    if (bikeCaption) {
      bikeCaption.textContent = label;
    }
  });
});

const updateScrollUi = () => {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const ratio = maxScroll > 0 ? window.scrollY / maxScroll : 0;

  header?.classList.toggle("is-scrolled", window.scrollY > 24);
  stickyReserve?.classList.toggle("is-visible", window.scrollY > 620);
  document.body.classList.toggle("has-sticky-cta", window.scrollY > 620);

  if (progress) {
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
  }
};

const animateCount = (item) => {
  const target = Number(item.dataset.target);
  const isDecimal = !Number.isInteger(target);
  const duration = 900;
  const start = performance.now();

  const tick = (now) => {
    const progressRatio = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - progressRatio, 3);
    const value = target * eased;
    item.textContent = isDecimal ? value.toFixed(2) : Math.round(value).toString();

    if (progressRatio < 1) {
      requestAnimationFrame(tick);
    } else {
      item.textContent = isDecimal ? target.toFixed(2) : target.toString();
    }
  };

  requestAnimationFrame(tick);
};

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
}

const statsBlock = document.querySelector(".hero-stats");
if (statsBlock && countNumbers.length && !reduceMotion && "IntersectionObserver" in window) {
  const statObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        countNumbers.forEach((item) => animateCount(item));
        statObserver.disconnect();
      });
    },
    { threshold: 0.35 }
  );

  statObserver.observe(statsBlock);
}

const activateFitTab = (tab) => {
  const selected = tab.dataset.fit;

  fitTabs.forEach((item) => {
    const isActive = item === tab;
    item.classList.toggle("active", isActive);
    item.setAttribute("aria-selected", String(isActive));
    item.tabIndex = isActive ? 0 : -1;
  });

  fitPanels.forEach((panel) => {
    const isActive = panel.dataset.fitPanel === selected;
    panel.classList.toggle("active", isActive);
    panel.hidden = !isActive;
  });
};

fitTabs.forEach((tab, index) => {
  tab.tabIndex = tab.classList.contains("active") ? 0 : -1;

  tab.addEventListener("click", () => activateFitTab(tab));

  tab.addEventListener("keydown", (event) => {
    const keyMap = {
      ArrowDown: index + 1,
      ArrowRight: index + 1,
      ArrowUp: index - 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: fitTabs.length - 1,
    };

    if (!(event.key in keyMap)) return;

    event.preventDefault();
    const nextIndex = (keyMap[event.key] + fitTabs.length) % fitTabs.length;
    const nextTab = fitTabs[nextIndex];
    activateFitTab(nextTab);
    nextTab.focus();
  });
});

reserveForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = reserveForm.querySelector("input").value.trim();
  if (!email) return;

  if (formNote) {
    formNote.textContent = "Thanks. The Old Soren team would follow up with next-batch details.";
  }
  reserveForm.reset();
});

window.addEventListener("scroll", updateScrollUi, { passive: true });
window.addEventListener("resize", updateScrollUi);
updateScrollUi();
