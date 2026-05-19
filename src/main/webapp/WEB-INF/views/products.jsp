<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8" %>
<%@ taglib prefix="c" uri="http://java.sun.com/jsp/jstl/core" %>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Products &mdash; FashionStore</title>
  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Poppins:wght@400;500;600;700&family=Urbanist:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <!-- Stylesheets -->
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/global.css">
  <link rel="stylesheet" href="${pageContext.request.contextPath}/assets/css/products.css">
</head>
<body>

  <!-- Navbar -->
  <jsp:include page="/WEB-INF/views/partials/navbar.jsp" />

  <!-- Page Header -->
  <header class="products-header">
    <div class="container">
      <h1 class="products-header__title">All Products</h1>
      <p class="products-header__count">
        Showing <span id="product-count">0</span> products
      </p>
    </div>
  </header>

  <!-- Toolbar -->
  <div class="products-toolbar">
    <div class="container products-toolbar__inner">
      <div class="products-toolbar__search">
        <label for="product-search" class="sr-only">Search products</label>
        <input
          type="search"
          id="product-search"
          class="products-toolbar__search-input"
          placeholder="Search products..."
          autocomplete="off"
          aria-label="Search products"
        >
      </div>
      <div class="products-toolbar__controls">
        <label for="sort-select" class="sr-only">Sort by</label>
        <select id="sort-select" class="products-toolbar__sort" aria-label="Sort products">
          <option value="newest">Newest</option>
          <option value="price-asc">Price: Low &rarr; High</option>
          <option value="price-desc">Price: High &rarr; Low</option>
          <option value="popularity">Popularity</option>
          <option value="best-rated">Best Rated</option>
        </select>
        <button
          id="filter-toggle-btn"
          class="products-toolbar__filter-btn btn btn--secondary"
          aria-expanded="false"
          aria-controls="filter-drawer"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="4" y1="6" x2="20" y2="6"/>
            <line x1="8" y1="12" x2="16" y2="12"/>
            <line x1="11" y1="18" x2="13" y2="18"/>
          </svg>
          Filters
        </button>
      </div>
    </div>
  </div>

  <!-- Main Layout -->
  <div class="container products-layout">

    <!-- Filter Sidebar (desktop) -->
    <aside class="filter-panel" aria-label="Product filters">

      <!-- Category Filter -->
      <div class="filter-panel__section">
        <h2 class="filter-panel__heading">Category</h2>
        <ul class="filter-panel__list" role="list">
          <c:forEach var="cat" items="${categories}">
            <li class="filter-panel__item">
              <label class="filter-panel__checkbox-label">
                <input
                  type="checkbox"
                  class="category-filter"
                  data-category-id="${cat.categoryId}"
                  value="${cat.categoryId}"
                  aria-label="Filter by ${cat.name}"
                >
                <span>${cat.name}</span>
              </label>
            </li>
          </c:forEach>
        </ul>
      </div>

      <!-- Price Range -->
      <div class="filter-panel__section">
        <h2 class="filter-panel__heading">Price Range</h2>
        <div class="filter-panel__price-row">
          <label for="price-min" class="sr-only">Minimum price</label>
          <input
            type="number"
            id="price-min"
            class="filter-panel__price-input"
            placeholder="Min"
            min="0"
            aria-label="Minimum price"
          >
          <span class="filter-panel__price-sep">&ndash;</span>
          <label for="price-max" class="sr-only">Maximum price</label>
          <input
            type="number"
            id="price-max"
            class="filter-panel__price-input"
            placeholder="Max"
            min="0"
            aria-label="Maximum price"
          >
        </div>
      </div>

      <!-- Size Filter -->
      <div class="filter-panel__section">
        <h2 class="filter-panel__heading">Size</h2>
        <div class="filter-panel__chips" role="group" aria-label="Size filter">
          <button class="size-chip" data-size="XS" aria-pressed="false">XS</button>
          <button class="size-chip" data-size="S"  aria-pressed="false">S</button>
          <button class="size-chip" data-size="M"  aria-pressed="false">M</button>
          <button class="size-chip" data-size="L"  aria-pressed="false">L</button>
          <button class="size-chip" data-size="XL" aria-pressed="false">XL</button>
          <button class="size-chip" data-size="XXL" aria-pressed="false">XXL</button>
        </div>
      </div>

      <!-- Color Filter -->
      <div class="filter-panel__section">
        <h2 class="filter-panel__heading">Color</h2>
        <div class="filter-panel__chips" role="group" aria-label="Color filter">
          <button class="color-chip" data-color="Black"  aria-pressed="false" style="--chip-color:#111827;" title="Black">Black</button>
          <button class="color-chip" data-color="White"  aria-pressed="false" style="--chip-color:#f9fafb;" title="White">White</button>
          <button class="color-chip" data-color="Red"    aria-pressed="false" style="--chip-color:#e63946;" title="Red">Red</button>
          <button class="color-chip" data-color="Blue"   aria-pressed="false" style="--chip-color:#1d4e89;" title="Blue">Blue</button>
          <button class="color-chip" data-color="Green"  aria-pressed="false" style="--chip-color:#2d6a4f;" title="Green">Green</button>
          <button class="color-chip" data-color="Yellow" aria-pressed="false" style="--chip-color:#ffd166;" title="Yellow">Yellow</button>
        </div>
      </div>

      <!-- Clear Filters -->
      <button id="clear-filters-btn" class="filter-panel__clear btn btn--secondary">
        Clear Filters
      </button>

    </aside><!-- /.filter-panel -->

    <!-- Products Main -->
    <main class="products-main" id="products-main">

      <!-- Skeleton loaders (shown initially, hidden by JS after render) -->
      <div id="skeleton-grid" class="product-grid" aria-hidden="true">
        <div class="product-card skeleton-card"></div>
        <div class="product-card skeleton-card"></div>
        <div class="product-card skeleton-card"></div>
        <div class="product-card skeleton-card"></div>
        <div class="product-card skeleton-card"></div>
        <div class="product-card skeleton-card"></div>
        <div class="product-card skeleton-card"></div>
        <div class="product-card skeleton-card"></div>
      </div>

      <!-- Product Grid (filled by JS) -->
      <div id="product-grid" class="product-grid" aria-live="polite" aria-label="Product results"></div>

      <!-- Empty State -->
      <div id="empty-state" class="products-empty" hidden aria-live="polite">
        <svg class="products-empty__icon" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="11" cy="11" r="8"/>
          <line x1="21" y1="21" x2="16.65" y2="16.65"/>
          <line x1="8" y1="11" x2="14" y2="11"/>
        </svg>
        <h2 class="products-empty__title">No products found</h2>
        <p class="products-empty__text">Try adjusting your search or filters.</p>
        <button class="btn btn--primary" id="empty-clear-btn">Clear Filters</button>
      </div>

      <!-- Pagination -->
      <nav id="pagination" class="products-pagination" aria-label="Product pagination" hidden>
        <button id="pagination-prev" class="products-pagination__btn" aria-label="Previous page" disabled>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>
          Prev
        </button>
        <span id="pagination-info" class="products-pagination__info" aria-live="polite"></span>
        <button id="pagination-next" class="products-pagination__btn" aria-label="Next page">
          Next
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="9 18 15 12 9 6"/></svg>
        </button>
      </nav>

    </main><!-- /.products-main -->

  </div><!-- /.products-layout -->

  <!-- Mobile Filter Overlay -->
  <div id="filter-overlay" class="filter-overlay" aria-hidden="true"></div>

  <!-- Mobile Filter Drawer -->
  <div id="filter-drawer" class="filter-drawer" role="dialog" aria-modal="true" aria-label="Product filters" aria-hidden="true">
    <div class="filter-drawer__header">
      <h2 class="filter-drawer__title">Filters</h2>
      <button id="filter-drawer-close" class="filter-drawer__close" aria-label="Close filters">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
    <div class="filter-drawer__body">

      <!-- Category Filter (drawer) -->
      <div class="filter-panel__section">
        <h3 class="filter-panel__heading">Category</h3>
        <ul class="filter-panel__list" role="list">
          <c:forEach var="cat" items="${categories}">
            <li class="filter-panel__item">
              <label class="filter-panel__checkbox-label">
                <input
                  type="checkbox"
                  class="category-filter-drawer"
                  data-category-id="${cat.categoryId}"
                  value="${cat.categoryId}"
                  aria-label="Filter by ${cat.name}"
                >
                <span>${cat.name}</span>
              </label>
            </li>
          </c:forEach>
        </ul>
      </div>

      <!-- Price Range (drawer) -->
      <div class="filter-panel__section">
        <h3 class="filter-panel__heading">Price Range</h3>
        <div class="filter-panel__price-row">
          <input type="number" id="price-min-drawer" class="filter-panel__price-input" placeholder="Min" min="0" aria-label="Minimum price">
          <span class="filter-panel__price-sep">&ndash;</span>
          <input type="number" id="price-max-drawer" class="filter-panel__price-input" placeholder="Max" min="0" aria-label="Maximum price">
        </div>
      </div>

      <!-- Size (drawer) -->
      <div class="filter-panel__section">
        <h3 class="filter-panel__heading">Size</h3>
        <div class="filter-panel__chips" role="group" aria-label="Size filter">
          <button class="size-chip-drawer" data-size="XS" aria-pressed="false">XS</button>
          <button class="size-chip-drawer" data-size="S"  aria-pressed="false">S</button>
          <button class="size-chip-drawer" data-size="M"  aria-pressed="false">M</button>
          <button class="size-chip-drawer" data-size="L"  aria-pressed="false">L</button>
          <button class="size-chip-drawer" data-size="XL" aria-pressed="false">XL</button>
          <button class="size-chip-drawer" data-size="XXL" aria-pressed="false">XXL</button>
        </div>
      </div>

      <!-- Color (drawer) -->
      <div class="filter-panel__section">
        <h3 class="filter-panel__heading">Color</h3>
        <div class="filter-panel__chips" role="group" aria-label="Color filter">
          <button class="color-chip-drawer" data-color="Black"  aria-pressed="false" title="Black">Black</button>
          <button class="color-chip-drawer" data-color="White"  aria-pressed="false" title="White">White</button>
          <button class="color-chip-drawer" data-color="Red"    aria-pressed="false" title="Red">Red</button>
          <button class="color-chip-drawer" data-color="Blue"   aria-pressed="false" title="Blue">Blue</button>
          <button class="color-chip-drawer" data-color="Green"  aria-pressed="false" title="Green">Green</button>
          <button class="color-chip-drawer" data-color="Yellow" aria-pressed="false" title="Yellow">Yellow</button>
        </div>
      </div>

      <button id="clear-filters-drawer-btn" class="filter-panel__clear btn btn--secondary">
        Clear Filters
      </button>
    </div><!-- /.filter-drawer__body -->
  </div><!-- /#filter-drawer -->

  <!-- Quick View Modal -->
  <div id="quick-view-modal" class="qv-modal" role="dialog" aria-modal="true" aria-label="Quick view" hidden>
    <div class="qv-modal__overlay" id="qv-overlay"></div>
    <div class="qv-modal__panel">
      <button class="qv-modal__close" id="qv-close" aria-label="Close quick view">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
      <div class="qv-modal__body">
        <div class="qv-modal__image-wrap">
          <img
            id="qv-image"
            class="qv-modal__image skeleton"
            src=""
            alt=""
            data-smart-image
          >
        </div>
        <div class="qv-modal__info">
          <p id="qv-brand" class="qv-modal__brand"></p>
          <h2 id="qv-name" class="qv-modal__name"></h2>
          <div id="qv-price" class="qv-modal__price"></div>
          <div class="qv-modal__actions">
            <form id="qv-cart-form" method="post" action="${pageContext.request.contextPath}/add-to-cart">
              <input type="hidden" id="qv-variant-id" name="variantId" value="">
              <input type="hidden" name="quantity" value="1">
              <button type="submit" class="btn btn--primary qv-modal__add-btn">
                Add to Cart
              </button>
            </form>
            <a id="qv-details-link" href="#" class="btn btn--secondary">
              View Details
            </a>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- Embedded JSON data for JS -->
  <script>var APP_CONTEXT = "${pageContext.request.contextPath}";</script>
  <script id="products-data" type="application/json">${productsJson}</script>
  <script id="categories-data" type="application/json">${categoriesJson}</script>

  <!-- Partials -->
  <jsp:include page="/WEB-INF/views/partials/footer.jsp" />
  <jsp:include page="/WEB-INF/views/partials/scripts.jsp" />

  <!-- Products page script -->
  <script src="${pageContext.request.contextPath}/assets/js/products.js" defer></script>

</body>
</html>
