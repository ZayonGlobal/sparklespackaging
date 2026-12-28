"use strict";
const WHATSAPP_NUMBER = "2348065617524";
const openWhatsApp = message => window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");

document.addEventListener("click", event => {
  const trigger = event.target.closest("[data-whatsapp]");
  if (trigger) { event.preventDefault(); openWhatsApp(trigger.dataset.whatsapp); }
});

const nav = document.querySelector(".main-nav");
const toggle = document.querySelector(".menu-toggle");
if (nav && toggle) {
  const close = () => { nav.classList.remove("is-open"); toggle.setAttribute("aria-expanded", "false"); toggle.setAttribute("aria-label", "Open navigation"); };
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("is-open")) { close(); toggle.focus(); } });
  document.addEventListener("click", e => { if (!nav.contains(e.target) && !toggle.contains(e.target)) close(); });
  nav.addEventListener("click", e => { if (e.target.closest("a,button")) close(); });
  window.matchMedia("(min-width: 1051px)").addEventListener("change", close);
}
document.querySelectorAll(".nav-link.is-active").forEach(link => link.setAttribute("aria-current","page"));

const form = document.querySelector("#contact-form");
if (form) {
  let message = "";
  const wrap = document.querySelector("#contact-form-wrap");
  const success = document.querySelector("#contact-success");
  form.addEventListener("submit", event => {
    event.preventDefault();
    const data = new FormData(form);
    message = "Hello Sparkles, I would like to request a packaging quote. Company: " + data.get("company") + ". Requirement: " + data.get("requirement");
    openWhatsApp(message);
    wrap.hidden = true; success.hidden = false;
    document.querySelector("#retry-whatsapp").focus();
  });
  document.querySelector("#retry-whatsapp").addEventListener("click", () => openWhatsApp(message));
  document.querySelector("#edit-brief").addEventListener("click", () => { success.hidden = true; wrap.hidden = false; form.querySelector("input").focus(); });
}

const grid = document.querySelector(".modern-products-grid");
if (grid) {
  const cards = [...grid.querySelectorAll(".modern-product-card")];
  const toolbar = document.createElement("div");
  toolbar.className = "product-toolbar";
  toolbar.innerHTML = '<div class="product-search-wrap"><input class="product-search" type="search" placeholder="Search sacks, pouches, films, labels…" aria-label="Search products"><span class="product-search-count" role="status"></span></div><div class="product-filters" aria-label="Filter by category"></div>';
  const search = toolbar.querySelector("input");
  const count = toolbar.querySelector(".product-search-count");
  const filters = toolbar.querySelector(".product-filters");
  const categories = ["All", ...new Set(cards.map(card => card.querySelector(".product-category").textContent.trim()))];
  let selected = "All";
  const empty = document.createElement("p");
  empty.className = "empty-products"; empty.hidden = true; empty.textContent = "No products match your search. Try another term or choose All.";
  const apply = () => {
    let shown = 0;
    const q = search.value.trim().toLowerCase();
    cards.forEach(card => {
      const match = (selected === "All" || card.querySelector(".product-category").textContent.trim() === selected) && card.textContent.toLowerCase().includes(q);
      card.hidden = !match; if (match) shown++;
    });
    count.textContent = shown + " of " + cards.length;
    empty.hidden = shown > 0;
  };
  categories.forEach(category => {
    const button = document.createElement("button"); button.type = "button"; button.className = "product-filter"; button.textContent = category;
    button.setAttribute("aria-pressed", String(category === selected)); button.classList.toggle("is-active", category === selected);
    button.addEventListener("click", () => {
      selected = category;
      [...filters.children].forEach(item => { const active = item === button; item.classList.toggle("is-active",active); item.setAttribute("aria-pressed", String(active)); });
      apply();
    });
    filters.append(button);
  });
  search.value = new URLSearchParams(location.search).get("q") || "";
  search.addEventListener("input", apply);
  grid.before(toolbar); grid.after(empty); apply();
}

const gallery = document.querySelector("#materials-slideshow");
if (gallery) {
  const slides = [...gallery.querySelectorAll("img")];
  const controls = gallery.querySelector(".media-slideshow-dots");
  const progress = gallery.querySelector(".media-slideshow-progress");
  if (progress) progress.hidden = true;
  const buttons = slides.map((slide, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", "Show " + slide.alt);
    b.addEventListener("click", () => show(i)); controls.append(b); return b;
  });
  function show(i) {
    slides.forEach((slide, j) => { slide.classList.toggle("is-active", i === j); slide.setAttribute("aria-hidden",String(i !== j)); });
    buttons.forEach((button, j) => { button.classList.toggle("is-active",i === j); button.setAttribute("aria-pressed",String(i === j)); });
  }
  show(0);
}

// Play muted video automatically when it is in view. Honor user motion
// preferences, avoid duplicate streams, and load lower videos on demand.
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
const videos = [...document.querySelectorAll("video[data-autoplay-video]")];
const heroVideo = document.querySelector("#hero-video");
const heroToggle = document.querySelector(".hero-motion-toggle");
const visibility = new Map();
const manualPause = new Set();
let heroRequested = false;
function prepare(video) {
  if (!video.getAttribute("src")) video.src = video.dataset.src;
  video.muted = true;
  video.defaultMuted = true;
  video.loop = true;
  video.playsInline = true;
}
function playVideo(video) {
  prepare(video);
  video.play().catch(() => { if (video === heroVideo && heroToggle) updateHeroToggle(); });
}
function updateHeroToggle() {
  if (!heroVideo || !heroToggle) return;
  const playing = !heroVideo.paused;
  heroToggle.setAttribute("aria-label", playing ? "Pause background video" : "Play background video");
  heroToggle.firstElementChild.textContent = playing ? "Ⅱ" : "▶";
}
if (heroVideo && heroToggle) {
  heroToggle.hidden = false;
  heroVideo.addEventListener("playing", () => {
    heroVideo.classList.add("is-playing");
    updateHeroToggle();
  });
  heroVideo.addEventListener("pause", updateHeroToggle);
  heroToggle.addEventListener("click", () => {
    if (heroVideo.paused) { manualPause.delete(heroVideo); heroRequested = true; playVideo(heroVideo); }
    else { manualPause.add(heroVideo); heroRequested = false; heroVideo.pause(); updateHeroToggle(); }
  });
  updateHeroToggle();
}
function syncVideo(video, inView) {
  visibility.set(video, inView);
  const allowMotion = !motion.matches || (video === heroVideo && heroRequested);
  if (!inView || !allowMotion || document.hidden) {
    if (!video.paused) video.pause();
    if (motion.matches && video === heroVideo && !heroRequested) video.classList.remove("is-playing");
    if (inView && video !== heroVideo && !video.getAttribute("src")) prepare(video);
    return;
  }
  if (!manualPause.has(video)) playVideo(video);
}
videos.forEach(video => {
  video.autoplay = !motion.matches;
  if (video !== heroVideo) {
    // Browser controls may be used explicitly; keep manually paused clips paused.
    video.addEventListener("pause", () => {
      if (visibility.get(video) && !document.hidden && !motion.matches) manualPause.add(video);
    });
    video.addEventListener("play", () => manualPause.delete(video));
  }
});
if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(entries => entries.forEach(entry => syncVideo(entry.target, entry.isIntersecting)), {threshold:.12});
  videos.forEach(video => videoObserver.observe(video));
} else {
  videos.forEach(video => syncVideo(video,true));
}
document.addEventListener("visibilitychange", () => videos.forEach(video => syncVideo(video,visibility.get(video))));
motion.addEventListener("change", () => {
  heroRequested = false;
  videos.forEach(video => { video.autoplay = !motion.matches; syncVideo(video, visibility.get(video)); });
});
