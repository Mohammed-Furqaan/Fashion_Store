<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!-- Google Fonts: Inter, Poppins, Urbanist -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<!-- Preconnect for product images CDN -->
<link rel="preconnect" href="https://images.pexels.com" crossorigin>
<link rel="dns-prefetch" href="https://images.pexels.com">
<!-- Global Design System -->
<link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/global.css">

<nav class="navbar" id="main-navbar" aria-label="Main navigation">
  <div class="navbar__inner">

    <!-- Brand Logo -->
    <a href="${pageContext.request.contextPath}/home" class="navbar__brand" aria-label="FashionStore home">
      FashionStore
    </a>

    <!-- Desktop Navigation Links -->
    <ul class="navbar__nav" role="list">
      <li>
        <a href="${pageContext.request.contextPath}/home" class="navbar__link" data-nav-link>
          Home
        </a>
      </li>
      <li>
        <a href="${pageContext.request.contextPath}/products" class="navbar__link" data-nav-link>
          Products
        </a>
      </li>
      <li>
        <a href="${pageContext.request.contextPath}/cart" class="navbar__link navbar__cart-badge" data-nav-link aria-label="Cart<c:if test="${sessionScope.cartItemCount > 0}">, ${sessionScope.cartItemCount} items</c:if>">
          Cart
          <c:if test="${sessionScope.cartItemCount > 0}">
            <span class="badge" aria-hidden="true">${sessionScope.cartItemCount}</span>
          </c:if>
        </a>
      </li>
      <li>
        <a href="${pageContext.request.contextPath}/orders" class="navbar__link" data-nav-link>
          Orders
        </a>
      </li>
    </ul>

    <!-- User Section (desktop) -->
    <div class="navbar__user">
      <c:if test="${not empty sessionScope.loggedInUser}">
        <span class="navbar__greeting">Hi, ${sessionScope.loggedInUser.fullName}</span>
        <form action="${pageContext.request.contextPath}/logout" method="post" style="margin:0;">
          <button type="submit" class="navbar__logout">Logout</button>
        </form>
      </c:if>
      <c:if test="${empty sessionScope.loggedInUser}">
        <a href="${pageContext.request.contextPath}/login" class="btn btn--primary" style="padding: var(--space-2) var(--space-4); font-size: var(--font-size-xs);">Login</a>
      </c:if>
    </div>

    <!-- Hamburger Button (mobile only) -->
    <button
      class="navbar__hamburger"
      id="navbar-hamburger"
      aria-expanded="false"
      aria-controls="navbar-drawer"
      aria-label="Open navigation menu"
    >
      <span class="navbar__hamburger-line"></span>
      <span class="navbar__hamburger-line"></span>
      <span class="navbar__hamburger-line"></span>
    </button>

  </div><!-- /.navbar__inner -->
</nav>

<!-- Mobile Drawer -->
<div class="navbar__drawer" id="navbar-drawer" role="dialog" aria-modal="true" aria-label="Navigation menu">
  <div class="navbar__drawer-overlay" id="navbar-drawer-overlay"></div>
  <div class="navbar__drawer-panel">

    <div class="navbar__drawer-header">
      <a href="${pageContext.request.contextPath}/home" class="navbar__brand">FashionStore</a>
      <button class="navbar__drawer-close" id="navbar-drawer-close" aria-label="Close navigation menu">
        &#x2715;
      </button>
    </div>

    <nav class="navbar__drawer-nav" aria-label="Mobile navigation">
      <a href="${pageContext.request.contextPath}/home" class="navbar__drawer-link" data-drawer-link>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
        Home
      </a>
      <a href="${pageContext.request.contextPath}/products" class="navbar__drawer-link" data-drawer-link>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
        Products
      </a>
      <a href="${pageContext.request.contextPath}/cart" class="navbar__drawer-link" data-drawer-link>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
        Cart
        <c:if test="${sessionScope.cartItemCount > 0}">
          <span class="badge">${sessionScope.cartItemCount}</span>
        </c:if>
      </a>
      <a href="${pageContext.request.contextPath}/orders" class="navbar__drawer-link" data-drawer-link>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
        Orders
      </a>
    </nav>

    <div class="navbar__drawer-footer">
      <c:if test="${not empty sessionScope.loggedInUser}">
        <p class="navbar__drawer-user">Hi, ${sessionScope.loggedInUser.fullName}</p>
        <form action="${pageContext.request.contextPath}/logout" method="post" style="margin:0;">
          <button type="submit" class="btn btn--secondary" style="width:100%;">Logout</button>
        </form>
      </c:if>
      <c:if test="${empty sessionScope.loggedInUser}">
        <a href="${pageContext.request.contextPath}/login" class="btn btn--primary" style="width:100%; justify-content:center;">Login</a>
      </c:if>
    </div>

  </div><!-- /.navbar__drawer-panel -->
</div><!-- /.navbar__drawer -->

<!-- Scroll-to-top button -->
<button id="scroll-to-top" aria-label="Scroll to top" title="Scroll to top">
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <polyline points="18 15 12 9 6 15"/>
  </svg>
</button>
