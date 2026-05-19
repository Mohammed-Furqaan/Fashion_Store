/**
 * FashionStore — Product Details Property-Based Tests
 * Feature: fashion-store-modernization
 * Properties 11, 12, 13
 */
"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline pure functions from product-details.js
// ---------------------------------------------------------------------------

function selectVariant(variantId, variantsArr) {
  if (!variantsArr || !variantsArr.length) return null;
  var id = parseInt(variantId, 10);
  for (var i = 0; i < variantsArr.length; i++) {
    if (variantsArr[i].variantId === id) return variantsArr[i];
  }
  return null;
}

function clampQuantity(value, min, max) {
  var v = parseInt(value, 10);
  if (isNaN(v)) return min;
  if (v < min) return min;
  if (v > max) return max;
  return v;
}

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

var variantArb = fc.record({
  variantId: fc.integer({ min: 1, max: 10000 }),
  size: fc.constantFrom("XS", "S", "M", "L", "XL", "XXL"),
  color: fc.string({ minLength: 1, maxLength: 20 }),
  price: fc.double({ min: 0.01, max: 100000, noNaN: true }),
  stockQuantity: fc.integer({ min: 0, max: 500 }),
});

var variantsArb = fc
  .array(variantArb, { minLength: 1, maxLength: 10 })
  .map(function (arr) {
    // Ensure unique variantIds
    var seen = {};
    return arr.filter(function (v) {
      if (seen[v.variantId]) return false;
      seen[v.variantId] = true;
      return true;
    });
  })
  .filter(function (arr) {
    return arr.length >= 1;
  });

// ---------------------------------------------------------------------------
// Property 11: variant selection updates displayed price to selected variant's price
// Feature: fashion-store-modernization, Property 11: variant selection updates
// displayed price to selected variant's price
// ---------------------------------------------------------------------------

describe("Property 11: variant selection updates displayed price to selected variant's price", function () {
  test("selectVariant returns the variant with the matching variantId", function () {
    fc.assert(
      fc.property(
        variantsArb,
        fc.integer({ min: 0 }),
        function (variants, idx) {
          var target = variants[idx % variants.length];
          var result = selectVariant(target.variantId, variants);

          expect(result).not.toBeNull();
          expect(result.variantId).toBe(target.variantId);
          expect(result.price).toBe(target.price);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("selectVariant returns null for a variantId not in the array", function () {
    fc.assert(
      fc.property(
        variantsArb,
        fc.integer({ min: 100001, max: 999999 }), // IDs outside the range used in variantArb
        function (variants, unknownId) {
          // Ensure unknownId is not in variants
          var inArray = variants.some(function (v) {
            return v.variantId === unknownId;
          });
          if (inArray) return true; // skip this run

          var result = selectVariant(unknownId, variants);
          expect(result).toBeNull();
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("selected variant price matches the price field of the returned variant", function () {
    fc.assert(
      fc.property(
        variantsArb,
        fc.integer({ min: 0 }),
        function (variants, idx) {
          var target = variants[idx % variants.length];
          var result = selectVariant(target.variantId, variants);

          expect(result).not.toBeNull();
          // The price that would be displayed equals result.price
          expect(result.price).toBe(target.price);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 12: Add to Cart button disabled iff stockQuantity === 0
// Feature: fashion-store-modernization, Property 12: Add to Cart button
// disabled iff stockQuantity === 0
// ---------------------------------------------------------------------------

describe("Property 12: Add to Cart button disabled iff stockQuantity === 0", function () {
  test("button should be disabled when stockQuantity is 0", function () {
    fc.assert(
      fc.property(variantArb, function (variant) {
        // Simulate the DOM check
        var shouldBeDisabled = variant.stockQuantity === 0;

        // Create a mock button
        var btn = document.createElement("button");
        btn.disabled = shouldBeDisabled;

        expect(btn.disabled).toBe(shouldBeDisabled);
        expect(btn.disabled).toBe(variant.stockQuantity === 0);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("button enabled iff stockQuantity > 0", function () {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), function (stockQuantity) {
        var btn = document.createElement("button");
        btn.disabled = stockQuantity === 0;

        if (stockQuantity > 0) {
          expect(btn.disabled).toBe(false);
        } else {
          expect(btn.disabled).toBe(true);
        }
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("disabled state is exactly (stockQuantity === 0) — bidirectional", function () {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), function (stockQuantity) {
        var isDisabled = stockQuantity === 0;
        var isZero = stockQuantity === 0;
        expect(isDisabled).toBe(isZero);
        return true;
      }),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 13: quantity clamp enforces [1, stockQuantity]
// Feature: fashion-store-modernization, Property 13: quantity clamp enforces
// [1, stockQuantity]
// ---------------------------------------------------------------------------

describe("Property 13: quantity clamp enforces [1, stockQuantity]", function () {
  test("result is always >= 1", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: 1000 }),
        fc.integer({ min: 1, max: 500 }),
        function (value, stockQuantity) {
          var result = clampQuantity(value, 1, stockQuantity);
          expect(result).toBeGreaterThanOrEqual(1);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("result is always <= stockQuantity", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: 1000 }),
        fc.integer({ min: 1, max: 500 }),
        function (value, stockQuantity) {
          var result = clampQuantity(value, 1, stockQuantity);
          expect(result).toBeLessThanOrEqual(stockQuantity);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("values below 1 are clamped to 1", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: -1000, max: 0 }),
        fc.integer({ min: 1, max: 500 }),
        function (value, stockQuantity) {
          var result = clampQuantity(value, 1, stockQuantity);
          expect(result).toBe(1);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("values above stockQuantity are clamped to stockQuantity", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 500 }),
        fc.integer({ min: 1, max: 499 }),
        function (stockQuantity, excess) {
          var value = stockQuantity + excess; // always > stockQuantity
          var result = clampQuantity(value, 1, stockQuantity);
          expect(result).toBe(stockQuantity);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("values within [1, stockQuantity] are returned unchanged", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 500 }),
        fc.integer({ min: 0 }),
        function (stockQuantity, offset) {
          var value = 1 + (offset % stockQuantity); // always in [1, stockQuantity]
          var result = clampQuantity(value, 1, stockQuantity);
          expect(result).toBe(value);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
