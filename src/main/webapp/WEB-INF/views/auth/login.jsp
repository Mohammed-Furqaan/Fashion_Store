<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Login &mdash; FashionStore</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Urbanist:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --yellow: #D4A017;
      --yellow-light: #F0C040;
      --yellow-bg: #FFF8E1;
      --black: #0f0f0f;
      --gray: #6b7280;
      --border: #e5e7eb;
      --input-bg: #f9fafb;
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

    /* Outer card — matches Dribbble floating card style */
    .auth-card {
      display: grid;
      grid-template-columns: 1fr 1fr;
      width: 100%;
      max-width: 960px;
      min-height: 580px;
      border-radius: 24px;
      overflow: hidden;
      box-shadow: 0 32px 80px rgba(0,0,0,0.18);
    }

    /* LEFT — Image panel with yellow overlay tint */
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

    /* Yellow color overlay — matches the Dribbble yellow tint */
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
      font-weight: 400;
    }

    /* RIGHT — Form panel */
    .auth-form {
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 52px 48px;
    }

    .auth-form__inner {
      width: 100%;
      max-width: 340px;
    }

    /* Brand name at top — like INFUSE in the template */
    .auth-form__brand {
      font-family: 'Urbanist', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      color: var(--black);
      text-align: center;
      margin-bottom: 32px;
    }

    .auth-form__headline {
      font-family: 'Urbanist', sans-serif;
      font-size: 1.75rem;
      font-weight: 800;
      color: var(--black);
      line-height: 1.2;
      margin-bottom: 6px;
    }

    .auth-form__headline span {
      color: var(--yellow);
    }

    .auth-form__sub {
      font-size: 0.85rem;
      color: var(--gray);
      margin-bottom: 32px;
    }

    /* Alert */
    .alert {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 0.8rem;
      font-weight: 500;
      margin-bottom: 20px;
      background: #fff0f0;
      color: #c1121f;
      border: 1px solid rgba(193,18,31,0.15);
    }

    /* Input group — icon + underline style like Dribbble */
    .input-group {
      display: flex;
      align-items: center;
      gap: 12px;
      border-bottom: 1.5px solid var(--border);
      padding: 10px 0;
      margin-bottom: 20px;
      transition: border-color 0.2s;
    }

    .input-group:focus-within {
      border-bottom-color: var(--yellow);
    }

    .input-group svg {
      color: #9ca3af;
      flex-shrink: 0;
    }

    .input-group input {
      flex: 1;
      border: none;
      outline: none;
      font-size: 0.9rem;
      color: var(--black);
      background: transparent;
      font-family: 'Inter', sans-serif;
    }

    .input-group input::placeholder {
      color: #9ca3af;
    }

    /* Submit button */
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

    /* Divider */
    .auth-divider {
      display: flex;
      align-items: center;
      gap: 12px;
      margin: 24px 0 20px;
      color: #d1d5db;
      font-size: 0.75rem;
    }
    .auth-divider::before, .auth-divider::after {
      content: ''; flex: 1; height: 1px; background: var(--border);
    }

    /* Switch link */
    .auth-switch {
      text-align: center;
      font-size: 0.82rem;
      color: var(--gray);
    }
    .auth-switch a {
      color: var(--black);
      font-weight: 700;
      text-decoration: none;
    }
    .auth-switch a:hover { color: var(--yellow); }

    @media (max-width: 640px) {
      .auth-card { grid-template-columns: 1fr; max-width: 420px; }
      .auth-image { display: none; }
      .auth-form { padding: 40px 28px; }
    }
  </style>
</head>
<body>

  <div class="auth-card">

    <!-- LEFT: Man in yellow jacket image -->
    <div class="auth-image">
      <img class="login01"
        src="assets/images/login.jpg"
        alt="Fashion"
      >
      <div class="auth-image__brand">
        <a href="${pageContext.request.contextPath}/home" class="auth-image__logo">FashionStore</a>
        <p class="auth-image__tagline">Your Premium Fashion Destination</p>
      </div>
    </div>

    <!-- RIGHT: Login Form -->
    <div class="auth-form">
      <div class="auth-form__inner">

        <p class="auth-form__brand">FashionStore</p>

        <h1 class="auth-form__headline">
          Discover the<br>
          <span>latest trends now</span>
        </h1>
        <p class="auth-form__sub">Sign in to continue shopping</p>

        <c:if test="${not empty error}">
          <div class="alert">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            ${error}
          </div>
        </c:if>

        <form method="post" action="${pageContext.request.contextPath}/login" novalidate>

          <div class="input-group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
            <input type="email" name="email" placeholder="Email address" autocomplete="email" required>
          </div>

          <div class="input-group">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input type="password" name="password" placeholder="Password" autocomplete="current-password" required>
          </div>

          <button type="submit" class="auth-btn">Sign in</button>

        </form>

        <div class="auth-divider">or</div>

        <p class="auth-switch">
          Don't have an account? <a href="${pageContext.request.contextPath}/register">Sign up</a>
        </p>

      </div>
    </div>

  </div>

  <script src="${pageContext.request.contextPath}/assets/js/auth.js" defer></script>
</body>
</html>
