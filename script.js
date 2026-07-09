async function loadContent() {
  const data = await fetchContentJson().catch(() => readInlineContentData());

  populateFields(data);
  renderLists(data);
  applyPhotoSlots(data);
  initFormFallback();
  initStickyCta();
  initAmbassadorCarousel();
  initBenefitsCarousel();
  initScrollReveal();
  initLadderBars();
  initStatFlow();
}

async function fetchContentJson() {
  const res = await fetch("content.json");
  if (!res.ok) throw new Error(`content.json responded with ${res.status}`);
  return res.json();
}

function readInlineContentData() {
  const el = document.getElementById("content-data");
  if (!el) throw new Error("No content-data fallback found");
  return JSON.parse(el.textContent);
}

function populateFields(data) {
  document.querySelectorAll("[data-field]").forEach((el) => {
    const value = resolvePath(data, el.getAttribute("data-field"));
    if (value !== undefined) {
      el.textContent = value;
    }
  });
}

function resolvePath(data, path) {
  return path.split(".").reduce((obj, key) => (obj ? obj[key] : undefined), data);
}

const BENEFIT_ICON_PATHS = {
  "benefit-icon-personal-code": `<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M9.5 9.5L7 12l2.5 2.5"/><path d="M14.5 9.5L17 12l-2.5 2.5"/><path d="M13 8.5l-2 7"/>`,
  "benefit-icon-commission": `<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11"/><path d="M15.5 9c0-1.4-1.6-2.5-3.5-2.5s-3.5 1-3.5 2.4c0 1.3 1.4 1.9 3.5 2.3c2.1.4 3.5 1 3.5 2.3c0 1.4-1.6 2.5-3.5 2.5s-3.5-1.1-3.5-2.5"/>`,
  "benefit-icon-pricing": `<path d="M20 13.2L13.2 20a1.7 1.7 0 0 1-2.4 0l-6.8-6.8a1.7 1.7 0 0 1-.5-1.2V5.5A1.5 1.5 0 0 1 5 4h6.5c.5 0 .9.2 1.2.5l6.8 6.8a1.7 1.7 0 0 1 .5 1.9z"/><circle cx="8.5" cy="8.5" r="1.6"/>`,
  "benefit-icon-community": `<circle cx="9" cy="8.5" r="3.2"/><path d="M3 20c0-3.6 2.7-6.2 6-6.2s6 2.6 6 6.2"/><circle cx="17.5" cy="9" r="2.4"/><path d="M15.8 13.8c2.6.6 4.7 2.6 4.7 6.2"/>`,
  "benefit-icon-early-drops": `<path d="M12 3c2.6 3 4.2 6.2 4.2 9.3a4.2 4.2 0 0 1-8.4 0C7.8 9.2 9.4 6 12 3z"/><path d="M9.6 13c.3 1.6 1.5 2.8 2.4 2.8"/>`,
  "benefit-icon-challenges": `<circle cx="12" cy="9.5" r="6.2"/><path d="M12 6.3v3.2l2.2 2.2"/><path d="M8.3 15l-1.5 6l3.5-2.2l1.7 2.2l1.7-2.2l3.5 2.2l-1.5-6"/>`,
  "benefit-icon-education": `<path d="M3 8.2L12 4l9 4.2L12 12.4z"/><path d="M6.8 10.3v5c0 1.6 2.3 2.9 5.2 2.9s5.2-1.3 5.2-2.9v-5"/><path d="M21 8.2v6.5"/>`,
  "benefit-icon-hq-visits": `<path d="M4 20.5V10L12 4l8 6v10.5"/><path d="M9.3 20.5V14h5.4v6.5"/><path d="M4 20.5h16"/><path d="M9.3 10.3h5.4"/>`,
  "buck-signal-brand-fit": `<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>`,
  "buck-signal-content-quality": `<rect x="3.5" y="4" width="17" height="16" rx="2.5"/><path d="M10 8.5l6 3.5l-6 3.5z"/>`,
  "buck-signal-audience-fit": `<circle cx="11" cy="13" r="7"/><circle cx="11" cy="13" r="3.2"/><path d="M21 3l-7.5 7.5"/><path d="M21 3l-1 4.5l-4.5 1"/>`,
  "buck-signal-authenticity": `<path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5c0 2-.3 3.5-1 5"/><path d="M12 3.5A8.5 8.5 0 0 0 3.5 12c0 2.3.4 3.8 1 5.2"/><path d="M12 7a5 5 0 0 1 5 5c0 3-1 5-2 6.5"/><path d="M12 7a5 5 0 0 0-5 5c0 2 .3 3.5 1 5"/><path d="M12 10.5a1.5 1.5 0 0 1 1.5 1.5c0 2.5-.5 4.5-1.5 6"/>`,
  "buck-signal-compliance": `<path d="M12 3l7 3v5.5c0 4.5-3 7.7-7 9c-4-1.3-7-4.5-7-9V6z"/><path d="M9 12l2 2l4-4.5"/>`,
  "buck-signal-growth": `<path d="M3.5 18.5L9 12l4 4l7.5-8.5"/><path d="M15 7.5h5.5V13"/>`
};

function imgPh(slot, images) {
  const meta = (images && images[slot]) || { label: slot, ratio: "1:1", src: "" };
  if (meta.src) {
    return `<img class="img-ph img-ph--filled" data-slot="${slot}" src="${meta.src}" alt="${meta.label}">`;
  }
  const iconPaths = BENEFIT_ICON_PATHS[slot];
  if (iconPaths) {
    return `<div class="img-ph img-ph--icon-only" data-slot="${slot}">
      <svg class="img-ph__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        ${iconPaths}
      </svg>
    </div>`;
  }
  return `<div class="img-ph" data-slot="${slot}">
      <svg class="img-ph__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true">
        <rect x="3" y="6" width="18" height="14" rx="2"/>
        <path d="M8 6l1.5-2h5L16 6"/>
        <circle cx="12" cy="13" r="3.5"/>
      </svg>
      <span class="img-ph__label">${meta.label} · ${meta.ratio}</span>
    </div>`;
}

function applyPhotoSlots(data) {
  document.querySelectorAll("[data-photo-slot]").forEach((el) => {
    const slot = el.getAttribute("data-photo-slot");
    el.innerHTML = imgPh(slot, data.images);
  });
}

function renderLists(data) {
  document.querySelectorAll("[data-list]").forEach((container) => {
    const items = resolvePath(data, container.getAttribute("data-list"));
    const template = container.getAttribute("data-template");
    if (!Array.isArray(items)) return;
    container.innerHTML = items.map((item, index) => renderTemplate(template, item, index, data)).join("");
  });
}

function renderTemplate(template, item, index, data) {
  switch (template) {
    case "step":
      return `
        <div class="step ${item.emphasized ? "step--emphasized" : ""}">
          <span class="step__number">${item.number}</span>
          <h3 class="step__title">
            ${item.title}${item.meta ? ` <span class="step__meta">(${item.meta})</span>` : ""}
          </h3>
          <p class="step__body">${item.body}</p>
        </div>`;

    case "chip":
      return `<span class="chip">${item}</span>`;

    case "stat-flow-item":
      return `
        <div class="stat-flow__item">
          <div class="stat-flow__value-row">
            <span class="stat-flow__value" data-count-to="${item.value}">0</span>${item.suffix ? `<span class="stat-flow__suffix">${item.suffix}</span>` : ""}
          </div>
          <span class="stat-flow__label">${item.label}</span>
        </div>`;

    case "ladder-row": {
      const fill = Math.round((item.commission / 20) * 100);
      const stars = item.level.replace(/(\d+)★/g, (_, n) => "★".repeat(Number(n)));
      return `
        <div class="ladder-row reveal" style="transition-delay:${(index * 0.12).toFixed(2)}s">
          <div class="ladder-row__badge">
            <span class="ladder-row__level">${stars}</span>
          </div>
          <div class="ladder-row__body">
            <p class="ladder-row__requirement">${item.requirement}</p>
            <div class="ladder-row__bar-track">
              <div class="ladder-row__bar" data-target-width="${fill}" style="width:0%"></div>
            </div>
          </div>
          <div class="ladder-row__commission">
            <span class="ladder-row__commission-value">${item.commission}%</span>
            <span class="ladder-row__commission-label">commission</span>
          </div>
        </div>`;
    }

    case "gallery-photo":
      return `
        <div class="gallery-photo gallery-photo--${item.size || "square"}">
          ${imgPh(item.slot, data.images)}
        </div>`;

    case "ambassador-card":
      return `
        <div class="ambassador-card">
          ${imgPh(item.slot, data.images)}
          <div class="ambassador-card__body">
            <h3 class="ambassador-card__name">${item.name}</h3>
            <span class="ambassador-card__followers">${item.followers}</span>
            ${item.bio ? `<p class="ambassador-card__bio">${item.bio}</p>` : ""}
          </div>
        </div>`;

    case "benefit":
      return `
        <div class="benefit">
          ${imgPh(item.slot, data.images)}
          <p class="benefit__label">${item.label}</p>
        </div>`;

    case "signal":
      return `
        <div class="signal-block">
          ${imgPh(item.slot, data.images)}
          <h3 class="signal-block__title">${item.title}</h3>
          <p class="signal-block__body">${item.body}</p>
        </div>`;

    case "chat-message":
      return `
        <div class="chat-bubble-row chat-bubble-row--${item.from}">
          <div class="chat-preview__bubble chat-preview__bubble--${item.from}">
            ${item.from === "buck" ? `
            <div class="chat-preview__sender">
              <span class="chat-preview__label">BUCK</span>
            </div>` : ""}
            <p>${item.text}</p>
          </div>
        </div>`;

    case "form-step":
      return `
        <fieldset class="buck-form__step">
          <legend>${item.legend}</legend>
          ${item.fields.map(renderFormField).join("")}
        </fieldset>`;

    case "faq-item":
      return `
        <details class="accordion__item">
          <summary class="accordion__question">${item.q}</summary>
          <p class="accordion__answer">${item.a}</p>
        </details>`;

    case "rule":
      return `<li class="rules-list__item">${item}</li>`;

    default:
      return "";
  }
}

function renderFormField(field) {
  const req = field.required ? "required" : "";
  const id = `field-${field.field_key}`;

  if (field.type === "checkbox") {
    return `
      <label class="form-field form-field--checkbox" for="${id}">
        <input type="checkbox" id="${id}" name="${field.field_key}" ${req}>
        <span>${field.label}</span>
      </label>`;
  }

  if (field.type === "radio") {
    return `
      <fieldset class="form-field form-field--radio">
        <legend>${field.label}</legend>
        ${field.options.map((opt, i) => `
          <label>
            <input type="radio" name="${field.field_key}" value="${opt}" ${i === 0 ? req : ""}>
            <span>${opt}</span>
          </label>`).join("")}
      </fieldset>`;
  }

  if (field.type === "select") {
    return `
      <label class="form-field" for="${id}">
        <span>${field.label}</span>
        <select id="${id}" name="${field.field_key}" ${req}>
          ${field.options.map((opt) => `<option value="${opt}">${opt}</option>`).join("")}
        </select>
      </label>`;
  }

  if (field.type === "multi-select") {
    return `
      <fieldset class="form-field form-field--multi">
        <legend>${field.label}</legend>
        ${field.options.map((opt) => `
          <label>
            <input type="checkbox" name="${field.field_key}" value="${opt}">
            <span>${opt}</span>
          </label>`).join("")}
      </fieldset>`;
  }

  if (field.type === "textarea") {
    return `
      <label class="form-field" for="${id}">
        <span>${field.label}</span>
        <textarea id="${id}" name="${field.field_key}" rows="3" ${req}></textarea>
      </label>`;
  }

  return `
    <label class="form-field" for="${id}">
      <span>${field.label}</span>
      <input type="${field.type}" id="${id}" name="${field.field_key}" ${req}>
    </label>`;
}

function initFormFallback() {
  const toggle = document.querySelector(".form-fallback__toggle");
  const form = document.getElementById("buck-form");
  if (!toggle || !form) return;

  toggle.addEventListener("click", () => {
    const isHidden = form.hasAttribute("hidden");
    if (isHidden) {
      form.removeAttribute("hidden");
    } else {
      form.setAttribute("hidden", "");
    }
    toggle.setAttribute("aria-expanded", String(isHidden));
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
  });
}

function initAmbassadorCarousel() {
  const carousel = document.querySelector(".ambassador-carousel");
  if (!carousel) return;

  const viewport = carousel.querySelector(".ambassador-carousel__viewport");
  const prev = carousel.querySelector(".carousel-arrow--prev");
  const next = carousel.querySelector(".carousel-arrow--next");
  if (!viewport || !prev || !next) return;

  const scrollByCard = (direction) => {
    const card = viewport.querySelector(".ambassador-card");
    const amount = card ? card.getBoundingClientRect().width + 20 : 260;
    viewport.scrollBy({ left: amount * direction, behavior: "smooth" });
  };

  prev.addEventListener("click", () => scrollByCard(-1));
  next.addEventListener("click", () => scrollByCard(1));
}

function initBenefitsCarousel() {
  const carousel = document.querySelector(".benefits-carousel");
  if (!carousel) return;

  const viewport = carousel.querySelector(".benefits-carousel__viewport");
  const prev = carousel.querySelector(".carousel-arrow--prev");
  const next = carousel.querySelector(".carousel-arrow--next");
  if (!viewport || !prev || !next) return;

  const scrollByCard = (direction) => {
    const card = viewport.querySelector(".benefit");
    const amount = card ? card.getBoundingClientRect().width + 20 : 220;
    viewport.scrollBy({ left: amount * direction, behavior: "smooth" });
  };

  prev.addEventListener("click", () => scrollByCard(-1));
  next.addEventListener("click", () => scrollByCard(1));
}

function initScrollReveal() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function initLadderBars() {
  const bars = document.querySelectorAll(".ladder-row__bar");
  if (!bars.length) return;

  if (!("IntersectionObserver" in window)) {
    bars.forEach((bar) => (bar.style.width = `${bar.getAttribute("data-target-width")}%`));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.style.width = `${entry.target.getAttribute("data-target-width")}%`;
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );

  bars.forEach((bar) => observer.observe(bar));
}

function initStatFlow() {
  const flow = document.querySelector(".stat-flow");
  if (!flow) return;

  const trackFill = flow.querySelector(".stat-flow__track-fill");
  const targets = Array.from(flow.querySelectorAll("[data-count-to]")).map((el) => ({
    el,
    target: parseInt(el.getAttribute("data-count-to"), 10) || 0,
  }));

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion) {
    targets.forEach(({ el, target }) => (el.textContent = target));
    if (trackFill) trackFill.style.width = "100%";
    return;
  }

  targets.forEach(({ el }) => (el.textContent = "0"));

  requestAnimationFrame(() => {
    if (trackFill) trackFill.style.width = "100%";

    const duration = 900;
    const stagger = 280;

    targets.forEach(({ el, target }, index) => {
      const start = performance.now() + index * stagger;

      const tick = (now) => {
        const progress = Math.min(Math.max((now - start) / duration, 0), 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    });
  });
}

function initStickyCta() {
  const bar = document.getElementById("sticky-cta");
  const hero = document.getElementById("hero");
  if (!bar || !hero) return;

  const observer = new IntersectionObserver(
    ([entry]) => {
      bar.classList.toggle("is-visible", !entry.isIntersecting);
    },
    { threshold: 0 }
  );

  observer.observe(hero);
}

loadContent();
