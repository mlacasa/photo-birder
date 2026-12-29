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

const hero = one(".hero");
if (hero) {
  const birds = all(".scene");
  let current = 0;
  function change(delta) {
    current = (current + delta + birds.length) % birds.length;
    birds.forEach((bird, index) => {
      bird.classList.toggle("active", index === current);
      bird.setAttribute("aria-hidden", String(index !== current));
    });
    one("#current").textContent = String(current + 1).padStart(2, "0");
    one(".track span").style.transform = "translateX(" + current * 100 + "%)";
    one("#bird").textContent = birds[current].dataset.species;
    one("#latin").textContent = birds[current].dataset.scientific;
  }
  all("[data-shift]").forEach(b => b.addEventListener("click", () => change(+b.dataset.shift)));
  one(".controls").addEventListener("keydown", event => {
    if (event.key === "ArrowRight") change(1);
    if (event.key === "ArrowLeft") change(-1);
  });
  let finger;
  hero.addEventListener("touchstart", e => {
    finger = e.touches.length === 1 ? e.touches[0] : null;
  }, {passive:true});
  hero.addEventListener("touchend", e => {
    if (!finger) return;
    const dx = finger.clientX - e.changedTouches[0].clientX;
    const dy = finger.clientY - e.changedTouches[0].clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) change(Math.sign(dx));
    finger = null;
  }, {passive:true});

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
const viewer = one("#visor");
if (typeof viewer.showModal === "function") {
  const large = one("img", viewer);
  all("[data-zoom]").forEach(link => link.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    large.src = link.href;
    large.alt = one("img", link).alt;
    one("#caption").textContent = large.alt;
    one("#open-full").href = link.href;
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
