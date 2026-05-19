/**
 * FashionStore — Toast Notification Module
 * Exposes window.Toast.show(message, type)
 * Types: 'success' | 'error' | 'info'
 */
window.Toast = (function () {
  "use strict";

  var ICONS = {
    success:
      '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
    error:
      '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    info: '<svg class="toast__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>',
  };

  var AUTO_DISMISS_MS = 3000;
  var EXIT_ANIMATION_MS = 300;

  function dismiss(toastEl) {
    try {
      toastEl.classList.add("toast--exit");
      setTimeout(function () {
        try {
          if (toastEl && toastEl.parentNode) {
            toastEl.parentNode.removeChild(toastEl);
          }
        } catch (e) {
          /* swallow */
        }
      }, EXIT_ANIMATION_MS);
    } catch (e) {
      /* swallow */
    }
  }

  function show(message, type) {
    try {
      var safeType =
        type === "success" || type === "error" || type === "info"
          ? type
          : "info";
      var container = document.getElementById("toast-container");
      if (!container) {
        return;
      }

      var toast = document.createElement("div");
      toast.className = "toast toast--" + safeType;
      toast.setAttribute("role", "alert");

      var icon = ICONS[safeType] || ICONS.info;

      var msgSpan = document.createElement("span");
      msgSpan.className = "toast__message";
      msgSpan.textContent = message;

      var closeBtn = document.createElement("button");
      closeBtn.className = "toast__close";
      closeBtn.setAttribute("aria-label", "Dismiss notification");
      closeBtn.innerHTML = "&#x2715;";
      closeBtn.addEventListener("click", function () {
        dismiss(toast);
      });

      toast.innerHTML = icon;
      toast.appendChild(msgSpan);
      toast.appendChild(closeBtn);

      container.appendChild(toast);

      var timer = setTimeout(function () {
        dismiss(toast);
      }, AUTO_DISMISS_MS);

      // Clear auto-dismiss if user manually closes
      closeBtn.addEventListener(
        "click",
        function () {
          clearTimeout(timer);
        },
        { once: true },
      );
    } catch (e) {
      /* swallow */
    }
  }

  return {
    show: show,
  };
})();
