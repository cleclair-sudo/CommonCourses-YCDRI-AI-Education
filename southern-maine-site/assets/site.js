"use strict";

const header = document.querySelector(".site-header");
const menuBtn = document.querySelector(".menu-toggle");
const menu = document.querySelector("#main-menu");
const mobile = window.matchMedia("(max-width: 1199px)");
const programs = document.querySelector(".program-dropdown");

function closeMenu(restoreFocus = false) {
  header.classList.remove("menu-open");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.querySelector(".menu-label").textContent = "Menu";
  programs.open = false;
  if (restoreFocus) menuBtn.focus();
}

// Keep navigation visible without scripts; only opt into the collapsible menu once its controls are wired.
menuBtn.addEventListener("click", () => {
  const open = menuBtn.getAttribute("aria-expanded") !== "true";
  header.classList.toggle("menu-open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.querySelector(".menu-label").textContent = open ? "Close" : "Menu";
});

menu.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest("a");
  if (!link || !mobile.matches) return;
  closeMenu();

  // Move focus out of the now-hidden menu when following an in-page link.
  if (!link.hash || link.origin !== window.location.origin || link.pathname !== window.location.pathname) return;
  const section = document.getElementById(link.hash.slice(1));
  if (!section) return;
  section.setAttribute("tabindex", "-1");
  section.focus({ preventScroll: true });
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (programs.open) {
    programs.open = false;
    programs.querySelector("summary").focus();
    return;
  }
  if (header.classList.contains("menu-open")) closeMenu(true);
});

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Node)) return;
  if (!programs.contains(event.target)) programs.open = false;
  if (header.contains(event.target)) return;
  if (header.classList.contains("menu-open")) closeMenu(true);
});

function updateMenuSize() {
  menuBtn.hidden = !mobile.matches;
  closeMenu();
}

mobile.addEventListener("change", updateMenuSize);
header.classList.add("js-menu");
updateMenuSize();

const backToTop = document.querySelector(".back-to-top");
let scrollQueued = false;

function updateScroll() {
  header.classList.toggle("scrolled", window.scrollY > 15);
  backToTop.hidden = window.scrollY < 650;
  scrollQueued = false;
}

window.addEventListener("scroll", () => {
  if (scrollQueued) return;
  scrollQueued = true;
  window.requestAnimationFrame(updateScroll);
}, { passive: true });
updateScroll();

// The filter reads the HTML, so changing a service never requires updating a second list in JavaScript.
const searchWrap = document.querySelector(".service-search");
const search = document.querySelector("#service-search");
const services = [...document.querySelectorAll(".service-list li")];
const count = document.querySelector("#service-count");
const empty = document.querySelector(".search-empty");

function filterServices() {
  const term = search.value.trim().toLocaleLowerCase();
  let matches = 0;
  services.forEach((service) => {
    const found = service.textContent.toLocaleLowerCase().includes(term);
    service.hidden = !found;
    if (found) matches += 1;
  });
  count.textContent = `${matches} of ${services.length} services shown`;
  empty.hidden = matches > 0;
}

if (search) {
  search.addEventListener("input", filterServices);
  searchWrap.hidden = false;
  filterServices();
}

document.querySelector("#year").textContent = String(new Date().getFullYear());

if ("IntersectionObserver" in window) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!reduceMotion.matches) {
    const reveals = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("reveal-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.15 });
    document.querySelectorAll("[data-reveal]").forEach((card) => reveals.observe(card));
  }
}
