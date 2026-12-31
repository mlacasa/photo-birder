"use strict";
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const burger = one(".menu");
const nav = one("#nav");
function menu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
  burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
}
burger.addEventListener("click", e => {
  const opening = !nav.classList.contains("open");
  menu(opening);
  if (opening && e.detail === 0) one("a", nav).focus();
});
document.addEventListener("click", event => {
  if (!burger.contains(event.target)) menu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    menu(false);
    burger.focus();
  }
});
one(".top").addEventListener("focusout", event => {
  if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) menu(false);
});

function showLinkedAnswer() {
  const answer = document.getElementById(location.hash.slice(1));
  if (answer?.matches(".faq details")) answer.open = true;
}
showLinkedAnswer();
window.addEventListener("hashchange", showLinkedAnswer);

const viewer = one("#visor");
const bigImage = one("img", viewer);
const photoTools = one(".photo-tools", viewer);

function setPreview(url, description, photo = false) {
  viewer.classList.toggle("photo-mode", photo);
  viewer.setAttribute("aria-label", photo ? "Fotografía completa" : "Captura ampliada");
  if (photoTools) photoTools.hidden = !photo;
  bigImage.src = url;
  bigImage.alt = description;
  one("#caption").textContent = photo ? "© mlacasa" : description;
  one("#open-full").href = url;
}

function swipe(element, advance) {
  let finger;
  element.addEventListener("touchstart", e => {
    finger = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  element.addEventListener("touchend", e => {
    if (!finger) return;
    const dx = finger.clientX - e.changedTouches[0].clientX;
    const dy = finger.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) advance(Math.sign(dx));
    finger = null;
  }, {passive:true});
}

const hero = one(".hero");
if (hero) {
  const birds = all(".scene");
  const photoLink = one("#photo-open");
  const progress = one(".track span");
  progress.style.width = 100 / birds.length + "%";
  one("#number-of-birds").textContent = String(birds.length).padStart(2, "0");
  let current = 0;
  function showPhoto() {
    const active = birds[current];
    setPreview(active.src, active.alt, true);
    one("#photo-name").textContent = active.dataset.species;
    one("#photo-scientific").textContent = active.dataset.scientific;
  }
  function change(delta) {
    current = (current + delta + birds.length) % birds.length;
    birds.forEach((bird, index) => {
      bird.classList.toggle("active", index === current);
      bird.setAttribute("aria-hidden", String(index !== current));
    });
    one("#current").textContent = String(current + 1).padStart(2, "0");
    progress.style.transform = "translateX(" + current * 100 + "%)";
    one("#bird").textContent = birds[current].dataset.species;
    one("#latin").textContent = birds[current].dataset.scientific;
    photoLink.href = birds[current].src;
    if (viewer.open && !photoTools.hidden) showPhoto();
  }
  all("[data-shift]").forEach(b => b.addEventListener("click", () => change(+b.dataset.shift)));
  function arrow(e) {
    if (e.key === "ArrowRight") change(1);
    if (e.key === "ArrowLeft") change(-1);
  }
  one(".carousel").addEventListener("keydown", arrow);
  swipe(hero, change);
  if (typeof viewer.showModal === "function") {
    photoLink.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      showPhoto();
      viewer.showModal();
    });
    all("[data-direction]", viewer).forEach(b => b.addEventListener("click", () => change(+b.dataset.direction)));
    viewer.addEventListener("keydown", e => { if (!photoTools.hidden) arrow(e); });
    swipe(bigImage, delta => { if (!photoTools.hidden) change(delta); });
  }

  const steps = all(".step");
  const views = all(".screens figure");
  function showStep(index) {
    steps.forEach((step, n) => {
      const chosen = n === index;
      step.classList.toggle("chosen", chosen);
      one("button", step).setAttribute("aria-expanded", String(chosen));
      one("p", step).hidden = !chosen;
      views[n].hidden = !chosen;
    });
  }
  steps.forEach((step, n) => one("button", step).addEventListener("click", () => showStep(n)));
  all("[data-go]").forEach(a => a.addEventListener("click", () => showStep(+a.dataset.go)));
  const homeLink = one("a", nav);
  const tourLink = one('a[href="#como-funciona"]', nav);
  function reflectSection() {
    const tour = location.hash === "#como-funciona";
    (tour ? homeLink : tourLink).removeAttribute("aria-current");
    (tour ? tourLink : homeLink).setAttribute("aria-current", tour ? "location" : "page");
  }
  reflectSection();
  window.addEventListener("hashchange", reflectSection);
}
if (typeof viewer.showModal === "function") {
  all("[data-zoom]").forEach(link => link.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setPreview(link.href, one("img", link).alt);
    viewer.showModal();
  }));
  one("button", viewer).addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", e => { if (e.target === viewer) viewer.close(); });
}
function openAnswer() {
  const detail = document.getElementById(location.hash.slice(1));
  if (detail && detail.tagName === "DETAILS") detail.open = true;
}
openAnswer();
window.addEventListener("hashchange", openAnswer);
