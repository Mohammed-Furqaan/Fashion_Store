/**
 * FashionStore — Checkout Property-Based Tests
 * Feature: fashion-store-modernization
 * Property 15: validation flags a field iff it is empty or fails its format rule
 */
"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline validateCheckoutForm from checkout.js
// ---------------------------------------------------------------------------

function validateCheckoutForm(fields) {
  var errors = {};

  if (!fields.fullName || fields.fullName.trim().length === 0) {
    errors.fullName = "Full name is required.";
  }
  if (!fields.phone || !/^\d{10}$/.test(fields.phone.trim())) {
    errors.phone = "Please enter a valid 10-digit phone number.";
  }
  if (!fields.addressLine || fields.addressLine.trim().length === 0) {
    errors.addressLine = "Address is required.";
  }
  if (!fields.city || fields.city.trim().length === 0) {
    errors.city = "City is required.";
  }
  if (!fields.state || fields.state.trim().length === 0) {
    errors.state = "State is required.";
  }
  if (!fields.pinCode || !/^\d{6}$/.test(fields.pinCode.trim())) {
    errors.pinCode = "Please enter a valid 6-digit PIN code.";
  }

  return { valid: Object.keys(errors).length === 0, errors: errors };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function validFields() {
  return {
    fullName: "John Doe",
    phone: "9876543210",
    addressLine: "123 Main Street",
    city: "Mumbai",
    state: "Maharashtra",
    pinCode: "400001",
  };
}

// ---------------------------------------------------------------------------
// Property 15: validation flags a field iff it is empty or fails its format rule
// Feature: fashion-store-modernization, Property 15: validation flags a field
// iff it is empty or fails its format rule (phone=10 digits, pinCode=6 digits,
// all others non-empty after trim)
// ---------------------------------------------------------------------------

describe("Property 15: checkout validation flags all and only invalid fields", function () {
  // --- Valid form passes ---
  test("valid form returns valid=true with no errors", function () {
    var result = validateCheckoutForm(validFields());
    expect(result.valid).toBe(true);
    expect(Object.keys(result.errors).length).toBe(0);
  });

  // --- fullName: flagged iff empty after trim ---
  test("fullName: flagged iff empty after trim", function () {
    fc.assert(
      fc.property(fc.string(), function (fullName) {
        var fields = Object.assign({}, validFields(), { fullName: fullName });
        var result = validateCheckoutForm(fields);
        var shouldFlag = !fullName || fullName.trim().length === 0;
        expect("fullName" in result.errors).toBe(shouldFlag);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  // --- phone: flagged iff not exactly 10 digits ---
  test("phone: flagged iff not exactly 10 digits", function () {
    fc.assert(
      fc.property(fc.string(), function (phone) {
        var fields = Object.assign({}, validFields(), { phone: phone });
        var result = validateCheckoutForm(fields);
        var trimmed = phone ? phone.trim() : "";
        var shouldFlag = !/^\d{10}$/.test(trimmed);
        expect("phone" in result.errors).toBe(shouldFlag);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  // --- phone: valid 10-digit strings pass ---
  test("phone: exactly 10 digits always passes", function () {
    fc.assert(
      fc.property(fc.stringMatching(/^\d{10}$/), function (phone) {
        var fields = Object.assign({}, validFields(), { phone: phone });
        var result = validateCheckoutForm(fields);
        expect("phone" in result.errors).toBe(false);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  // --- pinCode: flagged iff not exactly 6 digits ---
  test("pinCode: flagged iff not exactly 6 digits", function () {
    fc.assert(
      fc.property(fc.string(), function (pinCode) {
        var fields = Object.assign({}, validFields(), { pinCode: pinCode });
        var result = validateCheckoutForm(fields);
        var trimmed = pinCode ? pinCode.trim() : "";
        var shouldFlag = !/^\d{6}$/.test(trimmed);
        expect("pinCode" in result.errors).toBe(shouldFlag);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  // --- pinCode: valid 6-digit strings pass ---
  test("pinCode: exactly 6 digits always passes", function () {
    fc.assert(
      fc.property(fc.stringMatching(/^\d{6}$/), function (pinCode) {
        var fields = Object.assign({}, validFields(), { pinCode: pinCode });
        var result = validateCheckoutForm(fields);
        expect("pinCode" in result.errors).toBe(false);
        return true;
      }),
      { numRuns: 100 },
    );
  });

  // --- addressLine, city, state: flagged iff empty after trim ---
  ["addressLine", "city", "state"].forEach(function (fieldName) {
    test(fieldName + ": flagged iff empty after trim", function () {
      fc.assert(
        fc.property(fc.string(), function (value) {
          var fields = Object.assign({}, validFields());
          fields[fieldName] = value;
          var result = validateCheckoutForm(fields);
          var shouldFlag = !value || value.trim().length === 0;
          expect(fieldName in result.errors).toBe(shouldFlag);
          return true;
        }),
        { numRuns: 100 },
      );
    });
  });

  // --- valid=true iff no errors ---
  test("valid is true iff errors object is empty", function () {
    fc.assert(
      fc.property(
        fc.record({
          fullName: fc.string(),
          phone: fc.string(),
          addressLine: fc.string(),
          city: fc.string(),
          state: fc.string(),
          pinCode: fc.string(),
        }),
        function (fields) {
          var result = validateCheckoutForm(fields);
          var hasErrors = Object.keys(result.errors).length > 0;
          expect(result.valid).toBe(!hasErrors);
          return true;
        },
      ),
      { numRuns: 100 },
    );
  });
});
