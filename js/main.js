/* Promontory Web Designs — shared site behavior (mobile nav, dropdowns, blog filter, contact form) */
(function () {
  "use strict";

  /* ---------- Mobile nav toggle ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var primaryNav = document.querySelector(".primary-nav");

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", function () {
      var isOpen = document.body.classList.toggle("nav-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }

  /* ---------- Dropdown nav items (About / Services) ---------- */
  var navItems = document.querySelectorAll(".nav-item");

  navItems.forEach(function (item) {
    var trigger = item.querySelector(".nav-link");
    var panel = item.querySelector(".dropdown-panel");
    if (!trigger || !panel) return;

    trigger.addEventListener("click", function (e) {
      // On touch/mobile widths the dropdown is click-to-toggle, not hover.
      if (window.matchMedia("(max-width: 1024px)").matches) {
        e.preventDefault();
        var isOpen = item.classList.toggle("is-open");
        trigger.setAttribute("aria-expanded", String(isOpen));
        navItems.forEach(function (other) {
          if (other !== item) {
            other.classList.remove("is-open");
            var otherTrigger = other.querySelector(".nav-link");
            if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
          }
        });
      }
    });

    trigger.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        item.classList.remove("is-open");
        trigger.setAttribute("aria-expanded", "false");
        trigger.blur();
      }
    });
  });

  document.addEventListener("click", function (e) {
    navItems.forEach(function (item) {
      if (!item.contains(e.target)) {
        item.classList.remove("is-open");
        var trigger = item.querySelector(".nav-link");
        if (trigger) trigger.setAttribute("aria-expanded", "false");
      }
    });
  });

  /* Close mobile nav when a plain link inside it is followed */
  if (primaryNav) {
    primaryNav.querySelectorAll("a.nav-link, .dropdown-panel a").forEach(function (link) {
      link.addEventListener("click", function () {
        document.body.classList.remove("nav-open");
      });
    });
  }

  /* ---------- Blog category filter + search ---------- */
  var blogGrid = document.querySelector("[data-blog-grid]");
  if (blogGrid) {
    var cards = Array.prototype.slice.call(blogGrid.querySelectorAll("[data-category]"));
    var categoryButtons = document.querySelectorAll("[data-filter-category]");
    var searchInput = document.querySelector("[data-blog-search]");
    var emptyState = document.querySelector(".blog-empty");
    var activeCategory = "all";

    function applyFilters() {
      var term = (searchInput && searchInput.value ? searchInput.value : "").trim().toLowerCase();
      var visibleCount = 0;

      cards.forEach(function (card) {
        var matchesCategory = activeCategory === "all" || card.getAttribute("data-category") === activeCategory;
        var haystack = (card.getAttribute("data-title") || card.textContent).toLowerCase();
        var matchesSearch = term === "" || haystack.indexOf(term) !== -1;
        var visible = matchesCategory && matchesSearch;
        card.style.display = visible ? "" : "none";
        if (visible) visibleCount++;
      });

      if (emptyState) emptyState.classList.toggle("is-visible", visibleCount === 0);
    }

    categoryButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        categoryButtons.forEach(function (b) { b.classList.remove("is-active"); });
        btn.classList.add("is-active");
        activeCategory = btn.getAttribute("data-filter-category");
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", applyFilters);
    }
  }

  /* ---------- Contact form (no backend wired yet — see contact.html comment) ---------- */
  var contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    var statusBox = contactForm.querySelector(".form-status");

    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;

      contactForm.querySelectorAll("[required]").forEach(function (field) {
        var wrapper = field.closest(".form-field");
        var fieldValid = field.value.trim() !== "";
        if (field.type === "email" && fieldValid) {
          fieldValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim());
        }
        if (wrapper) wrapper.classList.toggle("has-error", !fieldValid);
        if (!fieldValid) valid = false;
      });

      if (!statusBox) return;

      if (!valid) {
        statusBox.textContent = "Please fill in the required fields before sending.";
        statusBox.classList.remove("is-success");
        statusBox.classList.add("is-visible", "is-error");
        return;
      }

      // NOTE: this form has no backend yet. Wire up Formspree / Netlify Forms /
      // a serverless endpoint here before launch — this just confirms UX for now.
      statusBox.textContent = "Thanks! Your message has been noted — we'll get back to you within one business day.";
      statusBox.classList.remove("is-error");
      statusBox.classList.add("is-visible", "is-success");
      contactForm.reset();
    });
  }
})();
