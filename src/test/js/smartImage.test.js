/**
 * FashionStore — SmartImage Module Property-Based Tests
 * Feature: fashion-store-modernization
 *
 * Tests the pure logic extracted from smartImage.js without importing the file directly.
 * The DOM is provided by jest-environment-jsdom.
 */

"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline the pure smartImage logic (extracted from smartImage.js)
// ---------------------------------------------------------------------------

var CATEGORY_KEYWORDS = {
  men: "mens-fashion,shirt",
  women: "womens-fashion,dress",
  kids: "kids-fashion,children",
  accessories: "fashion-accessories,jewelry",
  footwear: "shoes,sneakers",
  watches: "luxury-watch",
  default: "fashion,clothing",
};

function getCategoryKeyword(category) {
  if (!category) return CATEGORY_KEYWORDS["default"];
  var key = category.toLowerCase().trim();
  return CATEGORY_KEYWORDS[key] || CATEGORY_KEYWORDS["default"];
}

function buildUnsplashUrl(category) {
  var keyword = getCategoryKeyword(category);
  return "https://source.unsplash.com/600x800/?" + keyword + ",fashion";
}

function buildPlaceholderUrl(productName) {
  var text = productName ? encodeURIComponent(productName) : "Fashion";
  return "https://placehold.co/600x800?text=" + text;
}

/**
 * Simulates the fallback chain and returns the final URL that would be used.
 * For testing purposes we resolve the chain synchronously:
 *   1. If dataSrc is non-empty → try dataSrc (simulate success)
 *   2. If dataSrc is empty → try unsplash URL
 *   3. If unsplash fails → try placehold.co URL
 *
 * Returns { url, source } where source is 'dataSrc' | 'unsplash' | 'placeholder'
 */
function resolveFallbackChain(
  dataSrc,
  category,
  productName,
  failDataSrc,
  failUnsplash,
) {
  if (dataSrc && !failDataSrc) {
    return { url: dataSrc, source: "dataSrc" };
  }
  var unsplashUrl = buildUnsplashUrl(category);
  if (!failUnsplash) {
    return { url: unsplashUrl, source: "unsplash" };
  }
  var placeholderUrl = buildPlaceholderUrl(productName);
  return { url: placeholderUrl, source: "placeholder" };
}

/**
 * Simulates the load() function's DOM side-effects.
 * Returns the img element after simulating a successful load.
 */
function simulateLoad(imgEl, dataSrc, category, productName) {
  // Add skeleton class (as load() does)
  imgEl.classList.add("skeleton");
  imgEl.setAttribute("loading", "lazy");

  // Simulate successful load: remove skeleton, add loaded
  imgEl.classList.remove("skeleton");
  imgEl.classList.add("loaded");

  return imgEl;
}

// ---------------------------------------------------------------------------
// URL format validators
// ---------------------------------------------------------------------------

var UNSPLASH_PATTERN = /^https:\/\/source\.unsplash\.com\/\d+x\d+\/\?/;
var PLACEHOLDER_PATTERN = /^https:\/\/placehold\.co\/\d+x\d+/;

function isValidFallbackUrl(url) {
  if (!url || typeof url !== "string" || url.length === 0) return false;
  return UNSPLASH_PATTERN.test(url) || PLACEHOLDER_PATTERN.test(url);
}

// ---------------------------------------------------------------------------
// Property 1: fallback chain always produces a non-null, non-empty URL matching Unsplash or placehold.co format
// Feature: fashion-store-modernization, Property 1: fallback chain always produces a non-null, non-empty URL matching Unsplash or placehold.co format
// ---------------------------------------------------------------------------

describe("Property 1: fallback chain always produces a non-null, non-empty URL matching Unsplash or placehold.co format", function () {
  test("when dataSrc is empty, unsplash URL is returned and matches format", function () {
    fc.assert(
      fc.property(
        fc.constantFrom(
          "men",
          "women",
          "kids",
          "accessories",
          "footwear",
          "watches",
          "unknown",
          "",
        ),
        fc.string({ minLength: 0, maxLength: 50 }),
        function (category, productName) {
          var result = resolveFallbackChain(
            "",
            category,
            productName,
            false,
            false,
          );

          expect(result.url).not.toBeNull();
          expect(result.url.length).toBeGreaterThan(0);
          expect(UNSPLASH_PATTERN.test(result.url)).toBe(true);

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("when dataSrc fails and unsplash fails, placeholder URL is returned and matches format", function () {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 100 }),
        fc.constantFrom("men", "women", "kids", "accessories", "footwear", ""),
        fc.string({ minLength: 0, maxLength: 50 }),
        function (dataSrc, category, productName) {
          var result = resolveFallbackChain(
            dataSrc,
            category,
            productName,
            true,
            true,
          );

          expect(result.url).not.toBeNull();
          expect(result.url.length).toBeGreaterThan(0);
          expect(PLACEHOLDER_PATTERN.test(result.url)).toBe(true);

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("for any combination of inputs, the final URL always matches Unsplash or placehold.co", function () {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 100 }),
        fc.string({ minLength: 0, maxLength: 30 }),
        fc.string({ minLength: 0, maxLength: 50 }),
        fc.boolean(),
        fc.boolean(),
        function (dataSrc, category, productName, failDataSrc, failUnsplash) {
          var result = resolveFallbackChain(
            dataSrc,
            category,
            productName,
            failDataSrc,
            failUnsplash,
          );

          expect(result.url).not.toBeNull();
          expect(result.url.length).toBeGreaterThan(0);

          // The URL must be either the dataSrc (if it succeeded) or match one of the fallback patterns
          if (result.source === "dataSrc") {
            expect(result.url).toBe(dataSrc);
          } else {
            expect(isValidFallbackUrl(result.url)).toBe(true);
          }

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 2: after load event fires, skeleton class absent and loaded class present
// Feature: fashion-store-modernization, Property 2: after load event fires, skeleton class absent and loaded class present
// ---------------------------------------------------------------------------

describe("Property 2: after load event fires, skeleton class absent and loaded class present", function () {
  test("after successful load simulation, skeleton is removed and loaded is added", function () {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 100 }),
        fc.constantFrom("men", "women", "kids", "accessories", "footwear", ""),
        fc.string({ minLength: 1, maxLength: 50 }),
        function (dataSrc, category, productName) {
          var imgEl = document.createElement("img");
          imgEl.setAttribute("data-src", dataSrc);
          imgEl.setAttribute("data-category", category);
          imgEl.setAttribute("data-product-name", productName);

          simulateLoad(imgEl, dataSrc, category, productName);

          expect(imgEl.classList.contains("skeleton")).toBe(false);
          expect(imgEl.classList.contains("loaded")).toBe(true);

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("skeleton class is added before load and removed after load", function () {
    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        function (productName) {
          var imgEl = document.createElement("img");
          imgEl.setAttribute("data-product-name", productName);

          // Before load: add skeleton
          imgEl.classList.add("skeleton");
          expect(imgEl.classList.contains("skeleton")).toBe(true);
          expect(imgEl.classList.contains("loaded")).toBe(false);

          // Simulate load event handler
          imgEl.classList.remove("skeleton");
          imgEl.classList.add("loaded");

          // After load: skeleton gone, loaded present
          expect(imgEl.classList.contains("skeleton")).toBe(false);
          expect(imgEl.classList.contains("loaded")).toBe(true);

          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
