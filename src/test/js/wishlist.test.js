/**
 * FashionStore — Wishlist Module Property-Based Tests
 * Feature: fashion-store-modernization
 *
 * Tests the pure logic extracted from wishlist.js without importing the file directly.
 * The DOM is provided by jest-environment-jsdom.
 */

"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline the pure wishlist logic (extracted from wishlist.js)
// ---------------------------------------------------------------------------

var KEY = "fs_wishlist";

function getAll(storage) {
  try {
    var raw = storage.getItem(KEY);
    if (!raw) return [];
    var parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function save(storage, ids) {
  try {
    storage.setItem(KEY, JSON.stringify(ids));
  } catch (e) {
    /* swallow */
  }
}

function has(storage, id) {
  try {
    var numId = parseInt(id, 10);
    return getAll(storage).indexOf(numId) !== -1;
  } catch (e) {
    return false;
  }
}

function toggle(storage, id) {
  try {
    var numId = parseInt(id, 10);
    var ids = getAll(storage);
    var idx = ids.indexOf(numId);
    if (idx === -1) {
      ids.push(numId);
    } else {
      ids.splice(idx, 1);
    }
    save(storage, ids);
  } catch (e) {
    /* swallow */
  }
}

function syncIcons(storage) {
  try {
    var elements = document.querySelectorAll("[data-wishlist-id]");
    for (var i = 0; i < elements.length; i++) {
      var el = elements[i];
      var id = el.getAttribute("data-wishlist-id");
      var active = has(storage, id);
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

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function makeStorage() {
  // Use a fresh in-memory map to isolate each test run
  var store = {};
  return {
    getItem: function (k) {
      return store[k] !== undefined ? store[k] : null;
    },
    setItem: function (k, v) {
      store[k] = v;
    },
    removeItem: function (k) {
      delete store[k];
    },
    clear: function () {
      store = {};
    },
  };
}

function createWishlistButtons(container, id, count) {
  var buttons = [];
  for (var i = 0; i < count; i++) {
    var btn = document.createElement("button");
    btn.setAttribute("data-wishlist-id", String(id));
    container.appendChild(btn);
    buttons.push(btn);
  }
  return buttons;
}

function cleanupContainer(container) {
  if (container && container.parentNode) {
    container.parentNode.removeChild(container);
  }
}

// ---------------------------------------------------------------------------
// Property 20: after Wishlist.toggle(id), all [data-wishlist-id=id] elements reflect the new state
// Feature: fashion-store-modernization, Property 20: after Wishlist.toggle(id), all [data-wishlist-id=id] elements reflect the new state
// ---------------------------------------------------------------------------

describe("Property 20: after Wishlist.toggle(id), all [data-wishlist-id=id] elements reflect the new state", function () {
  test("all elements with matching data-wishlist-id reflect the toggled state", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 9999 }),
        fc.integer({ min: 1, max: 5 }),
        function (productId, elementCount) {
          var storage = makeStorage();
          var container = document.createElement("div");
          document.body.appendChild(container);

          try {
            createWishlistButtons(container, productId, elementCount);

            // Initial state: not in wishlist
            expect(has(storage, productId)).toBe(false);

            // Toggle ON
            toggle(storage, productId);
            syncIcons(storage);

            var elements = container.querySelectorAll(
              '[data-wishlist-id="' + productId + '"]',
            );
            expect(elements.length).toBe(elementCount);

            elements.forEach(function (el) {
              expect(el.getAttribute("aria-pressed")).toBe("true");
              expect(el.classList.contains("wishlist-active")).toBe(true);
            });

            // Toggle OFF
            toggle(storage, productId);
            syncIcons(storage);

            elements.forEach(function (el) {
              expect(el.getAttribute("aria-pressed")).toBe("false");
              expect(el.classList.contains("wishlist-active")).toBe(false);
            });

            return true;
          } finally {
            cleanupContainer(container);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  test("toggle is idempotent in pairs — two toggles restore original state", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 9999 }),
        fc.boolean(),
        function (productId, startActive) {
          var storage = makeStorage();

          if (startActive) {
            // Pre-populate
            save(storage, [productId]);
          }

          var initialState = has(storage, productId);

          toggle(storage, productId);
          toggle(storage, productId);

          expect(has(storage, productId)).toBe(initialState);

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 21: after Wishlist.syncIcons(), each element's active state equals Wishlist.has(id)
// Feature: fashion-store-modernization, Property 21: after Wishlist.syncIcons(), each element's active state equals Wishlist.has(id)
// ---------------------------------------------------------------------------

describe("Property 21: after Wishlist.syncIcons(), each element's active state equals Wishlist.has(id)", function () {
  test("syncIcons correctly reflects has() for all elements", function () {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 9999 }), {
          minLength: 1,
          maxLength: 10,
        }),
        fc.array(fc.integer({ min: 1, max: 9999 }), {
          minLength: 0,
          maxLength: 10,
        }),
        function (allIds, activeIds) {
          var storage = makeStorage();
          var container = document.createElement("div");
          document.body.appendChild(container);

          try {
            // Create one button per id
            allIds.forEach(function (id) {
              var btn = document.createElement("button");
              btn.setAttribute("data-wishlist-id", String(id));
              container.appendChild(btn);
            });

            // Pre-populate storage with activeIds
            var uniqueActive = activeIds.filter(function (id, idx, arr) {
              return arr.indexOf(id) === idx;
            });
            save(storage, uniqueActive);

            // Sync icons
            syncIcons(storage);

            // Verify each element matches has()
            allIds.forEach(function (id) {
              var elements = container.querySelectorAll(
                '[data-wishlist-id="' + id + '"]',
              );
              var expected = has(storage, id);
              elements.forEach(function (el) {
                expect(el.getAttribute("aria-pressed")).toBe(
                  expected ? "true" : "false",
                );
                expect(el.classList.contains("wishlist-active")).toBe(expected);
              });
            });

            return true;
          } finally {
            cleanupContainer(container);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  test("syncIcons with empty storage marks all elements as inactive", function () {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: 1, max: 9999 }), {
          minLength: 1,
          maxLength: 10,
        }),
        function (ids) {
          var storage = makeStorage(); // empty
          var container = document.createElement("div");
          document.body.appendChild(container);

          try {
            ids.forEach(function (id) {
              var btn = document.createElement("button");
              btn.setAttribute("data-wishlist-id", String(id));
              container.appendChild(btn);
            });

            syncIcons(storage);

            var elements = container.querySelectorAll("[data-wishlist-id]");
            elements.forEach(function (el) {
              expect(el.getAttribute("aria-pressed")).toBe("false");
              expect(el.classList.contains("wishlist-active")).toBe(false);
            });

            return true;
          } finally {
            cleanupContainer(container);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
