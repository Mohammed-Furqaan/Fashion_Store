/**
 * FashionStore — Product Details Page JavaScript
 * Handles: variant selection, quantity stepper, add-to-cart, recently viewed, wishlist
 */
(function () {
  "use strict";

  var variants = [];
  var selectedVariant = null;

  // ---------------------------------------------------------------------------
  // Pure functions (exported for testing)
  // ---------------------------------------------------------------------------

  /**
   * Find a variant by ID from the variants array.
   * @param {number} variantId
   * @param {Array} variantsArr
   * @returns {Object|null}
   */
  function selectVariant(variantId, variantsArr) {
    if (!variantsArr || !variantsArr.length) return null;
    var id = parseInt(variantId, 10);
    for (var i = 0; i < variantsArr.length; i++) {
      if (variantsArr[i].variantId === id) return variantsArr[i];
    }
    return null;
  }

  /**
   * Clamp a quantity value to [min, max].
   * @param {number} value
   * @param {number} min
   * @param {number} max
   * @returns {number}
   */
  function clampQuantity(value, min, max) {
    var v = parseInt(value, 10);
    if (isNaN(v)) return min;
    if (v < min) return min;
    if (v > max) return max;
    return v;
  }

  // Export for testing
  if (typeof window !== "undefined") {
    window._selectVariant = selectVariant;
    window._clampQuantity = clampQuantity;
  }

  // ---------------------------------------------------------------------------
  // DOM helpers
  // ---------------------------------------------------------------------------

  function updatePriceDisplay(price) {
    try {
      var el = document.getElementById("displayed-price");
      if (el) el.textContent = "\u20b9" + Number(price).toFixed(2);
    } catch (e) {
      /* swallow */
    }
  }

  function updateStockStatus(stockQuantity, userSelected) {
    try {
      var addBtn = document.getElementById("add-to-cart-btn");
      var outOfStockLabel = document.getElementById("out-of-stock-label");
      if (stockQuantity === 0) {
        if (addBtn) addBtn.disabled = true;
        // Only show "Out of Stock" when user explicitly clicks a size chip
        if (outOfStockLabel && userSelected) {
          outOfStockLabel.textContent = "Out of Stock";
          outOfStockLabel.hidden = false;
        }
      } else {
        if (addBtn) addBtn.disabled = false;
        if (outOfStockLabel) {
          outOfStockLabel.hidden = true;
          outOfStockLabel.textContent = "";
        }
      }
      // Update qty max
      var qtyInput = document.getElementById("qty-input");
      if (qtyInput && stockQuantity > 0) {
        qtyInput.max = stockQuantity;
        var current = parseInt(qtyInput.value, 10) || 1;
        qtyInput.value = clampQuantity(current, 1, stockQuantity);
        updateHiddenQty(qtyInput.value);
      }
    } catch (e) {
      /* swallow */
    }
  }

  function updateHiddenQty(val) {
    try {
      var hidden = document.getElementById("selected-quantity");
      if (hidden) hidden.value = val;
    } catch (e) {
      /* swallow */
    }
  }

  // ---------------------------------------------------------------------------
  // Recently Viewed
  // ---------------------------------------------------------------------------

  var RV_KEY = "fs_recently_viewed";

  function getRecentlyViewed() {
    try {
      var raw = sessionStorage.getItem(RV_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  function saveRecentlyViewed(ids) {
    try {
      sessionStorage.setItem(RV_KEY, JSON.stringify(ids));
    } catch (e) {
      /* swallow */
    }
  }

  function addToRecentlyViewed(productId) {
    try {
      var ids = getRecentlyViewed();
      ids = ids.filter(function (id) {
        return id !== productId;
      });
      ids.unshift(productId);
      if (ids.length > 10) ids = ids.slice(0, 10);
      saveRecentlyViewed(ids);
    } catch (e) {
      /* swallow */
    }
  }

  function renderRecentlyViewed() {
    try {
      var currentId =
        typeof CURRENT_PRODUCT_ID !== "undefined" ? CURRENT_PRODUCT_ID : null;
      var ids = getRecentlyViewed()
        .filter(function (id) {
          return id !== currentId;
        })
        .slice(0, 4);
      if (ids.length === 0) return;

      var section = document.getElementById("recently-viewed-section");
      var container = document.getElementById("recently-viewed");
      if (!section || !container) return;

      var html = "";
      ids.forEach(function (id) {
        html +=
          '<article class="product-card">' +
          '<div class="product-card__image-wrap">' +
          '<img data-smart-image data-src="" data-category="fashion" data-product-name="Product" alt="Product" class="product-card__image skeleton">' +
          "</div>" +
          '<div class="product-card__info">' +
          '<h3 class="product-card__name"><a href="/product-details?id=' +
          id +
          '">View Product</a></h3>' +
          "</div>" +
          "</article>";
      });
      container.innerHTML = html;
      section.hidden = false;

      if (window.SmartImage) window.SmartImage.init();
    } catch (e) {
      /* swallow */
    }
  }

  // ---------------------------------------------------------------------------
  // Initialisation
  // ---------------------------------------------------------------------------

  document.addEventListener("DOMContentLoaded", function () {
    try {
      // Parse variants JSON
      var dataEl = document.getElementById("variants-data");
      if (dataEl) {
        try {
          variants = JSON.parse(dataEl.textContent || "[]");
        } catch (e) {
          variants = [];
        }
      }

      // Select first in-stock variant by default
      for (var i = 0; i < variants.length; i++) {
        if (variants[i].stockQuantity > 0) {
          selectedVariant = variants[i];
          break;
        }
      }
      if (!selectedVariant && variants.length > 0)
        selectedVariant = variants[0];

      if (selectedVariant) {
        // Mark first chip as selected
        var firstChip = document.querySelector(
          '.size-chip[data-variant-id="' + selectedVariant.variantId + '"]',
        );
        if (firstChip) {
          firstChip.setAttribute("aria-pressed", "true");
          firstChip.classList.add("active");
        }
        // false = init, never show "Out of Stock" on page load
        updateStockStatus(selectedVariant.stockQuantity, false);
        var hiddenVariant = document.getElementById("selected-variant-id");
        if (hiddenVariant) hiddenVariant.value = selectedVariant.variantId;
      }

      // Size chip click
      document.addEventListener("click", function (e) {
        try {
          var target = e.target;
          if (!target) return;

          // Size chip
          if (target.classList.contains("size-chip") && !target.disabled) {
            // Deselect all chips
            document.querySelectorAll(".size-chip").forEach(function (chip) {
              chip.setAttribute("aria-pressed", "false");
              chip.classList.remove("active");
            });
            target.setAttribute("aria-pressed", "true");
            target.classList.add("active");

            var vid = parseInt(target.getAttribute("data-variant-id"), 10);
            selectedVariant = selectVariant(vid, variants);
            if (selectedVariant) {
              updatePriceDisplay(selectedVariant.price);
              // true = user explicitly selected this chip, show "Out of Stock" if needed
              updateStockStatus(selectedVariant.stockQuantity, true);
              var hiddenV = document.getElementById("selected-variant-id");
              if (hiddenV) hiddenV.value = selectedVariant.variantId;
            }
            return;
          }

          // Qty minus
          if (
            target.id === "qty-minus" ||
            (target.closest && target.closest("#qty-minus"))
          ) {
            var qtyEl = document.getElementById("qty-input");
            if (qtyEl) {
              var maxStock = selectedVariant
                ? selectedVariant.stockQuantity
                : 99;
              var newVal = clampQuantity(
                parseInt(qtyEl.value, 10) - 1,
                1,
                maxStock,
              );
              qtyEl.value = newVal;
              updateHiddenQty(newVal);
            }
            return;
          }

          // Qty plus
          if (
            target.id === "qty-plus" ||
            (target.closest && target.closest("#qty-plus"))
          ) {
            var qtyEl2 = document.getElementById("qty-input");
            if (qtyEl2) {
              var maxStock2 = selectedVariant
                ? selectedVariant.stockQuantity
                : 99;
              var newVal2 = clampQuantity(
                parseInt(qtyEl2.value, 10) + 1,
                1,
                maxStock2,
              );
              qtyEl2.value = newVal2;
              updateHiddenQty(newVal2);
            }
            return;
          }

          // Wishlist button
          if (
            target.classList.contains("product-detail__wishlist-btn") ||
            (target.closest && target.closest(".product-detail__wishlist-btn"))
          ) {
            var wBtn = target.classList.contains("product-detail__wishlist-btn")
              ? target
              : target.closest(".product-detail__wishlist-btn");
            var wid = parseInt(wBtn.getAttribute("data-wishlist-id"), 10);
            if (window.Wishlist) {
              window.Wishlist.toggle(wid);
              window.Wishlist.syncIcons();
            }
            return;
          }
        } catch (e) {
          /* swallow */
        }
      });

      // Qty input change
      var qtyInput = document.getElementById("qty-input");
      if (qtyInput) {
        qtyInput.addEventListener("change", function () {
          try {
            var maxStock = selectedVariant ? selectedVariant.stockQuantity : 99;
            var clamped = clampQuantity(this.value, 1, maxStock);
            this.value = clamped;
            updateHiddenQty(clamped);
          } catch (e) {
            /* swallow */
          }
        });
      }

      // Add to cart form submit via fetch
      var form = document.getElementById("add-to-cart-form");
      if (form) {
        form.addEventListener("submit", function (e) {
          e.preventDefault();
          try {
            var variantId = document.getElementById(
              "selected-variant-id",
            ).value;
            var quantity =
              document.getElementById("selected-quantity").value || "1";
            if (!variantId) {
              if (window.Toast)
                window.Toast.show("Please select a size first.", "error");
              return;
            }
            var body = new URLSearchParams();
            body.append("variantId", variantId);
            body.append("quantity", quantity);
            fetch(form.action, {
              method: "POST",
              headers: { "Content-Type": "application/x-www-form-urlencoded" },
              body: body.toString(),
            })
              .then(function (res) {
                if (res.ok || res.redirected) {
                  if (window.Toast)
                    window.Toast.show("Added to cart!", "success");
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
        });
      }

      // Recently viewed
      var currentId =
        typeof CURRENT_PRODUCT_ID !== "undefined" ? CURRENT_PRODUCT_ID : null;
      if (currentId) {
        renderRecentlyViewed();
        addToRecentlyViewed(currentId);
      }

      // Wishlist sync
      if (window.Wishlist) window.Wishlist.syncIcons();
    } catch (e) {
      /* swallow */
    }
  });
})();
