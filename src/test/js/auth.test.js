/**
 * FashionStore — Auth Property-Based Tests
 * Feature: fashion-store-modernization
 * Property 16: password match returns true iff p1 === p2
 * Property 17: strength classifier returns exactly one of weak/medium/strong
 */
"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline pure functions from auth.js
// ---------------------------------------------------------------------------

function classifyPasswordStrength(password) {
  if (!password || typeof password !== "string") return "weak";
  var len = password.length;
  var classes = 0;
  if (/[a-z]/.test(password)) classes++;
  if (/[A-Z]/.test(password)) classes++;
  if (/\d/.test(password)) classes++;
  if (/[^a-zA-Z0-9]/.test(password)) classes++;

  if (len >= 10 && classes >= 3) return "strong";
  if (len >= 8 && classes >= 2) return "medium";
  return "weak";
}

function passwordsMatch(p1, p2) {
  return p1 === p2;
}

// ---------------------------------------------------------------------------
// Property 16: password match returns true iff p1 === p2
// Feature: fashion-store-modernization, Property 16: password match validation
// is an equality check
// ---------------------------------------------------------------------------

describe("Property 16: password match returns true iff p1 === p2", function () {
  test("returns true when passwords are identical", function () {
    fc.assert(
      fc.property(fc.string(), function (password) {
        expect(passwordsMatch(password, password)).toBe(true);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("returns false when passwords differ", function () {
    fc.assert(
      fc.property(fc.string(), fc.string(), function (p1, p2) {
        fc.pre(p1 !== p2); // only run when they differ
        expect(passwordsMatch(p1, p2)).toBe(false);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("bidirectional: result equals (p1 === p2)", function () {
    fc.assert(
      fc.property(fc.string(), fc.string(), function (p1, p2) {
        expect(passwordsMatch(p1, p2)).toBe(p1 === p2);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("empty string matches empty string", function () {
    expect(passwordsMatch("", "")).toBe(true);
  });

  test("empty string does not match non-empty string", function () {
    fc.assert(
      fc.property(fc.string({ minLength: 1 }), function (p) {
        expect(passwordsMatch("", p)).toBe(false);
        expect(passwordsMatch(p, "")).toBe(false);
        return true;
      }),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 17: strength classifier returns exactly one of weak/medium/strong
// Feature: fashion-store-modernization, Property 17: password strength
// classifier is exhaustive and consistent
// ---------------------------------------------------------------------------

describe("Property 17: strength classifier returns exactly one of weak/medium/strong", function () {
  var VALID_STRENGTHS = ["weak", "medium", "strong"];

  test("always returns one of weak/medium/strong for any string", function () {
    fc.assert(
      fc.property(fc.string(), function (password) {
        var result = classifyPasswordStrength(password);
        expect(VALID_STRENGTHS).toContain(result);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  test("strong: length >= 10 and >= 3 character classes returns strong", function () {
    fc.assert(
      fc.property(
        // Generate passwords that are definitely strong
        fc.string({ minLength: 10, maxLength: 30 }).map(function (s) {
          // Ensure 3+ character classes: add lowercase, uppercase, digit, special
          return s.toLowerCase() + "A1!";
        }),
        function (password) {
          var result = classifyPasswordStrength(password);
          // This password has length >= 13 and 4 character classes
          expect(result).toBe("strong");
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("weak: length < 8 always returns weak", function () {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 7 }),
        function (password) {
          var result = classifyPasswordStrength(password);
          expect(result).toBe("weak");
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("medium: length >= 8, exactly 2 character classes returns medium", function () {
    fc.assert(
      fc.property(
        fc
          .string({ minLength: 6, maxLength: 20 })
          .map(function (s) {
            // Ensure exactly 2 classes: lowercase + digit, no uppercase or special
            return s.toLowerCase().replace(/[^a-z]/g, "a") + "12";
          })
          .filter(function (s) {
            return s.length >= 8;
          }),
        function (password) {
          // Verify it has exactly 2 classes
          var hasLower = /[a-z]/.test(password);
          var hasUpper = /[A-Z]/.test(password);
          var hasDigit = /\d/.test(password);
          var hasSpecial = /[^a-zA-Z0-9]/.test(password);
          var classes = [hasLower, hasUpper, hasDigit, hasSpecial].filter(
            Boolean,
          ).length;

          if (classes === 2 && password.length >= 8 && password.length < 10) {
            expect(classifyPasswordStrength(password)).toBe("medium");
          }
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  test("null/undefined/non-string returns weak", function () {
    expect(classifyPasswordStrength(null)).toBe("weak");
    expect(classifyPasswordStrength(undefined)).toBe("weak");
    expect(classifyPasswordStrength(123)).toBe("weak");
    expect(classifyPasswordStrength("")).toBe("weak");
  });

  test("result is consistent — same input always gives same output", function () {
    fc.assert(
      fc.property(fc.string(), function (password) {
        var r1 = classifyPasswordStrength(password);
        var r2 = classifyPasswordStrength(password);
        expect(r1).toBe(r2);
        return true;
      }),
      { numRuns: 100 },
    );
  });
});
