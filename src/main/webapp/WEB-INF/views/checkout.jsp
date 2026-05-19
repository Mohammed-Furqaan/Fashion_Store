<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Checkout &mdash; FashionStore</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/global.css">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/checkout.css">
</head>
<body>

  <jsp:include page="/WEB-INF/views/partials/navbar.jsp" />

  <div class="container">
    <header class="page-header">
      <h1 class="page-header__title">Checkout</h1>
    </header>

    <div class="checkout-layout">

      <%-- Address Form --%>
      <section class="checkout-form-section" aria-labelledby="address-heading">
        <h2 class="checkout-section-title" id="address-heading">Shipping Address</h2>

        <form id="checkout-form" method="post" action="${pageContext.request.contextPath}/place-order" novalidate>

          <div class="form-group">
            <label class="form-label" for="fullName">Full Name <span class="form-required" aria-hidden="true">*</span></label>
            <input type="text" id="fullName" name="fullName" class="form-input" placeholder="Enter your full name" autocomplete="name" required>
            <span class="field-error" id="fullName-error" role="alert"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="phone">Phone Number <span class="form-required" aria-hidden="true">*</span></label>
            <input type="tel" id="phone" name="phone" class="form-input" placeholder="10-digit mobile number" autocomplete="tel" required>
            <span class="field-error" id="phone-error" role="alert"></span>
          </div>

          <div class="form-group">
            <label class="form-label" for="addressLine">Address <span class="form-required" aria-hidden="true">*</span></label>
            <input type="text" id="addressLine" name="addressLine" class="form-input" placeholder="House no., street, area" autocomplete="street-address" required>
            <span class="field-error" id="addressLine-error" role="alert"></span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="form-label" for="city">City <span class="form-required" aria-hidden="true">*</span></label>
              <input type="text" id="city" name="city" class="form-input" placeholder="City" autocomplete="address-level2" required>
              <span class="field-error" id="city-error" role="alert"></span>
            </div>
            <div class="form-group">
              <label class="form-label" for="state">State <span class="form-required" aria-hidden="true">*</span></label>
              <input type="text" id="state" name="state" class="form-input" placeholder="State" autocomplete="address-level1" required>
              <span class="field-error" id="state-error" role="alert"></span>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label" for="pinCode">PIN Code <span class="form-required" aria-hidden="true">*</span></label>
            <input type="text" id="pinCode" name="pinCode" class="form-input" placeholder="6-digit PIN code" autocomplete="postal-code" required maxlength="6">
            <span class="field-error" id="pinCode-error" role="alert"></span>
          </div>

          <button type="submit" class="btn btn--primary checkout-submit-btn">
            Place Order
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
          </button>

        </form>
      </section>

      <%-- Order Summary --%>
      <aside class="checkout-summary" aria-labelledby="summary-heading">
        <h2 class="checkout-section-title" id="summary-heading">Order Summary</h2>

        <c:if test="${not empty cartItems}">
          <ul class="checkout-summary__items" role="list">
            <c:forEach var="item" items="${cartItems}">
              <li class="checkout-summary__item">
                <span class="checkout-summary__item-name">Item #${item.variantId}</span>
                <span class="checkout-summary__item-qty">x${item.quantity}</span>
              </li>
            </c:forEach>
          </ul>
        </c:if>

        <div class="checkout-summary__divider"></div>

        <div class="checkout-summary__row">
          <span>Subtotal</span>
          <span>&#8377;<fmt:formatNumber value="${total}" pattern="#,##0.00"/></span>
        </div>
        <div class="checkout-summary__row">
          <span>Shipping</span>
          <span class="checkout-summary__shipping">&#8377;99.00</span>
        </div>
        <div class="checkout-summary__divider"></div>
        <div class="checkout-summary__row checkout-summary__row--total">
          <span>Total</span>
          <span>&#8377;<fmt:formatNumber value="${total + 99}" pattern="#,##0.00"/></span>
        </div>
      </aside>

    </div><%-- /.checkout-layout --%>
  </div>

  <jsp:include page="/WEB-INF/views/partials/footer.jsp" />
  <jsp:include page="/WEB-INF/views/partials/scripts.jsp" />
  <script src="${pageContext.request.contextPath}/assets/js/checkout.js" defer></script>

</body>
</html>
