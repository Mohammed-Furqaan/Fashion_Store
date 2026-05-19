/**
 * FashionStore — SmartImage Module (Optimised)
 *
 * Optimisations:
 *  1. In-memory URL cache — same URL never fetched twice per session
 *  2. sessionStorage cache — URLs persist across page navigations
 *  3. IntersectionObserver — images only load when entering viewport
 *  4. First 4 images load eagerly (above the fold)
 *  5. Smaller image size (w=400) for faster initial load
 *  6. Preconnect hints added dynamically for Pexels CDN
 *  7. SVG placeholder shown instantly — no blank space while loading
 */
window.SmartImage = (function () {
  "use strict";

  // ── Cache ──────────────────────────────────────────────────────────────────
  var memCache = {}; // in-memory: survives JS lifetime
  var CACHE_KEY = "fs_img_cache";

  function readStorageCache() {
    try {
      var raw = sessionStorage.getItem(CACHE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function writeStorageCache(cache) {
    try {
      sessionStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (e) {
      /* swallow */
    }
  }

  function getCached(key) {
    if (memCache[key]) return memCache[key];
    var sc = readStorageCache();
    if (sc[key]) {
      memCache[key] = sc[key];
      return sc[key];
    }
    return null;
  }

  function setCached(key, url) {
    memCache[key] = url;
    var sc = readStorageCache();
    sc[key] = url;
    // Keep cache small — max 50 entries
    var keys = Object.keys(sc);
    if (keys.length > 50) {
      delete sc[keys[0]];
    }
    writeStorageCache(sc);
  }

  // ── Category fallback images (smaller size = faster) ──────────────────────
  var CATEGORY_IMAGES = {
    men: "https://images.pexels.com/photos/1043474/pexels-photo-1043474.jpeg?auto=compress&cs=tinysrgb&w=400",
    women:
      "https://images.pexels.com/photos/1536619/pexels-photo-1536619.jpeg?auto=compress&cs=tinysrgb&w=400",
    kids: "https://images.pexels.com/photos/35537/child-children-girl-happy.jpg?auto=compress&cs=tinysrgb&w=400",
    accessories:
      "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=400",
    footwear:
      "https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg?auto=compress&cs=tinysrgb&w=400",
    watches:
      "https://images.pexels.com/photos/190819/pexels-photo-190819.jpeg?auto=compress&cs=tinysrgb&w=400",
    default:
      "https://images.pexels.com/photos/934070/pexels-photo-934070.jpeg?auto=compress&cs=tinysrgb&w=400",
  };

  // Instant SVG placeholder — shown while real image loads
  var SVG_PLACEHOLDER =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='533' viewBox='0 0 400 533'%3E%3Crect width='400' height='533' fill='%23f0f0f0'/%3E%3C/svg%3E";

  function getCategoryImage(category) {
    var key = (category || "").toLowerCase().trim();
    return CATEGORY_IMAGES[key] || CATEGORY_IMAGES["default"];
  }

  // ── Add preconnect for Pexels CDN (speeds up first request) ───────────────
  function addPreconnect() {
    try {
      if (document.querySelector('link[href*="pexels.com"]')) return;
      var link = document.createElement("link");
      link.rel = "preconnect";
      link.href = "https://images.pexels.com";
      link.crossOrigin = "anonymous";
      document.head.appendChild(link);
    } catch (e) {
      /* swallow */
    }
  }

  // ── Core load function ─────────────────────────────────────────────────────
  function onLoadSuccess(imgEl) {
    try {
      imgEl.classList.remove("skeleton");
      imgEl.classList.add("loaded");
    } catch (e) {
      /* swallow */
    }
  }

  function load(imgEl) {
    try {
      if (!imgEl) return;

      var dataSrc = imgEl.getAttribute("data-src") || "";
      var category = imgEl.getAttribute("data-category") || "";
      var cacheKey = dataSrc || "cat:" + category;

      // Show SVG placeholder immediately — no blank space
      if (!imgEl.src || imgEl.src === window.location.href) {
        imgEl.src = SVG_PLACEHOLDER;
      }
      imgEl.classList.add("skeleton");

      // Check cache first — instant display
      var cached = getCached(cacheKey);
      if (cached) {
        imgEl.src = cached;
        onLoadSuccess(imgEl);
        return;
      }

      var categoryImg = getCategoryImage(category);

      function useSvg() {
        imgEl.onerror = null;
        imgEl.src = SVG_PLACEHOLDER;
        onLoadSuccess(imgEl);
      }

      function useCategoryImage() {
        var catCached = getCached("cat:" + category);
        if (catCached) {
          imgEl.src = catCached;
          onLoadSuccess(imgEl);
          return;
        }
        imgEl.onerror = function () {
          imgEl.onerror = null;
          useSvg();
        };
        imgEl.onload = function () {
          setCached("cat:" + category, categoryImg);
          onLoadSuccess(imgEl);
        };
        imgEl.src = categoryImg;
      }

      if (dataSrc && dataSrc.trim() !== "") {
        imgEl.onerror = function () {
          imgEl.onerror = null;
          useCategoryImage();
        };
        imgEl.onload = function () {
          setCached(cacheKey, dataSrc);
          onLoadSuccess(imgEl);
        };
        imgEl.src = dataSrc;
      } else {
        useCategoryImage();
      }
    } catch (e) {
      /* swallow */
    }
  }

  // ── IntersectionObserver — lazy load off-screen images ────────────────────
  var observer = null;

  function createObserver() {
    if (!("IntersectionObserver" in window)) return null;
    return new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            load(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      {
        rootMargin: "200px 0px", // start loading 200px before entering viewport
        threshold: 0,
      },
    );
  }

  function init() {
    try {
      addPreconnect();
      observer = createObserver();

      var images = document.querySelectorAll("img[data-smart-image]");
      for (var i = 0; i < images.length; i++) {
        var img = images[i];

        // First 4 images: load immediately (above the fold)
        if (i < 4) {
          img.setAttribute("loading", "eager");
          load(img);
        } else if (observer) {
          // Others: observe and load when near viewport
          img.setAttribute("loading", "lazy");
          img.src = SVG_PLACEHOLDER; // show placeholder instantly
          img.classList.add("skeleton");
          observer.observe(img);
        } else {
          // Fallback if IntersectionObserver not supported
          img.setAttribute("loading", "lazy");
          load(img);
        }
      }
    } catch (e) {
      /* swallow */
    }
  }

  return { load: load, init: init };
})();
