(function () {
  "use strict";

  const progress = document.getElementById("progress");
  const nav = document.getElementById("nav");
  const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute("href");
      return id && id.startsWith("#") ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  let ticking = false;
  const fab = document.getElementById("to-top-fab");

  function updateScrollState() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const y = window.scrollY || doc.scrollTop;

    if (progress) {
      progress.style.width = (max > 0 ? Math.min(100, (y / max) * 100) : 0) + "%";
    }

    let active = sections[0] || null;
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 150) {
        active = section;
      } else {
        break;
      }
    }

    if (y + window.innerHeight >= doc.scrollHeight - 4) {
      active = sections[sections.length - 1] || active;
    }

    for (const link of navLinks) {
      const isActive = active && link.getAttribute("href") === "#" + active.id;
      link.classList.toggle("active", Boolean(isActive));
      if (isActive) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    }

    if (fab) {
      fab.classList.toggle("is-visible", y > 700);
    }

    ticking = false;
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateScrollState);
    }
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);

  updateScrollState();

  /* ---------- Mobile table cards ---------- */

  document.querySelectorAll(".table-wrap").forEach(function (wrap) {
    const table = wrap.querySelector("table");
    if (!table) return;

    const headers = Array.from(table.querySelectorAll("thead th")).map(function (th) {
      return th.textContent.replace(/\s+/g, " ").trim();
    });
    if (headers.length < 2) return;

    table.classList.add("table-stack");
    wrap.classList.add("is-stacked");

    table.querySelectorAll("tbody tr").forEach(function (row) {
      Array.from(row.children).forEach(function (cell, index) {
        if (cell.tagName === "TD" && headers[index] && !cell.hasAttribute("data-label")) {
          cell.setAttribute("data-label", headers[index]);
        }
      });
    });
  });

  /* ---------- Mobile menu ---------- */

  const rail = document.querySelector(".rail");
  const menuToggle = document.getElementById("menu-toggle");
  const menuScrim = document.getElementById("menu-scrim");

  function closeMenu(returnFocus) {
    if (!rail || !menuToggle || !rail.classList.contains("menu-open")) return;
    rail.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    document.body.classList.remove("menu-open");
    if (menuScrim) menuScrim.hidden = true;
    if (returnFocus) menuToggle.focus();
  }

  function openMenu() {
    if (!rail || !menuToggle || !menuScrim) return;
    rail.classList.add("menu-open");
    menuToggle.setAttribute("aria-expanded", "true");
    document.body.classList.add("menu-open");
    menuScrim.hidden = false;
    const firstLink = nav && nav.querySelector("a");
    if (firstLink) firstLink.focus();
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      if (rail && rail.classList.contains("menu-open")) {
        closeMenu(true);
      } else {
        openMenu();
      }
    });
  }

  if (menuScrim) {
    menuScrim.addEventListener("click", function () {
      closeMenu(true);
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener("click", function () {
      closeMenu(false);
    });
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 980) closeMenu(false);
  });

  /* ---------- Lightbox ---------- */

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");
  let lastFocus = null;

  function openLightbox(button) {
    if (!lightbox || !lightboxImg || !lightboxCaption) return;
    const src = button.getAttribute("data-img");
    if (!src) return;

    const innerImg = button.querySelector("img");
    lightboxImg.src = src;
    lightboxImg.alt = innerImg ? innerImg.alt : "";
    lightboxCaption.textContent = button.getAttribute("data-caption") || "";
    lastFocus = button;
    lightbox.hidden = false;
    document.body.classList.add("is-locked");
    if (lightboxClose) lightboxClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.removeAttribute("src");
    lightboxImg.alt = "";
    lightboxCaption.textContent = "";
    document.body.classList.remove("is-locked");
    if (lastFocus && typeof lastFocus.focus === "function") {
      lastFocus.focus();
    }
    lastFocus = null;
  }

  document.addEventListener("click", function (event) {
    const opener = event.target.closest(".plate-open");
    if (opener) {
      event.preventDefault();
      openLightbox(opener);
    }
  });

  if (lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
  }

  if (lightbox) {
    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (rail && rail.classList.contains("menu-open")) {
        closeMenu(true);
        return;
      }
      closeLightbox();
      return;
    }
    if (!lightbox || lightbox.hidden) return;
    if (event.key === "Tab") {
      event.preventDefault();
      if (lightboxClose) lightboxClose.focus();
    }
  });

  /* ---------- Details: add a small affordance ---------- */

  const details = document.querySelectorAll("details");
  details.forEach(function (item) {
    item.addEventListener("toggle", function () {
      if (item.open) {
        item.setAttribute("data-open", "true");
      } else {
        item.removeAttribute("data-open");
      }
    });
  });

  /* ---------- Print / PDF ---------- */

  document.querySelectorAll("[data-print]").forEach(function (button) {
    button.addEventListener("click", function () {
      closeMenu(false);
      window.print();
    });
  });

  window.addEventListener("beforeprint", function () {
    details.forEach(function (item) {
      item.open = true;
    });
  });
})();
