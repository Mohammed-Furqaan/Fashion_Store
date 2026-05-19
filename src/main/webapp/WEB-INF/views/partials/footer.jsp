<%@ page language="java" contentType="text/html; charset=UTF-8"
pageEncoding="UTF-8" %>
<footer class="site-footer" aria-label="Site footer">
  <div class="site-footer__inner container">
    <!-- Brand Column -->
    <div class="site-footer__brand">
      <a
        href="${pageContext.request.contextPath}/home"
        class="site-footer__logo"
        aria-label="FashionStore home"
      >
        FashionStore
      </a>
      <p class="site-footer__tagline">Your Premium Fashion Destination</p>
      <div class="site-footer__social" aria-label="Social media links">
        <!-- Instagram -->
        <a
          href="https://www.instagram.com/furqaannnnnnnn_/"
          class="site-footer__social-link"
          aria-label="Follow us on Instagram"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
          </svg>
        </a>

        <!-- Twitter / X -->
        <a
          href="https://x.com/Md_Furqaan_"
          class="site-footer__social-link"
          aria-label="Follow us on Twitter"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"
            />
          </svg>
        </a>

        <!-- Pinterest -->
        <a
          href="https://in.pinterest.com/furqaannnn/"
          class="site-footer__social-link"
          aria-label="Follow us on Pinterest"
          target="_blank"
          rel="noopener noreferrer"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <path
              d="M12 2C6.48 2 2 6.48 2 12c0 4.24 2.65 7.86 6.39 9.29-.09-.78-.17-1.98.04-2.83.18-.77 1.22-5.17 1.22-5.17s-.31-.62-.31-1.54c0-1.45.84-2.53 1.88-2.53.89 0 1.32.67 1.32 1.47 0 .9-.57 2.24-.87 3.48-.25 1.04.52 1.88 1.54 1.88 1.85 0 3.09-2.37 3.09-5.17 0-2.14-1.44-3.64-3.5-3.64-2.38 0-3.78 1.79-3.78 3.63 0 .72.28 1.49.62 1.91.07.08.08.15.06.23-.06.26-.2.82-.23.94-.04.15-.13.18-.3.11-1.12-.52-1.82-2.17-1.82-3.49 0-2.84 2.06-5.44 5.94-5.44 3.12 0 5.55 2.22 5.55 5.19 0 3.1-1.95 5.59-4.66 5.59-.91 0-1.77-.47-2.06-1.03l-.56 2.09c-.2.78-.75 1.76-1.12 2.35.85.26 1.75.4 2.68.4 5.52 0 10-4.48 10-10S17.52 2 12 2z"
            />
          </svg>
        </a>
      </div>
    </div>

    <!-- Shop Column -->
    <div class="site-footer__col">
      <h3 class="site-footer__col-title">Shop</h3>
      <ul class="site-footer__links" role="list">
        <li>
          <a
            href="${pageContext.request.contextPath}/home"
            class="site-footer__link"
            >Home</a
          >
        </li>
        <li>
          <a
            href="${pageContext.request.contextPath}/products"
            class="site-footer__link"
            >All Products</a
          >
        </li>
        <li>
          <a
            href="${pageContext.request.contextPath}/products?category=1"
            class="site-footer__link"
            >Men</a
          >
        </li>
        <li>
          <a
            href="${pageContext.request.contextPath}/products?category=2"
            class="site-footer__link"
            >Women</a
          >
        </li>
        <li>
          <a
            href="${pageContext.request.contextPath}/products?category=3"
            class="site-footer__link"
            >Kids</a
          >
        </li>
      </ul>
    </div>

    <!-- Account Column -->
    <div class="site-footer__col">
      <h3 class="site-footer__col-title">Account</h3>
      <ul class="site-footer__links" role="list">
        <li>
          <a
            href="${pageContext.request.contextPath}/cart"
            class="site-footer__link"
            >Cart</a
          >
        </li>
        <li>
          <a
            href="${pageContext.request.contextPath}/orders"
            class="site-footer__link"
            >My Orders</a
          >
        </li>
        <li>
          <a
            href="${pageContext.request.contextPath}/login"
            class="site-footer__link"
            >Login</a
          >
        </li>
        <li>
          <a
            href="${pageContext.request.contextPath}/register"
            class="site-footer__link"
            >Register</a
          >
        </li>
      </ul>
    </div>

    <!-- About Column -->
    <div class="site-footer__col">
      <h3 class="site-footer__col-title">About</h3>
      <ul class="site-footer__links" role="list">
        <li>
          <a
            href="https://www.instagram.com/furqaannnnnnnn_/"
            class="site-footer__link"
            target="_blank"
            rel="noopener noreferrer"
            >About Us</a
          >
        </li>
        <li>
          <a href="mailto:contact@fashionstore.com" class="site-footer__link"
            >Contact</a
          >
        </li>
        <li>
          <a
            href="https://in.pinterest.com/furqaannnn/"
            class="site-footer__link"
            target="_blank"
            rel="noopener noreferrer"
            >Privacy Policy</a
          >
        </li>
        <li>
          <a
            href="https://x.com/Md_Furqaan_"
            class="site-footer__link"
            target="_blank"
            rel="noopener noreferrer"
            >Terms of Service</a
          >
        </li>
        <li>
          <a href="mailto:returns@fashionstore.com" class="site-footer__link"
            >Returns &amp; Exchanges</a
          >
        </li>
      </ul>
    </div>
  </div>

  <div class="site-footer__bottom">
    <div class="container">
      <p class="site-footer__copyright">
        &copy; 2024 FashionStore. All rights reserved.
      </p>
    </div>
  </div>
</footer>

<style>
  .site-footer {
    background-color: var(--color-brand-black);
    color: var(--color-gray-400);
    padding-top: var(--space-16);
  }
  .site-footer__inner {
    display: grid;
    grid-template-columns: 1fr;
    gap: var(--space-10);
    padding-bottom: var(--space-12);
  }
  @media (min-width: 480px) {
    .site-footer__inner {
      grid-template-columns: repeat(2, 1fr);
    }
  }
  @media (min-width: 1024px) {
    .site-footer__inner {
      grid-template-columns: 2fr 1fr 1fr 1fr;
    }
  }
  .site-footer__logo {
    font-family: var(--font-heading);
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-bold);
    color: var(--color-white);
    text-decoration: none;
    display: inline-block;
    margin-bottom: var(--space-3);
    letter-spacing: -0.02em;
  }
  .site-footer__logo:hover {
    color: var(--color-accent);
  }
  .site-footer__tagline {
    font-size: var(--font-size-sm);
    color: var(--color-gray-500);
    margin-bottom: var(--space-6);
    line-height: 1.5;
  }
  .site-footer__social {
    display: flex;
    gap: var(--space-3);
  }
  .site-footer__social-link {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: var(--radius-full);
    background-color: var(--color-gray-800);
    color: var(--color-gray-400);
    transition:
      background-color var(--transition-fast),
      color var(--transition-fast);
  }
  .site-footer__social-link:hover {
    background-color: var(--color-accent);
    color: var(--color-white);
  }
  .site-footer__col-title {
    font-family: var(--font-heading);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-semibold);
    color: var(--color-white);
    text-transform: uppercase;
    letter-spacing: 0.08em;
    margin-bottom: var(--space-4);
  }
  .site-footer__links {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
  }
  .site-footer__link {
    font-size: var(--font-size-sm);
    color: var(--color-gray-500);
    text-decoration: none;
    transition: color var(--transition-fast);
    line-height: 1.4;
  }
  .site-footer__link:hover {
    color: var(--color-white);
  }
  .site-footer__bottom {
    border-top: 1px solid var(--color-gray-800);
    padding-block: var(--space-6);
  }
  .site-footer__copyright {
    font-size: var(--font-size-xs);
    color: var(--color-gray-600);
    text-align: center;
    margin: 0;
  }
</style>
