/**
 * FashionStore — Product Card Property-Based Tests
 * Feature: fashion-store-modernization
 *
 * Tests the renderPriceHtml pure function (inlined from products.js).
 * The DOM is provided by jest-environment-jsdom.
 */

"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline renderPriceHtml logic from products.js
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Helper: parse HTML string into a DOM element
// ---------------------------------------------------------------------------

function parseHtml(html) {
  var div = document.createElement("div");
  div.innerHTML = html;
  return div;
}

// ---------------------------------------------------------------------------
// Property 10: discount price display shows strikethrough iff discountPercent > 0
// Feature: fashion-store-modernization, Property 10: discount price display
// shows strikethrough iff discountPercent > 0
// ---------------------------------------------------------------------------

describe("Property 10: discount price display is conditional on discountPercent", function () {
  // --- When discountPercent > 0: strikethrough original + discounted price ---
  test("shows strikethrough original price when discountPercent > 0", function () {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100000, noNaN: true }),
        fc.double({ min: 0.01, max: 99.99, noNaN: true }), // strictly > 0
        function (price, discountPercent) {
          var html = renderPriceHtml(price, discountPercent);
          var container = parseHtml(html);

          // Must contain a strikethrough element (.price-original)
          var originalEl = container.querySelector(".price-original");
          expect(originalEl).not.toBeNull();

          // Must contain a discounted price element (.price-discounted)
          var discountedEl = container.querySelector(".price-discounted");
          expect(discountedEl).not.toBeNull();

          // Must NOT contain a plain current price element
          var currentEl = container.querySelector(".price-current");
          expect(currentEl).toBeNull();

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- When discountPercent === 0: no strikethrough ---
  test("shows no strikethrough when discountPercent is 0", function () {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100000, noNaN: true }),
        function (price) {
          var html = renderPriceHtml(price, 0);
          var container = parseHtml(html);

          // Must NOT contain a strikethrough element
          var originalEl = container.querySelector(".price-original");
          expect(originalEl).toBeNull();

          // Must NOT contain a discounted price element
          var discountedEl = container.querySelector(".price-discounted");
          expect(discountedEl).toBeNull();

          // Must contain a plain current price element
          var currentEl = container.querySelector(".price-current");
          expect(currentEl).not.toBeNull();

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- When discountPercent < 0 (invalid): treated as 0, no strikethrough ---
  test("shows no strikethrough when discountPercent is negative (treated as 0)", function () {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100000, noNaN: true }),
        fc.double({ min: -100, max: -0.01, noNaN: true }), // strictly < 0
        function (price, discountPercent) {
          var html = renderPriceHtml(price, discountPercent);
          var container = parseHtml(html);

          // Negative discount is treated as no discount
          var originalEl = container.querySelector(".price-original");
          expect(originalEl).toBeNull();

          var currentEl = container.querySelector(".price-current");
          expect(currentEl).not.toBeNull();

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Discounted price is correctly computed ---
  test("discounted price equals price * (1 - discountPercent/100)", function () {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 10000, noNaN: true }),
        fc.double({ min: 1, max: 99, noNaN: true }), // strictly > 0
        function (price, discountPercent) {
          var html = renderPriceHtml(price, discountPercent);
          var container = parseHtml(html);

          var discountedEl = container.querySelector(".price-discounted");
          expect(discountedEl).not.toBeNull();

          var expectedDiscounted = price * (1 - discountPercent / 100);
          var expectedText = "\u20b9" + expectedDiscounted.toFixed(2);

          expect(discountedEl.textContent).toBe(expectedText);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Original price is preserved in strikethrough element ---
  test("original price is preserved in strikethrough element", function () {
    fc.assert(
      fc.property(
        fc.double({ min: 1, max: 10000, noNaN: true }),
        fc.double({ min: 1, max: 99, noNaN: true }),
        function (price, discountPercent) {
          var html = renderPriceHtml(price, discountPercent);
          var container = parseHtml(html);

          var originalEl = container.querySelector(".price-original");
          expect(originalEl).not.toBeNull();

          var expectedText = "\u20b9" + price.toFixed(2);
          expect(originalEl.textContent).toBe(expectedText);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Edge case: discountPercent exactly 0 ---
  test("edge case: discountPercent exactly 0 shows no strikethrough", function () {
    var html = renderPriceHtml(999, 0);
    var container = parseHtml(html);
    expect(container.querySelector(".price-original")).toBeNull();
    expect(container.querySelector(".price-discounted")).toBeNull();
    expect(container.querySelector(".price-current")).not.toBeNull();
    expect(container.querySelector(".price-current").textContent).toBe(
      "\u20b9999.00",
    );
  });

  // --- Edge case: price 0 with discount ---
  test("edge case: price 0 with discount shows both elements", function () {
    var html = renderPriceHtml(0, 50);
    var container = parseHtml(html);
    expect(container.querySelector(".price-original")).not.toBeNull();
    expect(container.querySelector(".price-discounted")).not.toBeNull();
  });

  // --- Bidirectional: strikethrough present iff discountPercent > 0 ---
  test("bidirectional: strikethrough present iff discountPercent > 0", function () {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100000, noNaN: true }),
        fc.double({ min: -10, max: 100, noNaN: true }),
        function (price, discountPercent) {
          var html = renderPriceHtml(price, discountPercent);
          var container = parseHtml(html);
          var hasStrikethrough =
            container.querySelector(".price-original") !== null;
          var hasDiscount = discountPercent > 0;
          expect(hasStrikethrough).toBe(hasDiscount);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
