<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FashionStore &mdash; Premium Fashion</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/global.css">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/home.css">
</head>
<body>

  <%-- Navbar --%>
  <jsp:include page="/WEB-INF/views/partials/navbar.jsp" />

  <%-- ================================================================
       HERO SECTION
  ================================================================ --%>
  <section class="hero" aria-label="Hero banner">
    <div class="hero__overlay" aria-hidden="true"></div>
    <div class="hero__content container">
      <p class="hero__eyebrow">New Season Arrivals</p>
      <h1 class="hero__headline">Discover Your Style</h1>
      <p class="hero__subheadline">Premium fashion for every occasion</p>
      <a href="${pageContext.request.contextPath}/products" class="btn btn--accent hero__cta">
        Shop Now
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>
      </a>
    </div>
  </section>

  <%-- ================================================================
       FEATURED CATEGORIES
  ================================================================ --%>
  <section class="categories section" aria-labelledby="categories-heading">
    <div class="container">
      <div class="section__header">
        <h2 class="section__title" id="categories-heading">Shop by Category</h2>
        <p class="section__subtitle">Find your perfect style in our curated collections</p>
      </div>

      <div class="categories__grid">
        <c:choose>
          <c:when test="${not empty categories}">
            <c:forEach var="cat" items="${categories}">
              <a href="${pageContext.request.contextPath}/products?category=${cat.categoryId}"
                 class="category-tile"
                 aria-label="Shop ${cat.name}">
                <div class="category-tile__img-wrap">
                  <img
                    data-smart-image
                    data-src=""
                    data-category="${cat.name}"
                    data-product-name="${cat.name}"
                    alt="${cat.name}"
                    class="category-tile__img skeleton"
                  >
                </div>
                <div class="category-tile__label">
                  <span>${cat.name}</span>
                </div>
              </a>
            </c:forEach>
          </c:when>
          <c:otherwise>
            <%-- Static fallback tiles --%>
            <a href="${pageContext.request.contextPath}/products?category=1" class="category-tile" aria-label="Shop Men">
              <div class="category-tile__img-wrap">
                <img data-smart-image data-src="" data-category="men" data-product-name="Men" alt="Men" class="category-tile__img skeleton">
              </div>
              <div class="category-tile__label"><span>Men</span></div>
            </a>
            <a href="${pageContext.request.contextPath}/products?category=2" class="category-tile" aria-label="Shop Women">
              <div class="category-tile__img-wrap">
                <img data-smart-image data-src="" data-category="women" data-product-name="Women" alt="Women" class="category-tile__img skeleton">
              </div>
              <div class="category-tile__label"><span>Women</span></div>
            </a>
            <a href="${pageContext.request.contextPath}/products?category=3" class="category-tile" aria-label="Shop Kids">
              <div class="category-tile__img-wrap">
                <img data-smart-image data-src="" data-category="kids" data-product-name="Kids" alt="Kids" class="category-tile__img skeleton">
              </div>
              <div class="category-tile__label"><span>Kids</span></div>
            </a>
            <a href="${pageContext.request.contextPath}/products?category=4" class="category-tile" aria-label="Shop Accessories">
              <div class="category-tile__img-wrap">
                <img data-smart-image data-src="" data-category="accessories" data-product-name="Accessories" alt="Accessories" class="category-tile__img skeleton">
              </div>
              <div class="category-tile__label"><span>Accessories</span></div>
            </a>
            <a href="${pageContext.request.contextPath}/products?category=5" class="category-tile" aria-label="Shop Footwear">
              <div class="category-tile__img-wrap">
                <img data-smart-image data-src="" data-category="footwear" data-product-name="Footwear" alt="Footwear" class="category-tile__img skeleton">
              </div>
              <div class="category-tile__label"><span>Footwear</span></div>
            </a>
          </c:otherwise>
        </c:choose>
      </div>
    </div>
  </section>

  <%-- ================================================================
       TRENDING PRODUCTS
  ================================================================ --%>
  <section class="trending section section--gray" aria-labelledby="trending-heading">
    <div class="container">
      <div class="section__header">
        <h2 class="section__title" id="trending-heading">Trending Now</h2>
        <p class="section__subtitle">The styles everyone is talking about</p>
      </div>

      <c:if test="${not empty latestProducts}">
        <div class="products-grid">
          <c:forEach var="product" items="${latestProducts}" end="7">
            <article class="product-card" aria-label="${product.name}">
              <div class="product-card__img-wrap">
                <img
                  data-smart-image
                  data-src="${product.imageUrl}"
                  data-category="${product.categoryId}"
                  data-product-name="${product.name}"
                  alt="${product.name}"
                  class="product-card__img skeleton"
                >
                <c:if test="${product.discountPercent > 0}">
                  <span class="product-card__badge">${product.discountPercent}% OFF</span>
                </c:if>
                <button
                  class="product-card__wishlist"
                  data-wishlist-id="${product.productId}"
                  aria-pressed="false"
                  aria-label="Add ${product.name} to wishlist"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>
                </button>
              </div>
              <div class="product-card__body">
                <p class="product-card__brand">${product.brand}</p>
                <h3 class="product-card__name">${product.name}</h3>
                <div class="product-card__footer">
                  <a href="${pageContext.request.contextPath}/product-details?id=${product.productId}"
                     class="btn btn--secondary product-card__details">
                    View Details
                  </a>
                </div>
              </div>
            </article>
          </c:forEach>
        </div>
      </c:if>

      <c:if test="${empty latestProducts}">
        <div class="empty-state">
          <p>No products available yet. Check back soon!</p>
          <a href="${pageContext.request.contextPath}/products" class="btn btn--primary">Browse All Products</a>
        </div>
      </c:if>

      <div class="section__cta">
        <a href="${pageContext.request.contextPath}/products" class="btn btn--secondary">
          View All Products
        </a>
      </div>
    </div>
  </section>

  <%-- ================================================================
       TOP BRANDS
  ================================================================ --%>
  <section class="brands section" aria-labelledby="brands-heading">
    <div class="container">
      <div class="section__header">
        <h2 class="section__title" id="brands-heading">Top Brands</h2>
        <p class="section__subtitle">Shop from the world's most loved fashion labels</p>
      </div>
      <div class="brands__grid" role="list">
        <div class="brand-tile" role="listitem">
          <a href="${pageContext.request.contextPath}/products?brand=Zara" class="brand-tile__link" aria-label="Shop Zara">Zara</a>
        </div>
        <div class="brand-tile" role="listitem">
          <a href="${pageContext.request.contextPath}/products?brand=H%26M" class="brand-tile__link" aria-label="Shop H&amp;M">H&amp;M</a>
        </div>
        <div class="brand-tile" role="listitem">
          <a href="${pageContext.request.contextPath}/products?brand=Nike" class="brand-tile__link" aria-label="Shop Nike">Nike</a>
        </div>
        <div class="brand-tile" role="listitem">
          <a href="${pageContext.request.contextPath}/products?brand=Adidas" class="brand-tile__link" aria-label="Shop Adidas">Adidas</a>
        </div>
        <div class="brand-tile" role="listitem">
          <a href="${pageContext.request.contextPath}/products?brand=Puma" class="brand-tile__link" aria-label="Shop Puma">Puma</a>
        </div>
        <div class="brand-tile" role="listitem">
          <a href="${pageContext.request.contextPath}/products?brand=Levi%27s" class="brand-tile__link" aria-label="Shop Levi's">Levi's</a>
        </div>
      </div>
    </div>
  </section>

  <%-- ================================================================
       NEWSLETTER
  ================================================================ --%>
  <section class="newsletter section section--dark" aria-labelledby="newsletter-heading">
    <div class="container">
      <div class="newsletter__inner">
        <div class="newsletter__text">
          <h2 class="newsletter__title" id="newsletter-heading">Stay in Style</h2>
          <p class="newsletter__subtitle">Get the latest trends, exclusive offers, and style tips delivered to your inbox.</p>
        </div>
        <form class="newsletter__form" id="newsletter-form" novalidate aria-label="Newsletter subscription">
          <div class="newsletter__input-group">
            <label for="newsletter-email" class="sr-only">Email address</label>
            <input
              type="email"
              id="newsletter-email"
              name="email"
              class="newsletter__input"
              placeholder="Enter your email address"
              autocomplete="email"
              required
            >
            <button type="submit" class="btn btn--accent newsletter__btn">
              Subscribe
            </button>
          </div>
          <p class="newsletter__disclaimer">No spam, ever. Unsubscribe at any time.</p>
        </form>
      </div>
    </div>
  </section>

  <%-- ================================================================
       TESTIMONIALS
  ================================================================ --%>
  <section class="testimonials section" aria-labelledby="testimonials-heading">
    <div class="container">
      <div class="section__header">
        <h2 class="section__title" id="testimonials-heading">What Our Customers Say</h2>
        <p class="section__subtitle">Real reviews from real fashion lovers</p>
      </div>
      <div class="testimonials__grid">

        <article class="testimonial-card" aria-label="Review by Priya S.">
          <div class="testimonial-card__stars" aria-label="5 out of 5 stars">
            <span aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
          </div>
          <blockquote class="testimonial-card__text">
            "Absolutely love the quality! The fabrics are premium and the fit is perfect. FashionStore has become my go-to for every occasion."
          </blockquote>
          <footer class="testimonial-card__author">
            <div class="testimonial-card__avatar" aria-hidden="true">P</div>
            <div>
              <p class="testimonial-card__name">Priya S.</p>
              <p class="testimonial-card__role">Verified Buyer</p>
            </div>
          </footer>
        </article>

        <article class="testimonial-card" aria-label="Review by Rahul M.">
          <div class="testimonial-card__stars" aria-label="5 out of 5 stars">
            <span aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9733;</span>
          </div>
          <blockquote class="testimonial-card__text">
            "Fast delivery and the packaging was beautiful. The Nike sneakers I ordered look even better in person. Highly recommend!"
          </blockquote>
          <footer class="testimonial-card__author">
            <div class="testimonial-card__avatar" aria-hidden="true">R</div>
            <div>
              <p class="testimonial-card__name">Rahul M.</p>
              <p class="testimonial-card__role">Verified Buyer</p>
            </div>
          </footer>
        </article>

        <article class="testimonial-card" aria-label="Review by Ananya K.">
          <div class="testimonial-card__stars" aria-label="4 out of 5 stars">
            <span aria-hidden="true">&#9733;&#9733;&#9733;&#9733;&#9734;</span>
          </div>
          <blockquote class="testimonial-card__text">
            "Great selection of women's fashion. Found exactly what I was looking for at a great price. The wishlist feature is super handy!"
          </blockquote>
          <footer class="testimonial-card__author">
            <div class="testimonial-card__avatar" aria-hidden="true">A</div>
            <div>
              <p class="testimonial-card__name">Ananya K.</p>
              <p class="testimonial-card__role">Verified Buyer</p>
            </div>
          </footer>
        </article>

      </div>
    </div>
  </section>

  <%-- Footer --%>
  <jsp:include page="/WEB-INF/views/partials/footer.jsp" />

  <%-- Scripts --%>
  <jsp:include page="/WEB-INF/views/partials/scripts.jsp" />
  <script src="${pageContext.request.contextPath}/assets/js/home.js" defer></script>

</body>
</html>
