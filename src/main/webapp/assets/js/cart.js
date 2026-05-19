/**
 * FashionStore — Cart Page JavaScript
 * Handles: inline quantity update, remove item, totals recalculation
 */
(function () {
  "use strict";

  function calculateSubtotal(quantity, unitPrice) {
    var q = Number(quantity) || 0;
    var p = Number(unitPrice) || 0;
    return Math.round(q * p * 100) / 100;
  }

  if (typeof window !== "undefined") {
    window._calculateSubtotal = calculateSubtotal;
  }

  function formatCurrency(amount) {
    return (
      "\u20b9" +
      Number(amount)
        .toFixed(2)
        .replace(/\B(?=(\d{3})+(?!\d))/g, ",")
    );
  }

  function recalculateTotals() {
    try {
      var subtotal = 0;
      document.querySelectorAll(".cart-item").forEach(function (item) {
        var qtyInput = item.querySelector(".cart-item__qty");
        var unitPriceEl = item.querySelector(".cart-item__unit-price");
        if (!qtyInput || !unitPriceEl) return;
        var qty = parseInt(qtyInput.value, 10) || 0;
        var unitPrice =
          parseFloat(unitPriceEl.getAttribute("data-unit-price")) || 0;
        var lineSubtotal = calculateSubtotal(qty, unitPrice);
        var lineEl = item.querySelector(".line-subtotal");
        if (lineEl) lineEl.textContent = formatCurrency(lineSubtotal);
        subtotal += lineSubtotal;
      });
      var subtotalEl = document.getElementById("cart-subtotal");
      var totalEl = document.getElementById("cart-total");
      if (subtotalEl) subtotalEl.textContent = formatCurrency(subtotal);
      if (totalEl) totalEl.textContent = formatCurrency(subtotal + 99);
    } catch (e) {
      /* swallow */
    }
  }

  function checkEmptyState() {
    try {
      if (document.querySelectorAll(".cart-item").length === 0) {
        var layout = document.getElementById("cart-layout");
        var emptyEl = document.getElementById("cart-empty");
        if (layout) layout.hidden = true;
        if (emptyEl) emptyEl.hidden = false;
      }
    } catch (e) {
      /* swallow */
    }
  }

  // Get context path from a known link on the page
  function getContextPath() {
    try {
      var link = document.querySelector('a[href*="/cart"]');
      if (link) {
        var href = link.getAttribute("href");
        var idx = href.indexOf("/cart");
        if (idx > 0) return href.substring(0, idx);
      }
    } catch (e) {
      /* swallow */
    }
    return "";
  }

  function handleQuantityChange(input) {
    try {
      var cartItemId = input.getAttribute("data-cart-item-id");
      var newQty = parseInt(input.value, 10);
      if (isNaN(newQty) || newQty < 1) {
        newQty = 1;
        input.value = 1;
      }
      var prevValue = input.getAttribute("data-prev-value") || input.value;
      var ctx = getContextPath();

      var body = new URLSearchParams();
      body.append("cartItemId", cartItemId);
      body.append("quantity", newQty);

      fetch(ctx + "/update-cart-quantity", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          "X-Requested-With": "XMLHttpRequest",
        },
        body: body.toString(),
      })
        .then(function (res) {
          if (res.ok) {
            input.setAttribute("data-prev-value", newQty);
            recalculateTotals();
            if (window.Toast) window.Toast.show("Cart updated.", "success");
          } else {
            input.value = prevValue;
            if (window.Toast)
              window.Toast.show("Failed to update cart.", "error");
          }
        })
        .catch(function () {
          input.value = prevValue;
          if (window.Toast)
            window.Toast.show("Failed to update cart.", "error");
        });
    } catch (e) {
      /* swallow */
    }
  }

  function handleRemoveItem(cartItemId) {
    try {
      var ctx = getContextPath();
      fetch(
        ctx + "/remove-cart-item?cartItemId=" + encodeURIComponent(cartItemId),
        {
          method: "GET",
          headers: { "X-Requested-With": "XMLHttpRequest" },
        },
      )
        .then(function (res) {
          if (res.ok) {
            var itemEl = document.querySelector(
              '.cart-item[data-cart-item-id="' + cartItemId + '"]',
            );
            if (itemEl) itemEl.remove();
            recalculateTotals();
            checkEmptyState();
            if (window.Toast) window.Toast.show("Item removed.", "info");
          } else {
            if (window.Toast)
              window.Toast.show("Failed to remove item.", "error");
          }
        })
        .catch(function () {
          if (window.Toast)
            window.Toast.show("Failed to remove item.", "error");
        });
    } catch (e) {
      /* swallow */
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    try {
      document.querySelectorAll(".cart-item__qty").forEach(function (input) {
        input.setAttribute("data-prev-value", input.value);
      });
      recalculateTotals();

      document.addEventListener("change", function (e) {
        if (e.target && e.target.classList.contains("cart-item__qty")) {
          handleQuantityChange(e.target);
        }
      });

      document.addEventListener("click", function (e) {
        var target = e.target;
        if (!target) return;
        var removeBtn = target.classList.contains("cart-item__remove")
          ? target
          : target.closest && target.closest(".cart-item__remove");
        if (removeBtn) {
          var cartItemId = removeBtn.getAttribute("data-cart-item-id");
          if (cartItemId) handleRemoveItem(cartItemId);
        }
      });
    } catch (e) {
      /* swallow */
    }
  });
})();
