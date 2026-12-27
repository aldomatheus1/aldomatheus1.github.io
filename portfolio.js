(() => {
  const page = document.documentElement;
  const header = document.querySelector(".masthead");
  const menu = document.querySelector(".menu");
  const nav = document.getElementById("navigation");
  const chooser = document.querySelector(".locale");
  const languageButton = chooser.querySelector("summary");
  const languageLinks = [...chooser.querySelectorAll("[data-lang]")];
  const cv = document.getElementById("cv");
  const description = document.querySelector('meta[name="description"]');
  const storageKey = "portfolio-language";
  const languages = { en: "en", pt: "pt-BR", fr: "fr" };

  // Capture the original strings once. Language changes keep focus and open panels.
  const textNodes = [...document.querySelectorAll("[data-text]")];
  const labels = [...document.querySelectorAll("[data-label]")];
  translations.en = { title: document.title, description: description.content };
  for (const el of textNodes) translations.en[el.dataset.text] = el.textContent;
  for (const el of labels) translations.en[el.dataset.label] = el.getAttribute("aria-label");

  function setLanguage(code) {
    if (!Object.hasOwn(languages, code)) code = "en";
    const copy = translations[code];
    page.lang = languages[code];
    document.title = copy.title;
    description.content = copy.description;
    for (const el of textNodes) el.textContent = copy[el.dataset.text];
    for (const el of labels) el.setAttribute("aria-label", copy[el.dataset.label]);
    cv.href = "cv-" + code + ".pdf";
    cv.hreflang = page.lang;
    document.getElementById("current-lang").textContent = code.toUpperCase();
    for (const link of languageLinks) {
      if (link.dataset.lang === code) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    }
    try { localStorage.setItem(storageKey, code); } catch { /* Optional preference */ }
  }

  function loadLanguage() {
    let code = new URL(location.href).searchParams.get("lang");
    if (!code) {
      try { code = localStorage.getItem(storageKey); } catch { /* Use English */ }
    }
    setLanguage(code);
  }

  for (const link of languageLinks) {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const url = new URL(location.href);
      url.searchParams.set("lang", link.dataset.lang);
      history.replaceState(null, "", url);
      setLanguage(link.dataset.lang);
      chooser.open = false;
      languageButton.focus({ preventScroll: true });
      highlightSection();
    });
  }

  function toggleMenu(open) {
    header.classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.querySelector("path").setAttribute("d",
      open ? "M4 4l16 16M20 4 4 20" : "M2 6h20M2 12h20M2 18h20");
    if (open) chooser.open = false;
  }

  menu.addEventListener("click", () => {
    toggleMenu(!header.classList.contains("open"));
    if (header.classList.contains("open")) nav.querySelector("a").focus({ preventScroll: true });
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    if (chooser.open) {
      chooser.open = false;
      languageButton.focus();
    } else if (header.classList.contains("open")) {
      toggleMenu(false);
      menu.focus();
    }
  });
  document.addEventListener("click", event => {
    if (!chooser.contains(event.target)) chooser.open = false;
    if (!menu.contains(event.target) && header.classList.contains("open")) toggleMenu(false);
  });
  document.addEventListener("focusin", event => {
    if (!chooser.contains(event.target)) chooser.open = false;
    if (!nav.contains(event.target) && !menu.contains(event.target) && header.classList.contains("open")) toggleMenu(false);
  });
  matchMedia("(max-width: 760px)").addEventListener("change", () => toggleMenu(false));

  const links = [...nav.querySelectorAll("a")];
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  function highlightSection() {
    // At the end of the page the short footer cannot reach the top of the viewport.
    const bottom = window.scrollY + window.innerHeight >= page.scrollHeight - 2;
    const threshold = header.offsetHeight + 60;
    let active = 0;
    sections.forEach((section, i) => {
      if (section.getBoundingClientRect().top <= threshold) active = i;
    });
    if (bottom && window.scrollY > 0) active = links.length - 1;
    if (links[active].hasAttribute("aria-current")) return;
    for (const link of links) link.removeAttribute("aria-current");
    links[active].setAttribute("aria-current", "location");
  }

  loadLanguage();
  menu.hidden = false;
  page.classList.add("enhanced");
  highlightSection();
  window.addEventListener("scroll", highlightSection, { passive: true });
  window.addEventListener("resize", highlightSection);
  window.addEventListener("popstate", () => {
    // Following an in-page link should not adopt another tab’s preference.
    const code = new URL(location.href).searchParams.get("lang");
    if (code && languages[code] !== page.lang) setLanguage(code);
    highlightSection();
  });
})();
