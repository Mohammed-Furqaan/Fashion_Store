/**
 * FashionStore — Global JavaScript
 * Handles: navbar scroll effect, hamburger toggle, active link detection,
 *          scroll-to-top button, SmartImage init, Wishlist sync
 */
(function () {
  "use strict";

  /* ------------------------------------------------------------------
     Navbar scroll effect
     Adds .navbar--scrolled when scrollY > 10
  ------------------------------------------------------------------ */
  function initNavbarScroll() {
    try {
      var navbar = document.getElementById("main-navbar");
      if (!navbar) {
        return;
      }

      function onScroll() {
        try {
          if (window.scrollY > 10) {
            navbar.classList.add("navbar--scrolled");
          } else {
            navbar.classList.remove("navbar--scrolled");
          }
        } catch (e) {
          /* swallow */
        }
      }

      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll(); // run once on load
    } catch (e) {
      /* swallow */
    }
  }

  /* ------------------------------------------------------------------
     Hamburger / mobile drawer toggle
  ------------------------------------------------------------------ */
  function initHamburger() {
    try {
      var hamburger = document.getElementById("navbar-hamburger");
      var drawer = document.getElementById("navbar-drawer");
      var drawerClose = document.getElementById("navbar-drawer-close");
      var overlay = document.getElementById("navbar-drawer-overlay");

      if (!hamburger || !drawer) {
        return;
      }

      function openDrawer() {
        try {
          drawer.classList.add("navbar__drawer--open");
          hamburger.setAttribute("aria-expanded", "true");
          document.body.style.overflow = "hidden";
        } catch (e) {
          /* swallow */
        }
      }

      function closeDrawer() {
        try {
          drawer.classList.remove("navbar__drawer--open");
          hamburger.setAttribute("aria-expanded", "false");
          document.body.style.overflow = "";
        } catch (e) {
          /* swallow */
        }
      }

      hamburger.addEventListener("click", function () {
        try {
          var isOpen = drawer.classList.contains("navbar__drawer--open");
          if (isOpen) {
            closeDrawer();
          } else {
            openDrawer();
          }
        } catch (e) {
          /* swallow */
        }
      });

      if (drawerClose) {
        drawerClose.addEventListener("click", closeDrawer);
      }

      if (overlay) {
        overlay.addEventListener("click", closeDrawer);
      }

      // Close drawer on Escape key
      document.addEventListener("keydown", function (e) {
        try {
          if (
            e.key === "Escape" &&
            drawer.classList.contains("navbar__drawer--open")
          ) {
            closeDrawer();
            hamburger.focus();
          }
        } catch (e2) {
          /* swallow */
        }
      });
    } catch (e) {
      /* swallow */
    }
  }

  /* ------------------------------------------------------------------
     Active link detection
     Marks the nav link whose href matches window.location.pathname
  ------------------------------------------------------------------ */
  function initActiveLinks() {
    try {
      var pathname = window.location.pathname;

      // Desktop nav links
      var navLinks = document.querySelectorAll("[data-nav-link]");
      for (var i = 0; i < navLinks.length; i++) {
        try {
          var link = navLinks[i];
          var href = link.getAttribute("href") || "";
          // Extract the path portion of the href (strip context path prefix)
          var linkPath = href;
          try {
            linkPath = new URL(href, window.location.origin).pathname;
          } catch (urlErr) {
            /* swallow — use href as-is */
          }

          if (
            pathname === linkPath ||
            (linkPath !== "/" && pathname.startsWith(linkPath))
          ) {
            link.classList.add("navbar__link--active");
          } else {
            link.classList.remove("navbar__link--active");
          }
        } catch (e) {
          /* swallow */
        }
      }

      // Drawer links
      var drawerLinks = document.querySelectorAll("[data-drawer-link]");
      for (var j = 0; j < drawerLinks.length; j++) {
        try {
          var dLink = drawerLinks[j];
          var dHref = dLink.getAttribute("href") || "";
          var dPath = dHref;
          try {
            dPath = new URL(dHref, window.location.origin).pathname;
          } catch (urlErr) {
            /* swallow */
          }

          if (
            pathname === dPath ||
            (dPath !== "/" && pathname.startsWith(dPath))
          ) {
            dLink.classList.add("navbar__drawer-link--active");
          } else {
            dLink.classList.remove("navbar__drawer-link--active");
          }
        } catch (e) {
          /* swallow */
        }
      }
    } catch (e) {
      /* swallow */
    }
  }

  /* ------------------------------------------------------------------
     Scroll-to-top button
     Shows when scrollY > 300, smooth-scrolls to top on click
  ------------------------------------------------------------------ */
  function initScrollToTop() {
    try {
      var btn = document.getElementById("scroll-to-top");
      if (!btn) {
        return;
      }

      function onScroll() {
        try {
          if (window.scrollY > 300) {
            btn.classList.add("visible");
          } else {
            btn.classList.remove("visible");
          }
        } catch (e) {
          /* swallow */
        }
      }

      btn.addEventListener("click", function () {
        try {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (e) {
          /* swallow */
        }
      });

      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll(); // run once on load
    } catch (e) {
      /* swallow */
    }
  }

  /* ------------------------------------------------------------------
     DOMContentLoaded — initialise everything
  ------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    try {
      initNavbarScroll();
      initHamburger();
      initActiveLinks();
      initScrollToTop();

      // Initialise SmartImage for all [data-smart-image] elements
      if (window.SmartImage && typeof window.SmartImage.init === "function") {
        window.SmartImage.init();
      }

      // Sync wishlist icons to reflect sessionStorage state
      if (window.Wishlist && typeof window.Wishlist.syncIcons === "function") {
        window.Wishlist.syncIcons();
      }
    } catch (e) {
      /* swallow */
    }
  });
})();
