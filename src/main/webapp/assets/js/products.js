/**
 * FashionStore — Products Page JavaScript
 * Client-side filtering, sorting, pagination, quick view, wishlist, add-to-cart.
 */
(function () {
  "use strict";

  // Context path injected by JSP — e.g. "/FashionStore"
  var CTX =
    (typeof APP_CONTEXT !== "undefined" ? APP_CONTEXT : "") || "/FashionStore";

  // ---------------------------------------------------------------------------
  // State
  // ---------------------------------------------------------------------------
  var state = {
    query: "",
    categoryIds: [],
    minPrice: null,
    maxPrice: null,
    sizes: [],
    colors: [],
    sort: "newest",
    page: 1,
  };

  var allProducts = [];
  var PAGE_SIZE = 24;

  // ---------------------------------------------------------------------------
  // Pure functions (exported for testing)
  // ---------------------------------------------------------------------------

  /**
   * Filter products by search query (case-insensitive match on name OR brand).
   * @param {Array} products
   * @param {string} query
   * @returns {Array}
   */
  function filterBySearch(products, query) {
    if (!query || query.trim() === "") return products.slice();
    var q = query.trim().toLowerCase();
    return products.filter(function (p) {
      var name = (p.name || "").toLowerCase();
      var brand = (p.brand || "").toLowerCase();
      return name.indexOf(q) !== -1 || brand.indexOf(q) !== -1;
    });
  }

  /**
   * Sort products by the given sort key.
   * @param {Array} products
   * @param {string} sort  'newest' | 'price-asc' | 'price-desc' | 'popularity' | 'best-rated'
   * @returns {Array} new sorted array (does not mutate input)
   */
  function sortProducts(products, sort) {
    var arr = products.slice();
    switch (sort) {
      case "price-asc":
        arr.sort(function (a, b) {
          return (a.lowestPrice || 0) - (b.lowestPrice || 0);
        });
        break;
      case "price-desc":
        arr.sort(function (a, b) {
          return (b.lowestPrice || 0) - (a.lowestPrice || 0);
        });
        break;
      case "newest":
        arr.sort(function (a, b) {
          var da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          var db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return db - da;
        });
        break;
      case "popularity":
        // Use productId descending as a proxy for popularity
        arr.sort(function (a, b) {
          return (b.productId || 0) - (a.productId || 0);
        });
        break;
      case "best-rated":
        // Static ordering — no rating data; keep original order
        break;
      default:
        break;
    }
    return arr;
  }

  /**
   * Returns HTML string for price display.
   * Shows strikethrough original price + discounted price if discountPercent > 0.
   * @param {number} price
   * @param {number} discountPercent
   * @returns {string}
   */
  function renderPriceHtml(price, discountPercent) {
    var p = Number(price) || 0;
    var d = Number(discountPercent) || 0;
    if (d > 0) {
      var discounted = p * (1 - d / 100);
      return (
        '<span class="price-original">\u20b9' +
        p.toFixed(2) +
        "</span>" +
        '<span class="price-discounted">\u20b9' +
        discounted.toFixed(2) +
        "</span>"
      );
    }
    return '<span class="price-current">\u20b9' + p.toFixed(2) + "</span>";
  }

  /**
   * Apply all active filters and re-render.
   */
  function applyFilters() {
    var filtered = filterBySearch(allProducts, state.query);

    // Category filter
    if (state.categoryIds.length > 0) {
      filtered = filtered.filter(function (p) {
        return state.categoryIds.indexOf(p.categoryId) !== -1;
      });
    }

    // Price filter
    if (state.minPrice !== null) {
      filtered = filtered.filter(function (p) {
        return (p.lowestPrice || 0) >= state.minPrice;
      });
    }
    if (state.maxPrice !== null) {
      filtered = filtered.filter(function (p) {
        return (p.lowestPrice || 0) <= state.maxPrice;
      });
    }

    // Sort
    filtered = sortProducts(filtered, state.sort);

    // Reset to page 1 when filters change
    state.page = 1;

    renderPage(filtered, state.page);
    updateCount(Math.min(PAGE_SIZE, filtered.length), filtered.length);
    updatePagination(filtered.length);

    // Store filtered list for pagination
    state._filtered = filtered;
  }

  /**
   * Render a page of products into #product-grid.
   * @param {Array} filtered
   * @param {number} page  1-based
   */
  function renderPage(filtered, page) {
    var grid = document.getElementById("product-grid");
    if (!grid) return;

    var start = (page - 1) * PAGE_SIZE;
    var slice = filtered.slice(start, start + PAGE_SIZE);

    if (slice.length === 0) {
      grid.innerHTML = "";
      showEmptyState(true);
      return;
    }

    showEmptyState(false);

    var html = "";
    for (var i = 0; i < slice.length; i++) {
      html += buildProductCardHtml(slice[i]);
    }
    grid.innerHTML = html;

    // Initialise SmartImage for newly rendered cards
    if (window.SmartImage) {
      window.SmartImage.init();
    }

    // Sync wishlist icons
    if (window.Wishlist) {
      window.Wishlist.syncIcons();
    }
  }

  /**
   * Build HTML for a single product card.
   * @param {Object} p  product object
   * @returns {string}
   */
  function buildProductCardHtml(p) {
    var discountBadge = "";
    if (p.discountPercent > 0) {
      discountBadge =
        '<span class="product-card__badge">' +
        Math.round(p.discountPercent) +
        "% OFF</span>";
    }

    var priceHtml = renderPriceHtml(p.lowestPrice || 0, p.discountPercent || 0);
    var category = (p.categoryName || "fashion").toLowerCase();

    // Use CTX (injected by JSP) for correct context-path-aware URLs
    var detailUrl = CTX + "/product-details?id=" + p.productId;
    var addToCartUrl = CTX + "/add-to-cart";

    return (
      '<article class="product-card" data-product-id="' +
      p.productId +
      '">' +
      '<div class="product-card__image-wrap">' +
      discountBadge +
      '<img class="product-card__image skeleton" src="" alt="' +
      escapeHtml(p.name || "") +
      '"' +
      ' data-smart-image data-src="' +
      escapeHtml(p.imageUrl || "") +
      '"' +
      ' data-category="' +
      escapeHtml(category) +
      '"' +
      ' data-product-name="' +
      escapeHtml(p.name || "Product") +
      '" loading="lazy">' +
      '<button class="product-card__wishlist" data-wishlist-id="' +
      p.productId +
      '"' +
      ' aria-pressed="false" aria-label="Add ' +
      escapeHtml(p.name || "") +
      ' to wishlist">' +
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="pointer-events:none"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>' +
      "</button>" +
      '<button class="product-card__quickview" data-product-id="' +
      p.productId +
      '"' +
      ' aria-label="Quick view ' +
      escapeHtml(p.name || "") +
      '">Quick View</button>' +
      "</div>" +
      '<div class="product-card__info">' +
      '<p class="product-card__brand">' +
      escapeHtml(p.brand || "") +
      "</p>" +
      '<h3 class="product-card__name"><a href="' +
      escapeHtml(detailUrl) +
      '">' +
      escapeHtml(p.name || "") +
      "</a></h3>" +
      '<div class="product-card__price">' +
      priceHtml +
      "</div>" +
      '<form class="product-card__cart-form" method="post" action="' +
      escapeHtml(addToCartUrl) +
      '">' +
      '<input type="hidden" name="variantId" value="' +
      (p.defaultVariantId || "") +
      '">' +
      '<input type="hidden" name="quantity" value="1">' +
      '<button type="submit" class="btn btn--primary product-card__add-btn">Add to Cart</button>' +
      "</form>" +
      "</div>" +
      "</article>"
    );
  }

  /**
   * Update the product count display.
   * @param {number} shown
   * @param {number} total
   */
  function updateCount(shown, total) {
    var el = document.getElementById("product-count");
    if (!el) return;
    if (total === 0) {
      el.textContent = "0";
    } else {
      el.textContent = shown + (shown < total ? " of " + total : "");
    }
  }

  /**
   * Reset all filters to default state and re-render.
   */
  function clearFilters() {
    state.query = "";
    state.categoryIds = [];
    state.minPrice = null;
    state.maxPrice = null;
    state.sizes = [];
    state.colors = [];
    state.sort = "newest";
    state.page = 1;

    // Reset UI controls
    try {
      var searchInput = document.getElementById("product-search");
      if (searchInput) searchInput.value = "";

      var sortSelect = document.getElementById("sort-select");
      if (sortSelect) sortSelect.value = "newest";

      var priceMin = document.getElementById("price-min");
      if (priceMin) priceMin.value = "";
      var priceMax = document.getElementById("price-max");
      if (priceMax) priceMax.value = "";

      document.querySelectorAll(".category-filter").forEach(function (cb) {
        cb.checked = false;
      });
      document
        .querySelectorAll(".category-filter-drawer")
        .forEach(function (cb) {
          cb.checked = false;
        });
      document
        .querySelectorAll(".size-chip, .size-chip-drawer")
        .forEach(function (btn) {
          btn.classList.remove("active");
          btn.setAttribute("aria-pressed", "false");
        });
      document
        .querySelectorAll(".color-chip, .color-chip-drawer")
        .forEach(function (btn) {
          btn.classList.remove("active");
          btn.setAttribute("aria-pressed", "false");
        });
    } catch (e) {
      /* swallow */
    }

    applyFilters();
  }

  // ---------------------------------------------------------------------------
  // Pagination helpers
  // ---------------------------------------------------------------------------

  function updatePagination(totalFiltered) {
    var nav = document.getElementById("pagination");
    if (!nav) return;

    var totalPages = Math.ceil(totalFiltered / PAGE_SIZE);

    if (totalPages <= 1) {
      nav.hidden = true;
      return;
    }

    nav.hidden = false;
    var info = document.getElementById("pagination-info");
    if (info) info.textContent = "Page " + state.page + " of " + totalPages;

    var prevBtn = document.getElementById("pagination-prev");
    var nextBtn = document.getElementById("pagination-next");
    if (prevBtn) prevBtn.disabled = state.page <= 1;
    if (nextBtn) nextBtn.disabled = state.page >= totalPages;
  }

  // ---------------------------------------------------------------------------
  // Empty state
  // ---------------------------------------------------------------------------

  function showEmptyState(show) {
    var emptyEl = document.getElementById("empty-state");
    if (emptyEl) emptyEl.hidden = !show;
  }

  // ---------------------------------------------------------------------------
  // Quick View modal
  // ---------------------------------------------------------------------------

  function openQuickView(productId) {
    var product = null;
    for (var i = 0; i < allProducts.length; i++) {
      if (allProducts[i].productId === productId) {
        product = allProducts[i];
        break;
      }
    }
    if (!product) return;

    try {
      var modal = document.getElementById("quick-view-modal");
      if (!modal) return;

      var img = document.getElementById("qv-image");
      var brand = document.getElementById("qv-brand");
      var name = document.getElementById("qv-name");
      var price = document.getElementById("qv-price");
      var detailsLink = document.getElementById("qv-details-link");

      if (img) {
        img.src = "";
        img.alt = product.name || "";
        img.setAttribute("data-src", product.imageUrl || "");
        img.setAttribute(
          "data-category",
          (product.categoryName || "fashion").toLowerCase(),
        );
        img.setAttribute("data-product-name", product.name || "Product");
        img.classList.add("skeleton");
        img.classList.remove("loaded");
        if (window.SmartImage) window.SmartImage.load(img);
      }
      if (brand) brand.textContent = product.brand || "";
      if (name) name.textContent = product.name || "";
      if (price)
        price.innerHTML = renderPriceHtml(
          product.lowestPrice || 0,
          product.discountPercent || 0,
        );
      if (detailsLink)
        detailsLink.href = CTX + "/product-details?id=" + product.productId;

      // Set variantId and correct action URL for Quick View add-to-cart
      var qvVariantId = document.getElementById("qv-variant-id");
      if (qvVariantId) qvVariantId.value = product.defaultVariantId || "";
      var qvForm = document.getElementById("qv-cart-form");
      if (qvForm) qvForm.action = CTX + "/add-to-cart";

      modal.hidden = false;
      modal.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";

      // Focus the close button for accessibility
      var closeBtn = document.getElementById("qv-close");
      if (closeBtn) closeBtn.focus();
    } catch (e) {
      /* swallow */
    }
  }

  function closeQuickView() {
    try {
      var modal = document.getElementById("quick-view-modal");
      if (modal) {
        modal.hidden = true;
        modal.setAttribute("aria-hidden", "true");
      }
      document.body.style.overflow = "";
    } catch (e) {
      /* swallow */
    }
  }

  // ---------------------------------------------------------------------------
  // Mobile filter drawer
  // ---------------------------------------------------------------------------

  function openFilterDrawer() {
    try {
      var drawer = document.getElementById("filter-drawer");
      var overlay = document.getElementById("filter-overlay");
      var toggleBtn = document.getElementById("filter-toggle-btn");
      if (drawer) {
        drawer.classList.add("filter-drawer--open");
        drawer.setAttribute("aria-hidden", "false");
      }
      if (overlay) {
        overlay.classList.add("filter-overlay--visible");
        overlay.setAttribute("aria-hidden", "false");
      }
      if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "true");
      document.body.style.overflow = "hidden";
    } catch (e) {
      /* swallow */
    }
  }

  function closeFilterDrawer() {
    try {
      var drawer = document.getElementById("filter-drawer");
      var overlay = document.getElementById("filter-overlay");
      var toggleBtn = document.getElementById("filter-toggle-btn");
      if (drawer) {
        drawer.classList.remove("filter-drawer--open");
        drawer.setAttribute("aria-hidden", "true");
      }
      if (overlay) {
        overlay.classList.remove("filter-overlay--visible");
        overlay.setAttribute("aria-hidden", "true");
      }
      if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    } catch (e) {
      /* swallow */
    }
  }

  // ---------------------------------------------------------------------------
  // Add to cart via fetch
  // ---------------------------------------------------------------------------

  function handleAddToCart(form) {
    try {
      var variantId = form.querySelector('[name="variantId"]').value;
      var quantity = form.querySelector('[name="quantity"]').value || "1";
      var action = form.getAttribute("action") || "/add-to-cart";

      var body = new URLSearchParams();
      body.append("variantId", variantId);
      body.append("quantity", quantity);

      fetch(action, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body.toString(),
      })
        .then(function (res) {
          if (res.ok || res.redirected) {
            if (window.Toast) window.Toast.show("Added to cart!", "success");
          } else {
            if (window.Toast)
              window.Toast.show(
                "Could not add to cart. Please try again.",
                "error",
              );
          }
        })
        .catch(function () {
          if (window.Toast)
            window.Toast.show(
              "Could not add to cart. Please try again.",
              "error",
            );
        });
    } catch (e) {
      /* swallow */
    }
  }

  // ---------------------------------------------------------------------------
  // Utility
  // ---------------------------------------------------------------------------

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ---------------------------------------------------------------------------
  // Export for testing
  // ---------------------------------------------------------------------------

  if (typeof window !== "undefined") {
    window._filterBySearch = filterBySearch;
    window._sortProducts = sortProducts;
    window._renderPriceHtml = renderPriceHtml;
    window._clearFilters = clearFilters;
    window._renderPage = renderPage;
    window._applyFilters = applyFilters;
    window._updateCount = updateCount;
    window._buildProductCardHtml = buildProductCardHtml;
    window._getState = function () {
      return state;
    };
    window._getAllProducts = function () {
      return allProducts;
    };
    window._setAllProducts = function (arr) {
      allProducts = arr;
    };
    window._PAGE_SIZE = PAGE_SIZE;
  }

  // ---------------------------------------------------------------------------
  // Initialisation
  // ---------------------------------------------------------------------------

  document.addEventListener("DOMContentLoaded", function () {
    try {
      // Parse products JSON
      var dataEl = document.getElementById("products-data");
      if (dataEl) {
        try {
          var raw = dataEl.textContent || dataEl.innerHTML || "[]";
          allProducts = JSON.parse(raw);
        } catch (e) {
          allProducts = [];
        }
      }

      // Always hide skeleton loaders immediately
      var skeletonGrid = document.getElementById("skeleton-grid");
      if (skeletonGrid) {
        skeletonGrid.hidden = true;
        skeletonGrid.style.display = "none";
      }

      // Show product grid
      var productGrid = document.getElementById("product-grid");
      if (productGrid) productGrid.style.display = "";

      // Initial render
      applyFilters();

      // -----------------------------------------------------------------------
      // Event listeners
      // -----------------------------------------------------------------------

      // Search
      var searchInput = document.getElementById("product-search");
      if (searchInput) {
        searchInput.addEventListener("input", function () {
          state.query = this.value;
          applyFilters();
        });
      }

      // Sort
      var sortSelect = document.getElementById("sort-select");
      if (sortSelect) {
        sortSelect.addEventListener("change", function () {
          state.sort = this.value;
          applyFilters();
        });
      }

      // Category checkboxes (sidebar)
      document.addEventListener("change", function (e) {
        if (e.target && e.target.classList.contains("category-filter")) {
          var id = parseInt(e.target.value, 10);
          if (e.target.checked) {
            if (state.categoryIds.indexOf(id) === -1)
              state.categoryIds.push(id);
          } else {
            state.categoryIds = state.categoryIds.filter(function (x) {
              return x !== id;
            });
          }
          applyFilters();
        }
        // Category checkboxes (drawer) — sync to sidebar state
        if (e.target && e.target.classList.contains("category-filter-drawer")) {
          var id2 = parseInt(e.target.value, 10);
          if (e.target.checked) {
            if (state.categoryIds.indexOf(id2) === -1)
              state.categoryIds.push(id2);
          } else {
            state.categoryIds = state.categoryIds.filter(function (x) {
              return x !== id2;
            });
          }
          applyFilters();
        }
      });

      // Price inputs
      var priceMin = document.getElementById("price-min");
      var priceMax = document.getElementById("price-max");
      if (priceMin) {
        priceMin.addEventListener("input", function () {
          state.minPrice = this.value !== "" ? parseFloat(this.value) : null;
          applyFilters();
        });
      }
      if (priceMax) {
        priceMax.addEventListener("input", function () {
          state.maxPrice = this.value !== "" ? parseFloat(this.value) : null;
          applyFilters();
        });
      }

      // Size chips (sidebar + drawer)
      document.addEventListener("click", function (e) {
        var target = e.target;
        if (!target) return;

        // Size chip
        if (
          target.classList.contains("size-chip") ||
          target.classList.contains("size-chip-drawer")
        ) {
          var size = target.getAttribute("data-size");
          var pressed = target.getAttribute("aria-pressed") === "true";
          target.setAttribute("aria-pressed", pressed ? "false" : "true");
          target.classList.toggle("active", !pressed);
          if (!pressed) {
            if (state.sizes.indexOf(size) === -1) state.sizes.push(size);
          } else {
            state.sizes = state.sizes.filter(function (s) {
              return s !== size;
            });
          }
          applyFilters();
          return;
        }

        // Color chip
        if (
          target.classList.contains("color-chip") ||
          target.classList.contains("color-chip-drawer")
        ) {
          var color = target.getAttribute("data-color");
          var colorPressed = target.getAttribute("aria-pressed") === "true";
          target.setAttribute("aria-pressed", colorPressed ? "false" : "true");
          target.classList.toggle("active", !colorPressed);
          if (!colorPressed) {
            if (state.colors.indexOf(color) === -1) state.colors.push(color);
          } else {
            state.colors = state.colors.filter(function (c) {
              return c !== color;
            });
          }
          applyFilters();
          return;
        }

        // Clear filters buttons
        if (
          target.id === "clear-filters-btn" ||
          target.id === "empty-clear-btn" ||
          target.id === "clear-filters-drawer-btn"
        ) {
          clearFilters();
          return;
        }

        // Quick view button
        if (target.classList.contains("product-card__quickview")) {
          var pid = parseInt(target.getAttribute("data-product-id"), 10);
          openQuickView(pid);
          return;
        }

        // Wishlist button
        if (
          target.classList.contains("product-card__wishlist") ||
          (target.closest && target.closest(".product-card__wishlist"))
        ) {
          var wBtn = target.classList.contains("product-card__wishlist")
            ? target
            : target.closest(".product-card__wishlist");
          var wid = parseInt(wBtn.getAttribute("data-wishlist-id"), 10);
          if (window.Wishlist) {
            window.Wishlist.toggle(wid);
            window.Wishlist.syncIcons();
          }
          return;
        }

        // Quick view close — handle clicks on the SVG child too
        if (
          target.id === "qv-close" ||
          (target.closest && target.closest("#qv-close")) ||
          target.id === "qv-overlay"
        ) {
          closeQuickView();
          return;
        }

        // Filter toggle (mobile)
        if (
          target.id === "filter-toggle-btn" ||
          (target.closest && target.closest("#filter-toggle-btn"))
        ) {
          openFilterDrawer();
          return;
        }

        // Filter drawer close
        if (
          target.id === "filter-drawer-close" ||
          target.id === "filter-overlay"
        ) {
          closeFilterDrawer();
          return;
        }
      });

      // Add to cart (intercept form submit on product grid)
      document.addEventListener("submit", function (e) {
        var form = e.target;
        if (form && form.classList.contains("product-card__cart-form")) {
          e.preventDefault();
          handleAddToCart(form);
          return;
        }
        if (form && form.id === "qv-cart-form") {
          e.preventDefault();
          handleAddToCart(form);
          closeQuickView();
          return;
        }
      });

      // Pagination
      var prevBtn = document.getElementById("pagination-prev");
      var nextBtn = document.getElementById("pagination-next");
      if (prevBtn) {
        prevBtn.addEventListener("click", function () {
          if (state.page > 1) {
            state.page--;
            renderPage(state._filtered || [], state.page);
            updateCount(
              Math.min(
                PAGE_SIZE,
                (state._filtered || []).length - (state.page - 1) * PAGE_SIZE,
              ),
              (state._filtered || []).length,
            );
            updatePagination((state._filtered || []).length);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener("click", function () {
          var total = (state._filtered || []).length;
          var totalPages = Math.ceil(total / PAGE_SIZE);
          if (state.page < totalPages) {
            state.page++;
            renderPage(state._filtered || [], state.page);
            updateCount(
              Math.min(PAGE_SIZE, total - (state.page - 1) * PAGE_SIZE),
              total,
            );
            updatePagination(total);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        });
      }

      // Keyboard: close quick view on Escape
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
          closeQuickView();
          closeFilterDrawer();
        }
      });
    } catch (e) {
      /* swallow */
    }
  });
})();
