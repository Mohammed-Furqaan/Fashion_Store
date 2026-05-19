<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<%@ taglib prefix="fmt" uri="http://java.sun.com/jsp/jstl/fmt" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>My Orders &mdash; FashionStore</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/global.css">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/orders.css">
</head>
<body>

  <jsp:include page="/WEB-INF/views/partials/navbar.jsp" />

  <div class="container">
    <header class="page-header">
      <h1 class="page-header__title">My Orders</h1>
    </header>

    <c:choose>
      <c:when test="${empty orders}">
        <div class="orders-empty" id="orders-empty">
          <svg class="orders-empty__icon" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10 9 9 9 8 9"/>
          </svg>
          <h2 class="orders-empty__title">No orders yet</h2>
          <p class="orders-empty__text">You haven't placed any orders. Start shopping to see your orders here.</p>
          <a href="${pageContext.request.contextPath}/products" class="btn btn--primary">Start Shopping</a>
        </div>
      </c:when>
      <c:otherwise>
        <div class="orders-list" aria-label="Order history">
          <c:forEach var="order" items="${orders}">
            <article class="order-card" aria-label="Order #${order.orderId}">
              <div class="order-card__header">
                <div class="order-card__meta">
                  <h2 class="order-card__id">Order #${order.orderId}</h2>
                  <p class="order-card__date">
                    <c:if test="${not empty order.createdAt}">
                      <fmt:formatDate value="${order.createdAt}" pattern="dd MMM yyyy, hh:mm a"/>
                    </c:if>
                  </p>
                </div>
                <div class="order-card__right">
                  <span class="status-badge status--${order.orderStatus}">${order.orderStatus}</span>
                  <p class="order-card__total">&#8377;<fmt:formatNumber value="${order.totalAmount}" pattern="#,##0.00"/></p>
                </div>
              </div>
              <div class="order-card__body">
                <p class="order-card__address">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                  ${order.shippingAddress}
                </p>
              </div>
            </article>
          </c:forEach>
        </div>
      </c:otherwise>
    </c:choose>
  </div>

  <jsp:include page="/WEB-INF/views/partials/footer.jsp" />
  <jsp:include page="/WEB-INF/views/partials/scripts.jsp" />

</body>
</html>
