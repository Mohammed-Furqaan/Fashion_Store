/**
 * FashionStore — Wishlist Module
 * Exposes window.Wishlist = { toggle(id), has(id), getAll(), syncIcons() }
 * Stores product IDs as a JSON array in sessionStorage under key 'fs_wishlist'
 */
window.Wishlist = (function () {
  "use strict";

  var KEY = "fs_wishlist";

  function getAll() {
    try {
      var raw = sessionStorage.getItem(KEY);
      if (!raw) {
        return [];
      }
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function save(ids) {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(ids));
    } catch (e) {
      /* swallow — private browsing may block sessionStorage */
    }
  }

  function has(id) {
    try {
      var numId = parseInt(id, 10);
      return getAll().indexOf(numId) !== -1;
    } catch (e) {
      return false;
    }
  }

  function toggle(id) {
    try {
      var numId = parseInt(id, 10);
      var ids = getAll();
      var idx = ids.indexOf(numId);
      if (idx === -1) {
        ids.push(numId);
      } else {
        ids.splice(idx, 1);
      }
      save(ids);
      syncIcons();
    } catch (e) {
      /* swallow */
    }
  }

  function syncIcons() {
    try {
      var elements = document.querySelectorAll("[data-wishlist-id]");
      for (var i = 0; i < elements.length; i++) {
        var el = elements[i];
        var id = el.getAttribute("data-wishlist-id");
        var active = has(id);
        el.setAttribute("aria-pressed", active ? "true" : "false");
        if (active) {
          el.classList.add("wishlist-active");
        } else {
          el.classList.remove("wishlist-active");
        }
      }
    } catch (e) {
      /* swallow */
    }
  }

  return {
    toggle: toggle,
    has: has,
    getAll: getAll,
    syncIcons: syncIcons,
  };
})();
