(() => {
"use strict";

const cfg = window.ORBIT_CONFIG || {};
const services = Array.isArray(cfg.services) ? cfg.services : [];
const seasonal = window.ORBIT_SEASONAL;
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];

const storage = {
  get(key, fallback) {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); } catch { /* Private browsing can disable storage. */ }
  }
};

const copy = {
  fr: {
    workspace:"ESPACE PERSONNEL", navHome:"Tous les services", navFavorites:"Favoris",
    navMedia:"Média & musique", navPhotos:"Photos", navProductivity:"Productivité",
    navHomeControl:"Maison connectée", navSecurity:"Sécurité", navInfrastructure:"Infrastructure",
    localAccess:"ACCÈS PRIVÉ", localAccessDesc:"Utilise ton réseau local ou ton VPN",
    breadcrumbHome:"Accueil", heroEyebrow:"TON ÉCOSYSTÈME NUMÉRIQUE",
    heroLine1:"Tout ton univers.", heroLine2:"À portée de clic.",
    heroDescription:"Tes applications auto-hébergées, réunies dans un espace clair, rapide et élégant.",
    heroMeta:"Accès direct depuis ton réseau local ou ton VPN.",
    welcomeBack:"TON ESPACE", morning:"Bonjour", afternoon:"Bon après-midi", evening:"Bonsoir",
    welcomeSubtitle:"Tous tes outils essentiels, sans détour.",
    availableServices:"Services configurés", yourFavorites:"Favoris enregistrés",
    searchPlaceholder:"Rechercher une application…", filterBy:"TRIER PAR",
    sortRecommended:"Ordre personnalisé", sortAZ:"Nom : A → Z",
    curated:"ACCÈS RAPIDE", pinnedTitle:"Tes favoris", catalogEyebrow:"TON CATALOGUE",
    serviceSubtitle:"Des raccourcis directs vers tes applications personnelles.",
    emptyTitle:"Aucun service trouvé", emptyText:"Essaie un autre terme ou sélectionne une autre catégorie.",
    emptyFavoritesTitle:"Aucun favori pour le moment",
    emptyFavoritesText:"Utilise l’étoile d’une carte pour retrouver ce service ici.",
    footerText:"Un portail léger pour tes applications auto-hébergées.",
    footerSecure:"Chaque application conserve sa propre authentification.",
    categoryAll:"Tout", categoryMedia:"Média", categoryPhotos:"Photos",
    categoryProductivity:"Productivité", categoryHome:"Maison", categorySecurity:"Sécurité",
    categoryInfrastructure:"Infrastructure", open:"Ouvrir", favoriteAdd:"Ajouter aux favoris",
    favoriteRemove:"Retirer des favoris", allCrumb:"Tous les services", favCrumb:"Favoris",
    mediaCrumb:"Média & musique", photosCrumb:"Photos", productivityCrumb:"Productivité",
    homeCrumb:"Maison connectée", securityCrumb:"Sécurité", infrastructureCrumb:"Infrastructure",
    noUrl:"URL à vérifier", directLink:"Lien direct", photoCredit:"Photo", localPhotoCredit:"fichier local · source/licence à vérifier",
    automatic:"AUTO", manual:"MANUEL", sceneAutoEnabled:"Changement automatique activé", sceneNext:"Scène suivante",
    scenePrevious:"Scène précédente", sceneAutomatic:"Revenir au décor automatique"
  },
  en: {
    workspace:"PERSONAL WORKSPACE", navHome:"All services", navFavorites:"Favorites",
    navMedia:"Media & music", navPhotos:"Photos", navProductivity:"Productivity",
    navHomeControl:"Smart home", navSecurity:"Security", navInfrastructure:"Infrastructure",
    localAccess:"PRIVATE ACCESS", localAccessDesc:"Use your local network or VPN",
    breadcrumbHome:"Home", heroEyebrow:"YOUR DIGITAL ECOSYSTEM",
    heroLine1:"Your whole world.", heroLine2:"One click away.",
    heroDescription:"Your self-hosted applications, gathered in a clear, fast and elegant space.",
    heroMeta:"Direct access from your local network or VPN.",
    welcomeBack:"YOUR WORKSPACE", morning:"Good morning", afternoon:"Good afternoon", evening:"Good evening",
    welcomeSubtitle:"Your essential tools, all in one place.",
    availableServices:"Configured services", yourFavorites:"Saved favorites",
    searchPlaceholder:"Search an application…", filterBy:"SORT BY",
    sortRecommended:"Custom order", sortAZ:"Name: A → Z",
    curated:"QUICK ACCESS", pinnedTitle:"Your favorites", catalogEyebrow:"YOUR CATALOGUE",
    serviceSubtitle:"Direct shortcuts to your personal applications.",
    emptyTitle:"No service found", emptyText:"Try another search or choose a different category.",
    emptyFavoritesTitle:"No favorites yet",
    emptyFavoritesText:"Use the star on a card to save a service here.",
    footerText:"A lightweight portal for your self-hosted applications.",
    footerSecure:"Each application keeps its own authentication.",
    categoryAll:"All", categoryMedia:"Media", categoryPhotos:"Photos",
    categoryProductivity:"Productivity", categoryHome:"Home", categorySecurity:"Security",
    categoryInfrastructure:"Infrastructure", open:"Open", favoriteAdd:"Add to favorites",
    favoriteRemove:"Remove from favorites", allCrumb:"All services", favCrumb:"Favorites",
    mediaCrumb:"Media & music", photosCrumb:"Photos", productivityCrumb:"Productivity",
    homeCrumb:"Smart home", securityCrumb:"Security", infrastructureCrumb:"Infrastructure",
    noUrl:"Check URL", directLink:"Direct link", photoCredit:"Photo", localPhotoCredit:"local file · source/licence to verify",
    automatic:"AUTO", manual:"MANUAL", sceneAutoEnabled:"Automatic scene cycling is on", sceneNext:"Next scene",
    scenePrevious:"Previous scene", sceneAutomatic:"Return to automatic scenes"
  }
};

let lang = storage.get("orbit-language", "fr") === "en" ? "en" : "fr";
let theme = storage.get("orbit-theme", "dark") === "light" ? "light" : "dark";
let view = "all";
let category = "all";
let favorites = new Set();
try {
  const saved = JSON.parse(storage.get("orbit-favorites", "[]"));
  if (Array.isArray(saved)) favorites = new Set(saved.filter(id => typeof id === "string"));
} catch { /* Ignore invalid browser storage. */ }

const t = key => copy[lang][key] || key;
const categoryIds = ["all", "media", "photos", "productivity", "home", "security", "infrastructure"];
const viewCategories = {
  media:"media", photos:"photos", productivity:"productivity", home:"home",
  security:"security", infrastructure:"infrastructure"
};
const crumbs = {
  all:"allCrumb", favorites:"favCrumb", media:"mediaCrumb", photos:"photosCrumb",
  productivity:"productivityCrumb", home:"homeCrumb", security:"securityCrumb",
  infrastructure:"infrastructureCrumb"
};

function setText(selector, value) {
  const element = $(selector);
  if (element) element.textContent = value;
}

function setTheme() {
  document.documentElement.dataset.theme = theme;
  setText("#themeGlyph", theme === "dark" ? "☼" : "☾");
  $("#themeToggle").title = lang === "fr"
    ? (theme === "dark" ? "Passer au thème clair" : "Passer au thème sombre")
    : (theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
  storage.set("orbit-theme", theme);
}

function safeUrl(raw) {
  if (typeof raw !== "string" || !raw.trim()) return "";
  try {
    const resolved = raw.replaceAll("{NAS_HOST}", String(cfg.nasHost || "nas.local"));
    const url = new URL(resolved);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return "";
    const sensitive = /^(token|access_?token|refresh_?token|api_?key|x_?api_?key|password|passwd|secret|authorization|auth|client_?secret|signature|sig)$/i;
    const parameterNames = [...url.searchParams.keys(), ...new URLSearchParams(url.hash.slice(1)).keys()];
  if (parameterNames.some(key => sensitive.test(key.replace(/[-_]/g, "")))) return "";
    return url.href;
  } catch {
    return "";
  }
}

function categoryTitle(id) {
  const key = "category" + id.charAt(0).toUpperCase() + id.slice(1);
  return t(key);
}

function listServices() {
  let list = services.slice();
  if (view === "favorites") {
    list = list.filter(service => favorites.has(service.id));
  } else if (viewCategories[view]) {
    list = list.filter(service => service.category === viewCategories[view]);
  } else if (view === "all" && category !== "all") {
    list = list.filter(service => service.category === category);
  }

  const query = $("#serviceSearch").value.trim().toLocaleLowerCase(lang);
  if (query) {
    list = list.filter(service => [
      service.name, service.id, service.description && service.description[lang],
      categoryTitle(service.category)
    ].filter(Boolean).join(" ").toLocaleLowerCase(lang).includes(query));
  }
  if ($("#sortSelect").value === "az") {
    list.sort((a, b) => a.name.localeCompare(b.name, lang));
  }
  return list;
}

function createCard(service) {
  const card = document.createElement("article");
  card.className = "service-card";
  card.style.setProperty("--service-accent", /^#[0-9a-f]{6}$/i.test(service.accent || "") ? service.accent : "#9b8cff");

  const top = document.createElement("div");
  top.className = "card-top";
  const icon = document.createElement("span");
  icon.className = "service-icon";
  icon.textContent = service.icon || "✦";
  icon.setAttribute("aria-hidden", "true");
  const categoryLabel = document.createElement("small");
  categoryLabel.className = "service-category";
  categoryLabel.textContent = categoryTitle(service.category);
  top.append(icon, categoryLabel);

  const title = document.createElement("h4");
  title.textContent = service.name;
  const description = document.createElement("p");
  description.textContent = service.description && service.description[lang] || "";

  const actions = document.createElement("div");
  actions.className = "service-actions";
  const href = safeUrl(service.url);
  const open = document.createElement(href ? "a" : "span");
  open.className = "open-service" + (href ? "" : " disabled");
  open.textContent = href ? t("open") + " ↗" : t("noUrl");
  if (href) {
    open.href = href;
    open.target = "_blank";
    open.rel = "noopener noreferrer";
    open.setAttribute("aria-label", t("open") + " " + service.name);
  }

  const favorite = document.createElement("button");
  const isFavorite = favorites.has(service.id);
  favorite.className = "favorite-button" + (isFavorite ? " is-favorite" : "");
  favorite.type = "button";
  favorite.textContent = isFavorite ? "★" : "☆";
  favorite.title = isFavorite ? t("favoriteRemove") : t("favoriteAdd");
  favorite.setAttribute("aria-label", (isFavorite ? t("favoriteRemove") : t("favoriteAdd")) + ": " + service.name);
  favorite.setAttribute("aria-pressed", String(isFavorite));
  favorite.addEventListener("click", () => toggleFavorite(service.id));

  actions.append(open, favorite);
  card.append(top, title, description, actions);
  return card;
}

function renderCategories() {
  const strip = $("#categoryStrip");
  strip.replaceChildren();
  strip.hidden = view !== "all";
  if (strip.hidden) return;

  for (const id of categoryIds) {
    const button = document.createElement("button");
    button.className = "category-chip" + (category === id ? " active" : "");
    button.type = "button";
    button.textContent = categoryTitle(id);
    button.setAttribute("aria-pressed", String(category === id));
    button.addEventListener("click", () => {
      category = id;
      renderCategories();
      render();
    });
    strip.append(button);
  }
}

function render() {
  const list = listServices();
  const isFavorites = view === "favorites";
  $("#favoritesSection").hidden = !isFavorites;
  $("#servicesSection").hidden = isFavorites;

  setText("#servicesHeading", t(crumbs[view] || "allCrumb"));
  setText("#servicesSubtitle", view === "all" ? t("serviceSubtitle") : "");
  setText("#currentCrumb", t(crumbs[view] || "allCrumb"));

  $("#serviceGrid").replaceChildren(...list.map(createCard));
  $("#emptyState").hidden = list.length > 0;
  setText("#servicesCount", String(list.length));

  const saved = services.filter(service => favorites.has(service.id));
  setText("#availableCount", String(services.length));
  setText("#favoriteStat", String(saved.length));
  setText("#favCount", String(saved.length));
  setText("#pinnedCount", String(saved.length));
  $("#pinnedGrid").replaceChildren(...saved.map(createCard));
  $("#favoritesEmpty").hidden = saved.length > 0;

  all(".nav-link").forEach(button => {
    const active = button.dataset.view === view;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
}

function toggleFavorite(id) {
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  storage.set("orbit-favorites", JSON.stringify([...favorites]));
  render();
  notify(lang === "fr" ? "Favoris mis à jour" : "Favorites updated");
}

let toastTimer;
function notify(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("visible"), 2200);
}

function greeting() {
  const hour = new Date().getHours();
  setText("#greeting", t(hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening"));
  setText("#welcomeName", lang === "fr" ? "dans ORBIT" : "to ORBIT");
}

function translate() {
  document.documentElement.lang = lang;
  all("[data-i18n]").forEach(element => { element.textContent = t(element.dataset.i18n); });
  all("[data-i18n-placeholder]").forEach(element => {
    element.placeholder = t(element.dataset.i18nPlaceholder);
  });
  setText("#languageFlag", lang === "fr" ? "🇫🇷" : "🇬🇧");
  setText("#languageCode", lang.toUpperCase());
  $("#sortSelect").setAttribute("aria-label", lang === "fr" ? "Trier les services" : "Sort services");
  $("#serviceSearch").setAttribute("aria-label", t("searchPlaceholder"));
  $("#languageToggle").setAttribute("aria-label", lang === "fr" ? "Switch to English" : "Passer en français");
  $("#themeToggle").setAttribute("aria-label", lang === "fr" ? "Changer de thème" : "Change theme");
  $("#mobileMenu").setAttribute("aria-label", lang === "fr" ? "Ouvrir le menu" : "Open navigation");
  renderCategories();
  render();
  refreshScene();
  greeting();
}

const seasons = ["spring", "summer", "autumn", "winter"];
const periods = ["sunrise", "day", "sunset", "night"];
const sceneLabels = {
  fr:{spring:"Printemps",summer:"Été",autumn:"Automne",winter:"Hiver",sunrise:"Aube",day:"Journée",sunset:"Coucher du soleil",night:"Nuit"},
  en:{spring:"Spring",summer:"Summer",autumn:"Autumn",winter:"Winter",sunrise:"Sunrise",day:"Daytime",sunset:"Sunset",night:"Night"}
};
const sceneEmoji = {sunrise:"🌅",day:"☀",sunset:"🌇",night:"🌌"};
let autoScene = true;
let sceneIndex = 0;
let manualScene = null;
let currentSceneKey = "";
let currentSceneVariant = -1;

function applyScene(season, period, variant) {
  const hero = $("#heroImage");
  const panel = $("#heroPanel");
  const sceneKey = season + "-" + period + "-" + variant;
  if (hero.dataset.scene !== sceneKey) {
    const source = seasonal.sceneSource(variant);
    hero.onerror = () => {
      if (source.image && !hero.dataset.fallbackUsed) {
        hero.dataset.fallbackUsed = "true";
        hero.removeAttribute("srcset");
        hero.removeAttribute("sizes");
        hero.src = "/assets/landscapes/Colorful-Mountains-Landscape-Minimalist.jpg";
        return;
      }
      panel.classList.add("scene-image-failed");
    };
    hero.onload = () => {
      delete hero.dataset.fallbackUsed;
      panel.classList.remove("scene-image-failed");
    };
    if (source.image) {
      const medium = source.image.replace("w=3840", "w=1920");
      const small = source.image.replace("w=3840", "w=1280");
      hero.srcset = small + " 1280w, " + medium + " 1920w, " + source.image + " 3840w";
      hero.sizes = "100vw";
    } else {
      hero.removeAttribute("srcset");
      hero.removeAttribute("sizes");
    }
    hero.src = seasonal.sceneUrl(season, period, variant);
    hero.dataset.scene = sceneKey;
    hero.classList.remove("scene-arrive");
    requestAnimationFrame(() => hero.classList.add("scene-arrive"));
  }
  panel.style.setProperty("--scene-tint", seasonal.sceneTint(season, period));

  const source = seasonal.sceneSource(variant);
  const credit = $("#sceneCredit");
  const hasVerifiedSource = typeof source.source === "string" && /^https:\/\//.test(source.source) && typeof source.author === "string";
  const creditText = hasVerifiedSource
    ? t("photoCredit") + " : " + source.title + " — " + source.author + " · " + source.provider
    : t("photoCredit") + " : " + source.title + " · " + t("localPhotoCredit");
  setText("#sceneCredit", creditText);
  credit.title = creditText;
  credit.setAttribute("aria-label", creditText);
  if (hasVerifiedSource) {
    credit.href = source.source;
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    credit.removeAttribute("aria-disabled");
  } else {
    credit.removeAttribute("href");
    credit.removeAttribute("target");
    credit.removeAttribute("rel");
    credit.setAttribute("aria-disabled", "true");
  }
  setText("#sceneIcon", sceneEmoji[period]);
  setText("#scenePeriod", sceneLabels[lang][period]);
  setText("#sceneSeason", sceneLabels[lang][season]);
  setText("#sceneClock", new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    hour:"2-digit", minute:"2-digit"
  }).format(new Date()));
  setText("#sceneAuto", autoScene ? t("automatic") : t("manual"));
  $("#sceneAuto").setAttribute("aria-pressed", String(autoScene));
  $("#sceneAuto").title = autoScene ? t("sceneAutoEnabled") : t("sceneAutomatic");
  $("#scenePrev").title = t("scenePrevious");
  $("#sceneNext").title = t("sceneNext");
}

function refreshScene(forceRandom = false) {
  if (!seasonal || cfg.seasonalBackgrounds && cfg.seasonalBackgrounds.enabled === false) return;
  const now = new Date();
  const season = seasonal.seasonAt(now, cfg.seasonalBackgrounds && cfg.seasonalBackgrounds.hemisphere || "north");
  const period = seasonal.periodAt(now);
  if (autoScene) {
    manualScene = {season, period};
    sceneIndex = seasons.indexOf(season) * 4 + periods.indexOf(period);
  }
  const chosen = manualScene || {season, period};
  const key = chosen.season + "-" + chosen.period;
  if (forceRandom || key !== currentSceneKey) {
    currentSceneVariant = seasonal.chooseSceneVariant(Math.random, key === currentSceneKey ? currentSceneVariant : -1);
    currentSceneKey = key;
  }
  applyScene(chosen.season, chosen.period, currentSceneVariant);
}

function stepScene(direction) {
  autoScene = false;
  sceneIndex = (sceneIndex + direction + 16) % 16;
  manualScene = {
    season: seasons[Math.floor(sceneIndex / 4)],
    period: periods[sceneIndex % 4]
  };
  currentSceneKey = "";
  refreshScene();
}

function bind() {
  all(".nav-link").forEach(button => button.addEventListener("click", () => {
    view = button.dataset.view;
    category = "all";
    $("#serviceSearch").value = "";
    $("#sidebar").classList.remove("open");
    $("#mobileMenu").setAttribute("aria-expanded", "false");
    renderCategories();
    render();
  }));

  $("#serviceSearch").addEventListener("input", render);
  $("#sortSelect").addEventListener("change", render);
  $("#languageToggle").addEventListener("click", () => {
    lang = lang === "fr" ? "en" : "fr";
    storage.set("orbit-language", lang);
    translate();
    setTheme();
  });
  $("#themeToggle").addEventListener("click", () => {
    theme = theme === "dark" ? "light" : "dark";
    setTheme();
  });
  $("#mobileMenu").addEventListener("click", () => {
    const open = $("#sidebar").classList.toggle("open");
    $("#mobileMenu").setAttribute("aria-expanded", String(open));
  });
  document.addEventListener("click", event => {
    if ($("#sidebar").classList.contains("open") &&
        !$("#sidebar").contains(event.target) &&
        !$("#mobileMenu").contains(event.target)) {
      $("#sidebar").classList.remove("open");
      $("#mobileMenu").setAttribute("aria-expanded", "false");
    }
  });
  $("#sceneAuto").addEventListener("click", () => {
    autoScene = !autoScene;
    if (autoScene) manualScene = null;
    currentSceneKey = "";
    refreshScene(true);
  });
  $("#scenePrev").addEventListener("click", () => stepScene(-1));
  $("#sceneNext").addEventListener("click", () => stepScene(1));
  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      $("#serviceSearch").focus();
    }
    if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) {
      event.preventDefault();
      $("#serviceSearch").focus();
    }
    if (event.key === "Escape") {
      $("#sidebar").classList.remove("open");
      $("#mobileMenu").setAttribute("aria-expanded", "false");
    }
  });
}

function init() {
  setTheme();
  translate();
  bind();
  greeting();
  refreshScene(true);
  setInterval(() => { refreshScene(); greeting(); }, 60000);
  render();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, {once:true});
} else {
  init();
}
})();
