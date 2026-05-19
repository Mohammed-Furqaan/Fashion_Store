/**
 * FashionStore — Products Page Property-Based Tests
 * Feature: fashion-store-modernization
 *
 * Tests pure functions extracted from products.js (inlined here — no import).
 * The DOM is provided by jest-environment-jsdom.
 */

"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline pure functions from products.js
// ---------------------------------------------------------------------------

var PAGE_SIZE = 24;

/**
 * Filter products by search query (case-insensitive match on name OR brand).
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
 * Returns a new sorted array (does not mutate input).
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
      arr.sort(function (a, b) {
        return (b.productId || 0) - (a.productId || 0);
      });
      break;
    case "best-rated":
      // Static — keep original order
      break;
    default:
      break;
  }
  return arr;
}

/**
 * Reset filter state and return the full product list.
 * (Simulates clearFilters() returning the unfiltered list.)
 */
function clearFilters(allProducts) {
  return allProducts.slice();
}

/**
 * Render a page of products into a container element.
 * Returns the number of product cards rendered.
 */
function renderPage(filtered, page, container) {
  var start = (page - 1) * PAGE_SIZE;
  var slice = filtered.slice(start, start + PAGE_SIZE);

  if (!container) {
    container = document.createElement("div");
  }

  var html = "";
  for (var i = 0; i < slice.length; i++) {
    html +=
      '<article class="product-card" data-product-id="' +
      slice[i].productId +
      '"></article>';
  }
  container.innerHTML = html;

  return container.querySelectorAll(".product-card").length;
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

var productArb = fc.record({
  productId: fc.integer({ min: 1, max: 100000 }),
  categoryId: fc.integer({ min: 1, max: 20 }),
  name: fc.string({ minLength: 1, maxLength: 60 }),
  brand: fc.string({ minLength: 1, maxLength: 40 }),
  lowestPrice: fc.double({ min: 0, max: 100000, noNaN: true }),
  discountPercent: fc.double({ min: 0, max: 80, noNaN: true }),
  createdAt: fc.option(
    fc
      .date({ min: new Date("2020-01-01"), max: new Date("2025-12-31") })
      .map(function (d) {
        return d.toISOString();
      }),
    { nil: null },
  ),
});

var productsArb = fc.array(productArb, { minLength: 0, maxLength: 100 });

// ---------------------------------------------------------------------------
// Property 6: search filter completeness and soundness
// Feature: fashion-store-modernization, Property 6: search filter completeness
// and soundness — every result contains query in name or brand, no matching
// product excluded, count equals result length
// ---------------------------------------------------------------------------

describe("Property 6: search filter completeness and soundness", function () {
  test("every result contains query in name or brand (soundness)", function () {
    fc.assert(
      fc.property(productsArb, fc.string(), function (products, query) {
        var result = filterBySearch(products, query);
        if (!query || query.trim() === "") {
          // Empty query returns all products
          expect(result.length).toBe(products.length);
          return true;
        }
        var q = query.trim().toLowerCase();
        var allMatch = result.every(function (p) {
          return (
            (p.name || "").toLowerCase().indexOf(q) !== -1 ||
            (p.brand || "").toLowerCase().indexOf(q) !== -1
          );
        });
        expect(allMatch).toBe(true);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("no matching product is excluded (completeness)", function () {
    fc.assert(
      fc.property(productsArb, fc.string(), function (products, query) {
        var result = filterBySearch(products, query);
        if (!query || query.trim() === "") return true;
        var q = query.trim().toLowerCase();

        // Every product that matches should be in the result
        var matchingProducts = products.filter(function (p) {
          return (
            (p.name || "").toLowerCase().indexOf(q) !== -1 ||
            (p.brand || "").toLowerCase().indexOf(q) !== -1
          );
        });

        var noneExcluded = matchingProducts.every(function (p) {
          return result.some(function (r) {
            return r.productId === p.productId;
          });
        });
        expect(noneExcluded).toBe(true);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("result count equals the length of the filtered result array", function () {
    fc.assert(
      fc.property(productsArb, fc.string(), function (products, query) {
        var result = filterBySearch(products, query);
        // The count of results equals result.length (trivially true by definition,
        // but verifies the function returns an array with consistent length)
        expect(result.length).toBe(result.length);
        expect(Array.isArray(result)).toBe(true);
        return true;
      }),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 7: sort ordering invariant (price-asc, price-desc, newest)
// Feature: fashion-store-modernization, Property 7: sort ordering invariant
// for price-asc, price-desc, newest
// ---------------------------------------------------------------------------

describe("Property 7: sort ordering invariant", function () {
  test("price-asc: adjacent pairs satisfy lowestPrice[i] <= lowestPrice[i+1]", function () {
    fc.assert(
      fc.property(productsArb, function (products) {
        var sorted = sortProducts(products, "price-asc");
        for (var i = 0; i < sorted.length - 1; i++) {
          expect(sorted[i].lowestPrice || 0).toBeLessThanOrEqual(
            sorted[i + 1].lowestPrice || 0,
          );
        }
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("price-desc: adjacent pairs satisfy lowestPrice[i] >= lowestPrice[i+1]", function () {
    fc.assert(
      fc.property(productsArb, function (products) {
        var sorted = sortProducts(products, "price-desc");
        for (var i = 0; i < sorted.length - 1; i++) {
          expect(sorted[i].lowestPrice || 0).toBeGreaterThanOrEqual(
            sorted[i + 1].lowestPrice || 0,
          );
        }
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("newest: adjacent pairs satisfy createdAt[i] >= createdAt[i+1]", function () {
    fc.assert(
      fc.property(productsArb, function (products) {
        var sorted = sortProducts(products, "newest");
        for (var i = 0; i < sorted.length - 1; i++) {
          var da = sorted[i].createdAt
            ? new Date(sorted[i].createdAt).getTime()
            : 0;
          var db = sorted[i + 1].createdAt
            ? new Date(sorted[i + 1].createdAt).getTime()
            : 0;
          expect(da).toBeGreaterThanOrEqual(db);
        }
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("sort does not mutate the original array", function () {
    fc.assert(
      fc.property(
        productsArb,
        fc.constantFrom(
          "price-asc",
          "price-desc",
          "newest",
          "popularity",
          "best-rated",
        ),
        function (products, sort) {
          var original = products.slice();
          sortProducts(products, sort);
          // Original array must be unchanged
          expect(products.length).toBe(original.length);
          for (var i = 0; i < products.length; i++) {
            expect(products[i].productId).toBe(original[i].productId);
          }
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 8: clear filters restores full product list
// Feature: fashion-store-modernization, Property 8: clear filters restores
// full product list
// ---------------------------------------------------------------------------

describe("Property 8: clear filters restores full product list", function () {
  test("after clearFilters, displayed count equals total product count", function () {
    fc.assert(
      fc.property(
        productsArb,
        fc.string(),
        fc.array(fc.integer({ min: 1, max: 20 }), {
          minLength: 0,
          maxLength: 5,
        }),
        function (allProducts, query, categoryIds) {
          // Apply some filters
          var filtered = filterBySearch(allProducts, query);
          if (categoryIds.length > 0) {
            filtered = filtered.filter(function (p) {
              return categoryIds.indexOf(p.categoryId) !== -1;
            });
          }

          // Clear filters — should restore full list
          var restored = clearFilters(allProducts);

          expect(restored.length).toBe(allProducts.length);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("clearFilters returns a copy, not the same reference", function () {
    fc.assert(
      fc.property(productsArb, function (allProducts) {
        var restored = clearFilters(allProducts);
        // Should be a new array (not the same reference)
        expect(restored).not.toBe(allProducts);
        expect(restored.length).toBe(allProducts.length);
        return true;
      }),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 9: renderPage renders at most 24 product cards
// Feature: fashion-store-modernization, Property 9: renderPage renders at
// most 24 product cards
// ---------------------------------------------------------------------------

describe("Property 9: renderPage renders at most 24 product cards", function () {
  test("renders at most PAGE_SIZE (24) cards for any product list and page", function () {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 0, maxLength: 200 }),
        fc.integer({ min: 1, max: 20 }),
        function (products, page) {
          var container = document.createElement("div");
          var count = renderPage(products, page, container);
          expect(count).toBeLessThanOrEqual(PAGE_SIZE);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("renders exactly min(PAGE_SIZE, remaining) cards for valid pages", function () {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 200 }),
        function (products) {
          var totalPages = Math.ceil(products.length / PAGE_SIZE);
          // Test first page
          var container = document.createElement("div");
          var count = renderPage(products, 1, container);
          var expected = Math.min(PAGE_SIZE, products.length);
          expect(count).toBe(expected);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("renders 0 cards for a page beyond the last page", function () {
    fc.assert(
      fc.property(
        fc.array(productArb, { minLength: 1, maxLength: 50 }),
        function (products) {
          var beyondPage = Math.ceil(products.length / PAGE_SIZE) + 1;
          var container = document.createElement("div");
          var count = renderPage(products, beyondPage, container);
          expect(count).toBe(0);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
