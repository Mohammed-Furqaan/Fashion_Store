<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Register &mdash; FashionStore</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Urbanist:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --yellow: #D4A017;
      --yellow-light: #F0C040;
      --black: #0f0f0f;
      --gray: #6b7280;
      --border: #e5e7eb;
    }

    body {
      font-family: 'Inter', sans-serif;
      background: #f5f0e8;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .auth-card {
      display: grid;
      grid-template-columns: 1fr 1fr;
      width: 100%;
      max-width: 960px;
      min-height: 620px;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 32px 80px rgba(0,0,0,0.18);
    }

    /* LEFT — Same image as login */
    .auth-image {
      position: relative;
      overflow: hidden;
      background: #c8a000;
    }

    .auth-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center top;
      display: block;
      mix-blend-mode: luminosity;
      opacity: 0.9;
    }

    .auth-image::before {
      content: '';
      position: absolute;
      inset: 0;
      background: rgba(196, 160, 0, 0.35);
      z-index: 1;
    }

    .auth-image__brand {
      position: absolute;
      bottom: 36px;
      left: 36px;
      z-index: 2;
    }

    .auth-image__logo {
      font-family: 'Urbanist', sans-serif;
      font-size: 1.75rem;
      font-weight: 900;
      color: #fff;
      text-decoration: none;
      display: block;
      letter-spacing: -0.02em;
      text-shadow: 0 2px 8px rgba(0,0,0,0.3);
    }

    .auth-image__tagline {
      font-size: 0.85rem;
      color: rgba(255,255,255,0.85);
      margin-top: 4px;
    }

    /* RIGHT — Form */
    .auth-form {
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 40px 48px;
      overflow-y: auto;
    }

    .auth-form__inner {
      width: 100%;
      max-width: 340px;
    }

    .auth-form__brand {
      font-family: 'Urbanist', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      color: var(--black);
      text-align: center;
      margin-bottom: 24px;
    }

    .auth-form__headline {
      font-family: 'Urbanist', sans-serif;
      font-size: 1.6rem;
      font-weight: 800;
      color: var(--black);
      line-height: 1.2;
      margin-bottom: 6px;
    }

    .auth-form__headline span { color: var(--yellow); }

    .auth-form__sub {
      font-size: 0.82rem;
      color: var(--gray);
      margin-bottom: 24px;
    }

    .alert {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 500;
      margin-bottom: 16px;
    }
    .alert--error { background: #fff0f0; color: #c1121f; border: 1px solid rgba(193,18,31,0.15); }
    .alert--success { background: #f0fdf4; color: #166534; border: 1px solid rgba(22,101,52,0.15); }

    .input-group {
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1.5px solid var(--border);
      padding: 10px 0;
      margin-bottom: 16px;
      transition: border-color 0.2s;
    }

    .input-group:focus-within { border-bottom-color: var(--yellow); }

    .input-group svg { color: #9ca3af; flex-shrink: 0; }

    .input-group input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 0.88rem;
      color: var(--black);
      background: transparent;
      font-family: 'Inter', sans-serif;
    }

    .input-group input::placeholder { color: #9ca3af; }

    /* Password strength */
    .pwd-strength {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-top: -8px;
      margin-bottom: 12px;
    }
    .pwd-strength__bar {
      flex: 1; height: 3px; background: #e5e7eb; border-radius: 99px; overflow: hidden; position: relative;
    }
    .pwd-strength__bar::after {
      content: ''; position: absolute; top: 0; left: 0; height: 100%;
      border-radius: 99px; transition: width 0.3s, background 0.3s; width: 0;
    }
    .pwd-strength__bar--weak::after { width: 33%; background: #ef4444; }
    .pwd-strength__bar--medium::after { width: 66%; background: #f59e0b; }
    .pwd-strength__bar--strong::after { width: 100%; background: #22c55e; }
    .pwd-strength__label { font-size: 0.7rem; font-weight: 600; white-space: nowrap; }
    .pwd-strength__label--weak { color: #ef4444; }
    .pwd-strength__label--medium { color: #f59e0b; }
    .pwd-strength__label--strong { color: #22c55e; }

    .field-error { font-size: 0.72rem; color: #c1121f; display: block; margin-top: -10px; margin-bottom: 10px; }

    .auth-btn {
      width: 100%;
      padding: 14px;
      background: var(--black);
      color: #fff;
      border: none;
      border-radius: 8px;
      font-size: 0.95rem;
      font-weight: 700;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      letter-spacing: 0.02em;
      transition: background 0.2s, transform 0.1s;
      margin-top: 8px;
    }
    .auth-btn:hover { background: var(--yellow); color: var(--black); }
    .auth-btn:active { transform: scale(0.98); }

    .auth-divider {
      display: flex; align-items: center; gap: 12px;
      margin: 20px 0 16px; color: #d1d5db; font-size: 0.75rem;
    }
    .auth-divider::before, .auth-divider::after { content: ''; flex: 1; height: 1px; background: var(--border); }

    .auth-switch { text-align: center; font-size: 0.82rem; color: var(--gray); }
    .auth-switch a { color: var(--black); font-weight: 700; text-decoration: none; }
    .auth-switch a:hover { color: var(--yellow); }

    @media (max-width: 640px) {
      .auth-card { grid-template-columns: 1fr; max-width: 420px; }
      .auth-image { display: none; }
      .auth-form { padding: 36px 24px; }
    }
  </style>
</head>
<body>

  <div class="auth-card">

    <!-- LEFT: Same man in yellow jacket image -->
    <div class="auth-image">
      <img
        class = "login01"
        src="assets/images/login.jpg"
        alt="Fashion"
      >
      <div class="auth-image__brand">
        <a href="${pageContext.request.contextPath}/home" class="auth-image__logo">FashionStore</a>
        <p class="auth-image__tagline">Your Premium Fashion Destination</p>
      </div>
    </div>

    <!-- RIGHT: Register Form -->
    <div class="auth-form">
      <div class="auth-form__inner">

        <p class="auth-form__brand">FashionStore</p>

        <h1 class="auth-form__headline">
          Join the<br>
          <span>fashion community</span>
        </h1>
        <p class="auth-form__sub">Create your account to start shopping</p>

        <c:if test="${not empty error}">
          <div class="alert alert--error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            ${error}
          </div>
        </c:if>
        <c:if test="${not empty success}">
          <div class="alert alert--success">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
            ${success}
          </div>
        </c:if>

        <form id="registerForm" method="post" action="${pageContext.request.contextPath}/register" novalidate>

          <div class="input-group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input type="text" name="fullName" placeholder="Full name" autocomplete="name" required>
          </div>

          <div class="input-group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <input type="email" name="email" placeholder="Email address" autocomplete="email" required>
          </div>

          <div class="input-group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.5 19.79 19.79 0 0 1 1.61 4.9 2 2 0 0 1 3.6 2.69h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 10a16 16 0 0 0 6 6l.92-.92a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 21.73 17z"/></svg>
            <input type="tel" name="phone" placeholder="Phone number" autocomplete="tel" required>
          </div>

          <div class="input-group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input type="password" id="password" name="password" placeholder="Password" autocomplete="new-password" required>
          </div>
          <div class="pwd-strength" id="password-strength" aria-live="polite">
            <div class="pwd-strength__bar" id="password-strength-bar"></div>
            <span class="pwd-strength__label" id="password-strength-label"></span>
          </div>

          <div class="input-group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input type="password" id="confirmPassword" name="confirmPassword" placeholder="Confirm password" autocomplete="new-password" required>
          </div>
          <span class="field-error" id="confirm-error" role="alert"></span>

          <button type="submit" class="auth-btn">Create Account</button>

        </form>

        <div class="auth-divider">or</div>

        <p class="auth-switch">
          Already have an account? <a href="${pageContext.request.contextPath}/login">Sign in</a>
        </p>

      </div>
    </div>

  </div>

  <script src="${pageContext.request.contextPath}/assets/js/auth.js" defer></script>
</body>
</html>
