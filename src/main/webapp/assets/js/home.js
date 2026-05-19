/**
 * FashionStore — Home Page JavaScript
 * Handles newsletter subscription validation
 */
(function () {
  "use strict";

  // Exported for testing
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

  // Attach to window for testing
  if (typeof window !== "undefined") {
    window._validateEmail = validateEmail;
  }

  document.addEventListener("DOMContentLoaded", function () {
    try {
      var form = document.getElementById("newsletter-form");
      var input = document.getElementById("newsletter-email");
      if (!form || !input) return;

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        try {
          var email = input.value;
          if (validateEmail(email)) {
            if (window.Toast)
              window.Toast.show("Thanks for subscribing!", "success");
            input.value = "";
          } else {
            if (window.Toast)
              window.Toast.show("Please enter a valid email address.", "error");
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
