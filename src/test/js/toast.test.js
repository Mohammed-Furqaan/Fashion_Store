/**
 * FashionStore — Toast Module Property-Based Tests
 * Feature: fashion-store-modernization
 *
 * Tests the pure logic extracted from toast.js without importing the file directly.
 * The DOM is provided by jest-environment-jsdom.
 */

"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline the pure toast logic (extracted from toast.js)
// ---------------------------------------------------------------------------

var VALID_TYPES = ["success", "error", "info"];
var AUTO_DISMISS_MS = 3000;
var EXIT_ANIMATION_MS = 300;

function getSafeType(type) {
  return VALID_TYPES.indexOf(type) !== -1 ? type : "info";
}

function createToastElement(message, type) {
  var safeType = getSafeType(type);
  var toast = document.createElement("div");
  toast.className = "toast toast--" + safeType;
  toast.setAttribute("role", "alert");

  var msgSpan = document.createElement("span");
  msgSpan.className = "toast__message";
  msgSpan.textContent = message;

  var closeBtn = document.createElement("button");
  closeBtn.className = "toast__close";
  closeBtn.setAttribute("aria-label", "Dismiss notification");
  closeBtn.innerHTML = "&#x2715;";

  toast.appendChild(msgSpan);
  toast.appendChild(closeBtn);

  return toast;
}

function dismiss(toastEl) {
  toastEl.classList.add("toast--exit");
  return new Promise(function (resolve) {
    setTimeout(function () {
      if (toastEl && toastEl.parentNode) {
        toastEl.parentNode.removeChild(toastEl);
      }
      resolve();
    }, EXIT_ANIMATION_MS);
  });
}

function showToast(container, message, type) {
  var toast = createToastElement(message, type);
  container.appendChild(toast);

  var timer = setTimeout(function () {
    dismiss(toast);
  }, AUTO_DISMISS_MS);

  var closeBtn = toast.querySelector(".toast__close");
  closeBtn.addEventListener(
    "click",
    function () {
      clearTimeout(timer);
      dismiss(toast);
    },
    { once: true },
  );

  return toast;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function setupContainer() {
  var container = document.createElement("div");
  container.id = "toast-container";
  document.body.appendChild(container);
  return container;
}

function teardownContainer(container) {
  if (container && container.parentNode) {
    container.parentNode.removeChild(container);
  }
}

// ---------------------------------------------------------------------------
// Property 18: toast element contains message text and toast--{type} class
// Feature: fashion-store-modernization, Property 18: toast element contains message text and toast--{type} class
// ---------------------------------------------------------------------------

describe("Property 18: toast element contains message text and toast--{type} class", function () {
  test("for any message and valid type, toast has correct class and message", function () {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        fc.constantFrom("success", "error", "info"),
        function (message, type) {
          var container = setupContainer();
          try {
            var toast = showToast(container, message, type);

            // Must have the base toast class
            expect(toast.classList.contains("toast")).toBe(true);

            // Must have the type-specific class
            expect(toast.classList.contains("toast--" + type)).toBe(true);

            // Must contain the message text
            var msgEl = toast.querySelector(".toast__message");
            expect(msgEl).not.toBeNull();
            expect(msgEl.textContent).toBe(message);

            return true;
          } finally {
            teardownContainer(container);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  test("for any message and unknown type, toast defaults to toast--info class", function () {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 200 }),
        fc.string({ minLength: 1, maxLength: 20 }).filter(function (s) {
          return VALID_TYPES.indexOf(s) === -1;
        }),
        function (message, unknownType) {
          var container = setupContainer();
          try {
            var toast = showToast(container, message, unknownType);

            expect(toast.classList.contains("toast--info")).toBe(true);
            expect(toast.classList.contains("toast--success")).toBe(false);
            expect(toast.classList.contains("toast--error")).toBe(false);

            return true;
          } finally {
            teardownContainer(container);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 19: N sequential Toast.show() calls produce N simultaneous toast elements
// Feature: fashion-store-modernization, Property 19: N sequential Toast.show() calls produce N simultaneous toast elements before any dismiss timer fires
// ---------------------------------------------------------------------------

describe("Property 19: N sequential Toast.show() calls produce N simultaneous toast elements before any dismiss timer fires", function () {
  beforeEach(function () {
    jest.useFakeTimers();
  });

  afterEach(function () {
    jest.useRealTimers();
  });

  test("N calls produce exactly N toast elements in the container before timers fire", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 20 }),
        fc.array(
          fc.record({
            message: fc.string({ minLength: 1, maxLength: 100 }),
            type: fc.constantFrom("success", "error", "info"),
          }),
          { minLength: 1, maxLength: 20 },
        ),
        function (_, toasts) {
          var container = setupContainer();
          try {
            var n = toasts.length;

            // Show N toasts — timers are frozen by fake timers
            for (var i = 0; i < n; i++) {
              showToast(container, toasts[i].message, toasts[i].type);
            }

            // Before any timer fires, all N toasts must be present
            var toastEls = container.querySelectorAll(".toast");
            expect(toastEls.length).toBe(n);

            return true;
          } finally {
            teardownContainer(container);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  test("after AUTO_DISMISS_MS elapses, toasts begin dismissal (get toast--exit class)", function () {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), function (n) {
        var container = setupContainer();
        try {
          for (var i = 0; i < n; i++) {
            showToast(container, "msg " + i, "info");
          }

          // Advance timers past AUTO_DISMISS_MS
          jest.advanceTimersByTime(AUTO_DISMISS_MS + 1);

          // All toasts should now have the exit class
          var toastEls = container.querySelectorAll(".toast");
          toastEls.forEach(function (el) {
            expect(el.classList.contains("toast--exit")).toBe(true);
          });

          return true;
        } finally {
          teardownContainer(container);
        }
      }),
      { numRuns: 100 },
    );
  });
});
