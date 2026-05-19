/**
 * FashionStore — Auth Page JavaScript
 * Handles: password strength indicator, confirm password match
 * Replaces login.js and register.js
 */
(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // Pure functions (exported for testing)
  // ---------------------------------------------------------------------------

  /**
   * Classify password strength.
   * strong: length >= 10 AND >= 3 character classes
   * medium: length >= 8 AND >= 2 character classes
   * weak: everything else
   * @param {string} password
   * @returns {'weak'|'medium'|'strong'}
   */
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

  /**
   * Check if two passwords match.
   * @param {string} p1
   * @param {string} p2
   * @returns {boolean}
   */
  function passwordsMatch(p1, p2) {
    return p1 === p2;
  }

  // Export for testing
  if (typeof window !== "undefined") {
    window._classifyPasswordStrength = classifyPasswordStrength;
    window._passwordsMatch = passwordsMatch;
  }

  // ---------------------------------------------------------------------------
  // Password strength UI
  // ---------------------------------------------------------------------------

  function updateStrengthUI(strength) {
    try {
      var bar = document.getElementById("password-strength-bar");
      var label = document.getElementById("password-strength-label");
      if (!bar || !label) return;

      bar.className =
        "password-strength__bar password-strength__bar--" + strength;
      label.textContent = strength.charAt(0).toUpperCase() + strength.slice(1);
      label.className =
        "password-strength__label password-strength__label--" + strength;
    } catch (e) {
      /* swallow */
    }
  }

  // ---------------------------------------------------------------------------
  // Initialisation
  // ---------------------------------------------------------------------------

  document.addEventListener("DOMContentLoaded", function () {
    try {
      // Password strength indicator
      var passwordInput = document.getElementById("password");
      if (passwordInput) {
        passwordInput.addEventListener("input", function () {
          try {
            var strength = classifyPasswordStrength(this.value);
            updateStrengthUI(strength);
          } catch (e) {
            /* swallow */
          }
        });
      }

      // Register form: confirm password match
      var registerForm = document.getElementById("registerForm");
      if (registerForm) {
        registerForm.addEventListener("submit", function (e) {
          try {
            var pwd = (document.getElementById("password") || {}).value || "";
            var confirmPwd =
              (document.getElementById("confirmPassword") || {}).value || "";
            var confirmError = document.getElementById("confirm-error");

            if (!passwordsMatch(pwd, confirmPwd)) {
              e.preventDefault();
              if (confirmError)
                confirmError.textContent = "Passwords do not match.";
              var confirmInput = document.getElementById("confirmPassword");
              if (confirmInput) {
                confirmInput.classList.add("form-input--error");
                confirmInput.focus();
              }
            } else {
              if (confirmError) confirmError.textContent = "";
              var confirmInput2 = document.getElementById("confirmPassword");
              if (confirmInput2)
                confirmInput2.classList.remove("form-input--error");
            }
          } catch (err) {
            /* swallow */
          }
        });

        // Clear confirm error on input
        var confirmInput = document.getElementById("confirmPassword");
        if (confirmInput) {
          confirmInput.addEventListener("input", function () {
            try {
              var confirmError = document.getElementById("confirm-error");
              if (confirmError) confirmError.textContent = "";
              this.classList.remove("form-input--error");
            } catch (e) {
              /* swallow */
            }
          });
        }
      }
    } catch (e) {
      /* swallow */
    }
  });
})();
