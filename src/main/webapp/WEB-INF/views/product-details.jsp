<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${product.name} &mdash; FashionStore</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/global.css">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/product-details.css">
</head>
<body>

  <jsp:include page="/WEB-INF/views/partials/navbar.jsp" />

  <div class="container">

    <%-- Breadcrumb --%>
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol class="breadcrumb__list">
        <li class="breadcrumb__item">
          <a href="${pageContext.request.contextPath}/home" class="breadcrumb__link">Home</a>
        </li>
        <li class="breadcrumb__sep" aria-hidden="true">&rsaquo;</li>
        <li class="breadcrumb__item">
          <a href="${pageContext.request.contextPath}/products" class="breadcrumb__link">Products</a>
        </li>
        <li class="breadcrumb__sep" aria-hidden="true">&rsaquo;</li>
        <li class="breadcrumb__item breadcrumb__item--current" aria-current="page">${product.name}</li>
      </ol>
    </nav>

    <%-- Product Detail Layout --%>
    <div class="product-detail">

      <%-- Image Column --%>
      <div class="product-detail__image-col">
        <div class="product-detail__image-wrap">
          <img
            data-smart-image
            data-src="${product.imageUrl}"
            data-category="${not empty category ? category.name : 'fashion'}"
            data-product-name="${product.name}"
            alt="${product.name}"
            class="product-detail__image skeleton"
          >
        </div>
      </div>

      <%-- Info Column --%>
      <div class="product-detail__info-col">

        <p class="product-detail__brand">${product.brand}</p>
        <h1 class="product-detail__name">${product.name}</h1>

        <%-- Star Rating (static) --%>
        <div class="product-detail__rating" aria-label="Rating: 4 out of 5 stars">
          <span class="stars" aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9734;</span>
          <span class="product-detail__rating-count">(4.0)</span>
        </div>

        <%-- Price --%>
        <div class="product-detail__price-wrap">
          <span id="displayed-price" class="product-detail__price">
            <c:if test="${not empty variants}">
              &#8377;<fmt:formatNumber value="${variants[0].price}" pattern="#,##0.00"/>
            </c:if>
          </span>
          <c:if test="${product.discountPercent > 0}">
            <span class="product-detail__discount-badge">${product.discountPercent}% OFF</span>
          </c:if>
        </div>
        <%-- Out of stock label — always hidden by default, shown by JS only when needed --%>
        <span id="out-of-stock-label" class="product-detail__out-of-stock" hidden></span>

        <%-- Description --%>
        <p class="product-detail__description">${product.description}</p>

        <%-- Size Chips --%>
        <c:if test="${not empty variants}">
          <div class="product-detail__section">
            <h2 class="product-detail__section-title">Select Size</h2>
            <div class="product-detail__chips" role="group" aria-label="Select size">
              <c:forEach var="v" items="${variants}">
                <button
                  class="size-chip"
                  data-variant-id="${v.variantId}"
                  data-price="${v.price}"
                  data-stock="${v.stockQuantity}"
                  aria-pressed="false"
                  <c:if test="${v.stockQuantity == 0}">disabled aria-disabled="true"</c:if>
                >
                  ${v.size}
                  <c:if test="${v.stockQuantity == 0}"><span class="sr-only"> (Out of stock)</span></c:if>
                </button>
              </c:forEach>
            </div>
          </div>
        </c:if>

        <%-- Quantity Stepper --%>
        <div class="product-detail__section">
          <h2 class="product-detail__section-title">Quantity</h2>
          <div class="qty-stepper" role="group" aria-label="Quantity">
            <button class="qty-stepper__btn" id="qty-minus" aria-label="Decrease quantity">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <input
              type="number"
              id="qty-input"
              class="qty-stepper__input"
              value="1"
              min="1"
              aria-label="Quantity"
            >
            <button class="qty-stepper__btn" id="qty-plus" aria-label="Increase quantity">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          </div>
        </div>

        <%-- Add to Cart + Wishlist --%>
        <div class="product-detail__actions">
          <form id="add-to-cart-form" method="post" action="${pageContext.request.contextPath}/add-to-cart">
            <input type="hidden" id="selected-variant-id" name="variantId"
              value="${not empty variants ? variants[0].variantId : ''}">
            <input type="hidden" id="selected-quantity" name="quantity" value="1">
            <button
              type="submit"
              id="add-to-cart-btn"
              class="btn btn--primary product-detail__add-btn"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>
              Add to Cart
            </button>
          </form>
          <button
            class="btn btn--secondary product-detail__wishlist-btn"
            data-wishlist-id="${product.productId}"
            aria-pressed="false"
            aria-label="Add ${product.name} to wishlist"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
            Wishlist
          </button>
        </div>

      </div><%-- /.product-detail__info-col --%>
    </div><%-- /.product-detail --%>

    <%-- Related Products --%>
    <c:if test="${not empty relatedProducts}">
      <section class="related-products" aria-labelledby="related-heading">
        <h2 class="related-products__title" id="related-heading">You May Also Like</h2>
        <div class="related-products__grid">
          <c:forEach var="rp" items="${relatedProducts}">
            <article class="product-card" aria-label="${rp.name}">
              <div class="product-card__image-wrap">
                <img
                  data-smart-image
                  data-src="${rp.imageUrl}"
                  data-category="${not empty category ? category.name : 'fashion'}"
                  data-product-name="${rp.name}"
                  alt="${rp.name}"
                  class="product-card__image skeleton"
                >
                <c:if test="${rp.discountPercent > 0}">
                  <span class="product-card__badge">${rp.discountPercent}% OFF</span>
                </c:if>
                <button
                  class="product-card__wishlist"
                  data-wishlist-id="${rp.productId}"
                  aria-pressed="false"
                  aria-label="Add ${rp.name} to wishlist"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </button>
              </div>
              <div class="product-card__info">
                <p class="product-card__brand">${rp.brand}</p>
                <h3 class="product-card__name">
                  <a href="${pageContext.request.contextPath}/product-details?id=${rp.productId}">${rp.name}</a>
                </h3>
                <div class="product-card__price">
                  <span class="price-current">View Details</span>
                </div>
              </div>
            </article>
          </c:forEach>
        </div>
      </section>
    </c:if>

    <%-- Recently Viewed --%>
    <section class="recently-viewed" id="recently-viewed-section" aria-labelledby="rv-heading" hidden>
      <h2 class="related-products__title" id="rv-heading">Recently Viewed</h2>
      <div id="recently-viewed" class="related-products__grid"></div>
    </section>

  </div><%-- /.container --%>

  <%-- Embedded data --%>
  <script id="variants-data" type="application/json">${variantsJson}</script>
  <script>var CURRENT_PRODUCT_ID = ${product.productId};</script>

  <jsp:include page="/WEB-INF/views/partials/footer.jsp" />
  <jsp:include page="/WEB-INF/views/partials/scripts.jsp" />
  <script src="${pageContext.request.contextPath}/assets/js/product-details.js" defer></script>

</body>
</html>
