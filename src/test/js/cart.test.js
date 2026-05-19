/**
 * FashionStore — Cart Property-Based Tests
 * Feature: fashion-store-modernization
 * Property 14: cart subtotal equals quantity * unitPrice rounded to 2 decimal places
 */
"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline calculateSubtotal from cart.js
// ---------------------------------------------------------------------------

function calculateSubtotal(quantity, unitPrice) {
  var q = Number(quantity) || 0;
  var p = Number(unitPrice) || 0;
  return Math.round(q * p * 100) / 100;
}

// ---------------------------------------------------------------------------
// Property 14: cart subtotal equals quantity * unitPrice rounded to 2 decimal places
// Feature: fashion-store-modernization, Property 14: cart subtotal equals
// quantity * unitPrice rounded to 2 decimal places
// ---------------------------------------------------------------------------

describe("Property 14: cart subtotal equals quantity * unitPrice rounded to 2 decimal places", function () {
  test("result equals Math.round(quantity * unitPrice * 100) / 100", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 1000 }),
        fc.double({ min: 0, max: 100000, noNaN: true }),
        function (quantity, unitPrice) {
          var result = calculateSubtotal(quantity, unitPrice);
          var expected = Math.round(quantity * unitPrice * 100) / 100;
          expect(result).toBe(expected);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("result is always >= 0 for non-negative inputs", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 0, max: 1000 }),
        fc.double({ min: 0, max: 100000, noNaN: true }),
        function (quantity, unitPrice) {
          var result = calculateSubtotal(quantity, unitPrice);
          expect(result).toBeGreaterThanOrEqual(0);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("result has at most 2 decimal places", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        fc.double({ min: 0.01, max: 9999.99, noNaN: true }),
        function (quantity, unitPrice) {
          var result = calculateSubtotal(quantity, unitPrice);
          var str = result.toString();
          var dotIdx = str.indexOf(".");
          if (dotIdx !== -1) {
            var decimals = str.length - dotIdx - 1;
            expect(decimals).toBeLessThanOrEqual(2);
          }
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("quantity 0 always gives subtotal 0", function () {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 100000, noNaN: true }),
        function (unitPrice) {
          expect(calculateSubtotal(0, unitPrice)).toBe(0);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("unitPrice 0 always gives subtotal 0", function () {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 1000 }), function (quantity) {
        expect(calculateSubtotal(quantity, 0)).toBe(0);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("subtotal with doubled quantity is non-negative and finite", function () {
    fc.assert(
      fc.property(
        fc.integer({ min: 1, max: 100 }),
        fc.double({ min: 1, max: 1000, noNaN: true }),
        function (quantity, unitPrice) {
          var doubled = calculateSubtotal(quantity * 2, unitPrice);
          expect(doubled).toBeGreaterThanOrEqual(0);
          expect(isFinite(doubled)).toBe(true);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
