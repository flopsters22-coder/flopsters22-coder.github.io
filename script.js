const I18N = {
  ru: {
    pageTitle: "Андрей Барашев",
    nameFirst: "Андрей",
    nameLast: "Барашев",
    navAbout: "О себе",
    navWork: "Деятельность",
    navPrinciples: "Подход",
    navContacts: "Контакты",
    roleTitle: "директор\nпроизводства",
    marquee1: "спокойствие",
    marquee2: "",
    marquee3: "масштаб",
    marquee4: "без суеты",
    marquee5: "слово — дело",
    aboutEyebrow: "О себе",
    aboutHeading: "Спокойствие, твёрдый характер и результат без лишнего шума.",
    aboutBody:
      "Никакой суеты — даже когда на плечах питон. Умение держать ситуацию в руках, принимать решения с холодной головой и доводить начатое до конца. Пришлите имя и реальные факты — и этот блок заиграет ещё точнее.",
    stat1: "хладнокровие",
    stat2: "лишних слов",
    stat3: "контроль ситуации",
    aboutPhotoTag: "01 / ФАКТ",
    aboutPhotoCaption: "«Холодная голова — базовый навык»",
    stageTitle: "характер",
    workEyebrow: "Деятельность",
    workHint: "Нажмите на пункт, чтобы раскрыть",
    work1Title: "Управление и решения",
    work1Desc: "Полный контроль процессов, ясная стратегия и ответственность за итог.",
    work1More:
      "Когда остальные теряются в деталях, решения принимаются спокойно и вовремя. Чёткая постановка задачи, прозрачные сроки и понятный результат без отговорок.",
    work2Title: "Команда и люди",
    work2Desc: "Умение собрать сильных людей и дать им понятное направление.",
    work2More:
      "Опора на адекватность и личную ответственность. Каждый знает свою зону и понимает, за какой результат отвечает.",
    work3Title: "Масштаб и порядок",
    work3Desc: "От идеи до стабильной работы системы — без суеты и лишних обещаний.",
    work3More:
      "Сложные задачи разбираются на простые шаги. Вместо шума и бесконечных созвонов — выстроенный порядок, который работает сам.",
    principlesEyebrow: "Подход",
    p1Title: "Слово — дело",
    p1Desc: "Договорённости соблюдаются точно и в срок. Если пообещал — значит будет сделано.",
    p2Title: "Холодная голова",
    p2Desc: "Решения принимаются спокойно, даже когда вокруг шторм или на шее питон.",
    p3Title: "Фокус на главном",
    p3Desc: "Меньше лишних слов, больше конкретных и измеримых результатов.",
    statusText: "на связи по делу",
    contactsHeading: "Есть задача?\nПишите напрямую.",
    footerCopy: "© 2026 Все права защищены",
    backTop: "Наверх ↑",
  },
  en: {
    pageTitle: "Boss — Portfolio",
    nameFirst: "First",
    nameLast: "Name",
    navAbout: "About",
    navWork: "Work",
    navPrinciples: "Approach",
    navContacts: "Contacts",
    roleTitle: "production\ndirector",
    marquee1: "calm focus",
    marquee2: "character",
    marquee3: "scale",
    marquee4: "zero noise",
    marquee5: "word is bond",
    aboutEyebrow: "About",
    aboutHeading: "Calm focus, strong character, and results without the noise.",
    aboutBody:
      "Zero panic — even with a python on his shoulders. The ability to keep things steady, decide with a cool head, and finish what is started. Send your name and real story to drop them right in.",
    stat1: "composure",
    stat2: "wasted words",
    stat3: "in control",
    aboutPhotoTag: "01 / FACT",
    aboutPhotoCaption: '"Cool head is the baseline skill"',
    stageTitle: "calm",
    workEyebrow: "Work",
    workHint: "Click any row to expand",
    work1Title: "Leadership & Decisions",
    work1Desc: "Full ownership of execution, clear direction, and accountability for outcomes.",
    work1More:
      "While others get lost in noise, decisions are made calmly and on time. Clear goals, honest deadlines, and measurable results without excuses.",
    work2Title: "Team & People",
    work2Desc: "Bringing sharp people together and giving them focus that lasts.",
    work2More:
      "Built on trust and ownership. Everyone knows their lane and understands what outcome they are responsible for.",
    work3Title: "Scale & Order",
    work3Desc: "From first idea to a dependable system — steady, direct, and grounded.",
    work3More:
      "Complex challenges broken down into simple moves. Less chatter, more systems that just work.",
    principlesEyebrow: "Approach",
    p1Title: "Word is bond",
    p1Desc: "Commitments are kept clearly and on schedule. Promised means done.",
    p2Title: "Level head",
    p2Desc: "Steady decisions even in a storm — or with a python around your neck.",
    p3Title: "Focus on what matters",
    p3Desc: "Fewer wasted words, clearer measurable outcomes.",
    statusText: "open for business",
    contactsHeading: "Got a challenge?\nReach out directly.",
    footerCopy: "© 2026 All rights reserved",
    backTop: "Back to top ↑",
  },
};

let currentLang = "ru";

function startHeroSequence() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) {
    document.body.classList.add("is-bg-ready", "is-portrait-ready", "is-title-ready", "is-hud-ready");
    return;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      document.body.classList.add("is-bg-ready");
    });
  });

  window.setTimeout(() => {
    document.body.classList.add("is-portrait-ready");
  }, 160);

  window.setTimeout(() => {
    document.body.classList.add("is-title-ready");
  }, 920);

  window.setTimeout(() => {
    document.body.classList.add("is-hud-ready");
  }, 1280);
}

function setupLanguageSwitcher() {
  const buttons = document.querySelectorAll(".lang-btn");
  const titleEl = document.getElementById("hero-title");

  function applyLang(lang) {
    currentLang = lang;
    const dict = I18N[lang] || I18N.ru;
    document.documentElement.lang = lang;
    document.title = dict.pageTitle;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!dict[key]) return;
      if (key === "contactsHeading" || key === "roleTitle") {
        el.innerHTML = dict[key].replace("\n", "<br />");
      } else {
        el.textContent = dict[key];
      }
    });

    buttons.forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (titleEl && document.body.classList.contains("is-title-ready")) {
      titleEl.style.transition = "transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease";
      titleEl.style.opacity = "0";
      titleEl.style.transform = "translate3d(0, 26%, 0)";
      requestAnimationFrame(() => {
        window.setTimeout(() => {
          titleEl.style.opacity = "1";
          titleEl.style.transform = "translate3d(0, 0, 0)";
        }, 60);
      });
    }
  }

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => applyLang(btn.dataset.lang));
  });
}

function setupAccordion() {
  const rows = document.querySelectorAll(".row");
  rows.forEach((row) => {
    const trigger = row.querySelector(".row-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      const isOpen = row.classList.contains("is-open");
      rows.forEach((other) => {
        other.classList.remove("is-open");
        const otherBtn = other.querySelector(".row-trigger");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
      });

      if (!isOpen) {
        row.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}

function setupLightbox() {
  const lightbox = document.getElementById("lightbox");
  const backdrop = document.getElementById("lightbox-backdrop");
  const closeBtn = document.getElementById("lightbox-close");
  const imgEl = document.getElementById("lightbox-img");
  const captionEl = document.getElementById("lightbox-caption");

  if (!lightbox || !imgEl || !captionEl) return;

  function openLightbox(trigger) {
    const src = trigger.getAttribute("data-lightbox-src");
    const caption =
      currentLang === "en"
        ? trigger.getAttribute("data-lightbox-caption-en")
        : trigger.getAttribute("data-lightbox-caption-ru");
    if (!src) return;

    imgEl.src = src;
    imgEl.alt = caption || "";
    captionEl.textContent = caption || "";
    lightbox.hidden = false;
    document.body.classList.add("is-lightbox-open");
  }

  function closeLightbox() {
    lightbox.hidden = true;
    document.body.classList.remove("is-lightbox-open");
    imgEl.src = "";
  }

  document.querySelectorAll("[data-lightbox-src]").forEach((trigger) => {
    trigger.addEventListener("click", () => openLightbox(trigger));
  });

  if (backdrop) backdrop.addEventListener("click", closeLightbox);
  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !lightbox.hidden) {
      closeLightbox();
    }
  });
}

function setupRevealOnScroll() {
  const targets = document.querySelectorAll(".reveal");
  if (!targets.length || !("IntersectionObserver" in window)) {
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
    { threshold: 0.14, rootMargin: "0px 0px -30px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function setupSubtleParallax() {
  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced) return;

  const portraitStage = document.getElementById("portrait-stage");
  const titleStage = document.getElementById("title-stage");
  const hero = document.querySelector(".hero");
  if (!portraitStage || !titleStage || !hero) return;

  let ticking = false;

  function update() {
    ticking = false;
    const y = window.scrollY || 0;
    const maxScroll = hero.offsetHeight || window.innerHeight;
    if (y > maxScroll * 1.2) return;

    portraitStage.style.transform = `translate3d(0, ${y * 0.12}px, 0)`;
    titleStage.style.transform = `translate3d(0, ${y * -0.06}px, 0)`;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    },
    { passive: true }
  );
}

function setupPythonStage() {
  const stage = document.getElementById("python-stage");
  if (!stage) return;

  const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReduced || !("IntersectionObserver" in window)) {
    stage.classList.add("is-animated");
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          stage.classList.add("is-animated");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.28 }
  );

  observer.observe(stage);

  // Interactive 3D parallax inside the stage on mouse move
  stage.addEventListener("pointermove", (event) => {
    const rect = stage.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    stage.style.setProperty("--px", x.toFixed(3));
    stage.style.setProperty("--py", y.toFixed(3));
  });

  stage.addEventListener("pointerleave", () => {
    stage.style.setProperty("--px", "0");
    stage.style.setProperty("--py", "0");
  });
}

window.addEventListener("DOMContentLoaded", () => {
  setupLanguageSwitcher();
  setupAccordion();
  setupLightbox();
  setupRevealOnScroll();
  setupPythonStage();
  setupSubtleParallax();

  const portraitImg = document.querySelector(".hero-portrait");
  if (portraitImg && !portraitImg.complete) {
    portraitImg.addEventListener("load", startHeroSequence, { once: true });
    window.setTimeout(() => {
      if (!document.body.classList.contains("is-portrait-ready")) {
        startHeroSequence();
      }
    }, 900);
  } else {
    startHeroSequence();
  }
});
