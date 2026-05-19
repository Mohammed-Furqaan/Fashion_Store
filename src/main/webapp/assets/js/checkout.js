/**
 * FashionStore — Checkout Page JavaScript
 * Handles: client-side form validation
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Pure validation function (exported for testing)
  // ---------------------------------------------------------------------------

  /**
   * Validate checkout form fields.
   * @param {{fullName:string, phone:string, addressLine:string, city:string, state:string, pinCode:string}} fields
   * @returns {{valid: boolean, errors: Object.<string, string>}}
   */
  function validateCheckoutForm(fields) {
    var errors = {};

    // fullName: non-empty after trim
    if (!fields.fullName || fields.fullName.trim().length === 0) {
      errors.fullName = "Full name is required.";
    }

    // phone: exactly 10 digits
    if (!fields.phone || !/^\d{10}$/.test(fields.phone.trim())) {
      errors.phone = "Please enter a valid 10-digit phone number.";
    }

    // addressLine: non-empty after trim
    if (!fields.addressLine || fields.addressLine.trim().length === 0) {
      errors.addressLine = "Address is required.";
    }

    // city: non-empty after trim
    if (!fields.city || fields.city.trim().length === 0) {
      errors.city = "City is required.";
    }

    // state: non-empty after trim
    if (!fields.state || fields.state.trim().length === 0) {
      errors.state = "State is required.";
    }

    // pinCode: exactly 6 digits
    if (!fields.pinCode || !/^\d{6}$/.test(fields.pinCode.trim())) {
      errors.pinCode = "Please enter a valid 6-digit PIN code.";
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors,
    };
  }

  // Export for testing
  if (typeof window !== "undefined") {
    window._validateCheckoutForm = validateCheckoutForm;
  }

  // ---------------------------------------------------------------------------
  // DOM helpers
  // ---------------------------------------------------------------------------

  function showError(fieldId, message) {
    try {
      var input = document.getElementById(fieldId);
      var errorEl = document.getElementById(fieldId + "-error");
      if (input) input.classList.add("form-input--error");
      if (errorEl) errorEl.textContent = message;
    } catch (e) {
      /* swallow */
    }
  }

  function clearError(fieldId) {
    try {
      var input = document.getElementById(fieldId);
      var errorEl = document.getElementById(fieldId + "-error");
      if (input) input.classList.remove("form-input--error");
      if (errorEl) errorEl.textContent = "";
    } catch (e) {
      /* swallow */
    }
  }

  function clearAllErrors() {
    ["fullName", "phone", "addressLine", "city", "state", "pinCode"].forEach(
      clearError,
    );
  }

  // ---------------------------------------------------------------------------
  // Initialisation
  // ---------------------------------------------------------------------------

  document.addEventListener("DOMContentLoaded", function () {
    try {
      var form = document.getElementById("checkout-form");
      if (!form) return;

      // Clear errors on field focus
      ["fullName", "phone", "addressLine", "city", "state", "pinCode"].forEach(
        function (fieldId) {
          var input = document.getElementById(fieldId);
          if (input) {
            input.addEventListener("focus", function () {
              clearError(fieldId);
            });
          }
        },
      );

      // Form submit validation
      form.addEventListener("submit", function (e) {
        try {
          clearAllErrors();

          var fields = {
            fullName: (document.getElementById("fullName") || {}).value || "",
            phone: (document.getElementById("phone") || {}).value || "",
            addressLine:
              (document.getElementById("addressLine") || {}).value || "",
            city: (document.getElementById("city") || {}).value || "",
            state: (document.getElementById("state") || {}).value || "",
            pinCode: (document.getElementById("pinCode") || {}).value || "",
          };

          var result = validateCheckoutForm(fields);

          if (!result.valid) {
            e.preventDefault();
            Object.keys(result.errors).forEach(function (fieldId) {
              showError(fieldId, result.errors[fieldId]);
            });
            // Focus first error field
            var firstError = Object.keys(result.errors)[0];
            var firstInput = document.getElementById(firstError);
            if (firstInput) firstInput.focus();
          }
        } catch (err) {
          /* swallow */
        }
      });
    } catch (e) {
      /* swallow */
    }
  });
})();
