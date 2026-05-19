<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Cart &mdash; FashionStore</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/global.css">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/cart.css">
</head>
<body>

  <jsp:include page="/WEB-INF/views/partials/navbar.jsp" />

  <div class="container">
    <header class="page-header">
      <h1 class="page-header__title">Shopping Cart</h1>
    </header>

    <c:choose>
      <c:when test="${empty cartItems}">
        <div class="cart-empty">
          <svg class="cart-empty__icon" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          <h2 class="cart-empty__title">Your cart is empty</h2>
          <p class="cart-empty__text">Looks like you haven't added anything yet.</p>
          <a href="${pageContext.request.contextPath}/products" class="btn btn--primary">Continue Shopping</a>
        </div>
      </c:when>
      <c:otherwise>
        <div class="cart-layout" id="cart-layout">

          <section class="cart-items" aria-label="Cart items">
            <c:forEach var="item" items="${cartItems}">
              <c:set var="variant" value="${variantMap[item.variantId]}"/>
              <c:set var="product" value="${productMap[item.variantId]}"/>
              <article class="cart-item" data-cart-item-id="${item.cartItemId}" aria-label="Cart item">
                <div class="cart-item__image-wrap">
                  <img
                    data-smart-image
                    data-src="${not empty product ? product.imageUrl : ''}"
                    data-category="fashion"
                    data-product-name="${not empty product ? product.name : 'Product'}"
                    alt="${not empty product ? product.name : 'Product'}"
                    class="cart-item__image skeleton"
                  >
                </div>
                <div class="cart-item__details">
                  <p class="cart-item__name">${not empty product ? product.name : 'Product #'.concat(item.variantId)}</p>
                  <p class="cart-item__meta">
                    <c:if test="${not empty product}">${product.brand} &bull; </c:if>
                    <c:if test="${not empty variant}">Size: ${variant.size} &bull; Color: ${variant.color}</c:if>
                  </p>
                  <p class="cart-item__price">
                    <span class="cart-item__unit-price" data-unit-price="${not empty variant ? variant.price : 0}">
                      &#8377;<fmt:formatNumber value="${not empty variant ? variant.price : 0}" pattern="#,##0.00"/>
                    </span>
                  </p>
                </div>
                <div class="cart-item__qty-wrap">
                  <label for="qty-${item.cartItemId}" class="sr-only">Quantity</label>
                  <input
                    type="number"
                    id="qty-${item.cartItemId}"
                    class="cart-item__qty"
                    data-cart-item-id="${item.cartItemId}"
                    data-unit-price="${not empty variant ? variant.price : 0}"
                    value="${item.quantity}"
                    min="1"
                    aria-label="Quantity"
                  >
                </div>
                <div class="cart-item__subtotal">
                  <span class="line-subtotal">
                    &#8377;<fmt:formatNumber value="${not empty variant ? variant.price * item.quantity : 0}" pattern="#,##0.00"/>
                  </span>
                </div>
                <div class="cart-item__actions">
                  <button class="cart-item__remove" data-cart-item-id="${item.cartItemId}" aria-label="Remove item">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="pointer-events:none">
                      <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
                    </svg>
                    Remove
                  </button>
                </div>
              </article>
            </c:forEach>
          </section>

          <aside class="cart-summary" aria-label="Order summary">
            <h2 class="cart-summary__title">Order Summary</h2>
            <div class="cart-summary__row">
              <span>Subtotal</span>
              <span id="cart-subtotal">&#8377;<fmt:formatNumber value="${total}" pattern="#,##0.00"/></span>
            </div>
            <div class="cart-summary__row">
              <span>Shipping</span>
              <span class="cart-summary__shipping">&#8377;99.00</span>
            </div>
            <div class="cart-summary__divider"></div>
            <div class="cart-summary__row cart-summary__row--total">
              <span>Total</span>
              <span id="cart-total">&#8377;<fmt:formatNumber value="${total + 99}" pattern="#,##0.00"/></span>
            </div>
            <a href="${pageContext.request.contextPath}/checkout" class="btn btn--primary cart-summary__checkout-btn">
              Proceed to Checkout
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="pointer-events:none"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
            </a>
            <a href="${pageContext.request.contextPath}/products" class="cart-summary__continue">&larr; Continue Shopping</a>
          </aside>

        </div>

        <%-- Hidden empty state shown by JS when all items removed --%>
        <div class="cart-empty" id="cart-empty" hidden>
          <svg class="cart-empty__icon" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
          </svg>
          <h2 class="cart-empty__title">Your cart is empty</h2>
          <p class="cart-empty__text">Looks like you haven't added anything yet.</p>
          <a href="${pageContext.request.contextPath}/products" class="btn btn--primary">Continue Shopping</a>
        </div>

      </c:otherwise>
    </c:choose>
  </div>

  <jsp:include page="/WEB-INF/views/partials/footer.jsp" />
  <jsp:include page="/WEB-INF/views/partials/scripts.jsp" />
  <script src="${pageContext.request.contextPath}/assets/js/cart.js" defer></script>

</body>
</html>
