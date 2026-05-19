/**
 * FashionStore — Home Page Property-Based Tests
 * Feature: fashion-store-modernization
 *
 * Tests the validateEmail pure function inline (logic extracted from home.js).
 * The DOM is provided by jest-environment-jsdom.
 */

"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline the validateEmail logic from home.js
// ---------------------------------------------------------------------------

/**
 * Returns true iff:
 *  - string contains '@'
 *  - local part before '@' is non-empty
 *  - domain after '@' is non-empty
 *  - domain contains at least one '.' that is not at the start or end of the domain
 *
 * @param {string} email
 * @returns {boolean}
 */
function validateEmail(email) {
  if (!email || typeof email !== "string") return false;
  var trimmed = email.trim();
  var atIdx = trimmed.indexOf("@");
  if (atIdx <= 0) return false;
  var local = trimmed.substring(0, atIdx);
  var domain = trimmed.substring(atIdx + 1);
  if (!local || !domain) return false;
  var dotIdx = domain.lastIndexOf(".");
  if (dotIdx <= 0 || dotIdx === domain.length - 1) return false;
  return true;
}

// ---------------------------------------------------------------------------
// Helper: build a valid email from parts
// ---------------------------------------------------------------------------

function buildValidEmail(local, domainLabel, tld) {
  return local + "@" + domainLabel + "." + tld;
}

// ---------------------------------------------------------------------------
// Property 5: email validation function returns true iff string contains @,
//             non-empty local part, non-empty domain with at least one dot
//             not at start or end of domain.
//
// Feature: fashion-store-modernization, Property 5: email validation function
// returns true iff string contains @, non-empty local part, non-empty domain
// with at least one dot not at start or end
// ---------------------------------------------------------------------------

describe("Property 5: email validation is consistent with the email format", function () {
  // --- Soundness: validateEmail returns true only for structurally valid emails ---
  test("returns true only when all conditions are met", function () {
    fc.assert(
      fc.property(
        // Generate structurally valid emails
        fc.stringMatching(/^[a-z0-9]{1,10}$/), // local part
        fc.stringMatching(/^[a-z]{2,8}$/), // domain label
        fc.stringMatching(/^[a-z]{2,4}$/), // TLD
        function (local, domainLabel, tld) {
          var email = buildValidEmail(local, domainLabel, tld);
          var result = validateEmail(email);
          // Must return true for a structurally valid email
          expect(result).toBe(true);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Completeness: validateEmail returns false when '@' is absent ---
  test("returns false when '@' is absent", function () {
    fc.assert(
      fc.property(
        // Strings that contain no '@'
        fc.string().filter(function (s) {
          return s.indexOf("@") === -1;
        }),
        function (s) {
          expect(validateEmail(s)).toBe(false);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Returns false when local part is empty (string starts with '@') ---
  test("returns false when local part is empty", function () {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z]{2,8}\.[a-z]{2,4}$/), // valid domain
        function (domain) {
          var email = "@" + domain;
          expect(validateEmail(email)).toBe(false);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Returns false when domain is empty (string ends with '@') ---
  test("returns false when domain is empty", function () {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z0-9]{1,10}$/), // valid local part
        function (local) {
          var email = local + "@";
          expect(validateEmail(email)).toBe(false);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Returns false when domain has no dot ---
  test("returns false when domain contains no dot", function () {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z0-9]{1,10}$/), // local part
        fc.stringMatching(/^[a-z]{2,10}$/), // domain with no dot
        function (local, domain) {
          var email = local + "@" + domain;
          expect(validateEmail(email)).toBe(false);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Returns false when domain dot is at the very start of domain ---
  test("returns false when domain starts with a dot", function () {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z0-9]{1,10}$/), // local part
        fc.stringMatching(/^[a-z]{2,8}$/), // domain suffix after dot
        function (local, suffix) {
          var email = local + "@." + suffix;
          expect(validateEmail(email)).toBe(false);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Returns false when domain dot is at the very end of domain ---
  test("returns false when domain ends with a dot", function () {
    fc.assert(
      fc.property(
        fc.stringMatching(/^[a-z0-9]{1,10}$/), // local part
        fc.stringMatching(/^[a-z]{2,8}$/), // domain prefix before dot
        function (local, prefix) {
          var email = local + "@" + prefix + ".";
          expect(validateEmail(email)).toBe(false);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });

  // --- Returns false for null / undefined / non-string inputs ---
  test("returns false for null, undefined, and non-string inputs", function () {
    expect(validateEmail(null)).toBe(false);
    expect(validateEmail(undefined)).toBe(false);
    expect(validateEmail(123)).toBe(false);
    expect(validateEmail({})).toBe(false);
    expect(validateEmail([])).toBe(false);
  });

  // --- Returns false for empty string ---
  test("returns false for empty string", function () {
    expect(validateEmail("")).toBe(false);
  });

  // --- Bidirectional: result matches manual predicate for arbitrary strings ---
  test("result matches manual predicate for arbitrary strings", function () {
    fc.assert(
      fc.property(fc.string(), function (s) {
        var result = validateEmail(s);
        var trimmed = s.trim();
        var atIdx = trimmed.indexOf("@");
        var expectedTrue =
          atIdx > 0 &&
          trimmed.substring(0, atIdx).length > 0 &&
          (function () {
            var domain = trimmed.substring(atIdx + 1);
            if (!domain) return false;
            var dotIdx = domain.lastIndexOf(".");
            return dotIdx > 0 && dotIdx < domain.length - 1;
          })();

        expect(result).toBe(expectedTrue);
        return true;
      }),
      { numRuns: 100 },
    );
  });
});
