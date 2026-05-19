/**
 * FashionStore — Global JS Module Property-Based Tests
 * Feature: fashion-store-modernization
 *
 * Tests the pure logic extracted from global.js without importing the file directly.
 * The DOM is provided by jest-environment-jsdom.
 */

"use strict";

const fc = require("fast-check");

// ---------------------------------------------------------------------------
// Inline the pure active-link logic (extracted from global.js)
// ---------------------------------------------------------------------------

/**
 * Marks nav links as active based on pathname.
 * Returns the count of links that were marked active.
 */
function markActiveLinks(links, pathname) {
  var activeCount = 0;
  for (var i = 0; i < links.length; i++) {
    var link = links[i];
    var href = link.getAttribute("href") || "";
    var linkPath = href;

    // Remove any query string for comparison
    var qIdx = linkPath.indexOf("?");
    if (qIdx !== -1) linkPath = linkPath.substring(0, qIdx);

    var isActive =
      pathname === linkPath ||
      (linkPath !== "/" &&
        linkPath.length > 0 &&
        pathname.startsWith(linkPath));

    if (isActive) {
      link.classList.add("navbar__link--active");
      activeCount++;
    } else {
      link.classList.remove("navbar__link--active");
    }
  }
  return activeCount;
}

// ---------------------------------------------------------------------------
// Inline the hamburger toggle logic (extracted from global.js)
// ---------------------------------------------------------------------------

function openDrawer(drawer, hamburger) {
  drawer.classList.add("navbar__drawer--open");
  hamburger.setAttribute("aria-expanded", "true");
}

function closeDrawer(drawer, hamburger) {
  drawer.classList.remove("navbar__drawer--open");
  hamburger.setAttribute("aria-expanded", "false");
}

function toggleDrawer(drawer, hamburger) {
  var isOpen = drawer.classList.contains("navbar__drawer--open");
  if (isOpen) {
    closeDrawer(drawer, hamburger);
  } else {
    openDrawer(drawer, hamburger);
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function createNavLinks(container, hrefs) {
  return hrefs.map(function (href) {
    var a = document.createElement("a");
    a.setAttribute("href", href);
    a.setAttribute("data-nav-link", "");
    container.appendChild(a);
    return a;
  });
}

function createDrawerElements() {
  var drawer = document.createElement("div");
  drawer.id = "navbar-drawer";

  var hamburger = document.createElement("button");
  hamburger.id = "navbar-hamburger";
  hamburger.setAttribute("aria-expanded", "false");

  document.body.appendChild(drawer);
  document.body.appendChild(hamburger);

  return { drawer: drawer, hamburger: hamburger };
}

function cleanup(elements) {
  elements.forEach(function (el) {
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  });
}

// ---------------------------------------------------------------------------
// Property 3: active-link function marks exactly one link matching the pathname
// Feature: fashion-store-modernization, Property 3: active-link function marks exactly one link matching the pathname
// ---------------------------------------------------------------------------

describe("Property 3: active-link function marks exactly one link matching the pathname", function () {
  test("exactly one link is marked active when pathname exactly matches one href", function () {
    fc.assert(
      fc.property(
        // Generate a set of distinct path segments
        fc
          .array(fc.stringMatching(/^\/[a-z]{3,10}$/), {
            minLength: 2,
            maxLength: 6,
          })
          .map(function (paths) {
            // Deduplicate
            return paths.filter(function (p, i, arr) {
              return arr.indexOf(p) === i;
            });
          })
          .filter(function (paths) {
            return paths.length >= 2;
          }),
        fc.integer({ min: 0 }),
        function (paths, idx) {
          var container = document.createElement("div");
          document.body.appendChild(container);

          try {
            var links = createNavLinks(container, paths);
            var targetIdx = idx % paths.length;
            var pathname = paths[targetIdx];

            var activeCount = markActiveLinks(links, pathname);

            // Exactly one link should be active
            expect(activeCount).toBe(1);

            // The active link must be the one matching the pathname
            links.forEach(function (link, i) {
              if (i === targetIdx) {
                expect(link.classList.contains("navbar__link--active")).toBe(
                  true,
                );
              } else {
                expect(link.classList.contains("navbar__link--active")).toBe(
                  false,
                );
              }
            });

            return true;
          } finally {
            cleanup([container]);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  test("no link is marked active when pathname does not match any href", function () {
    fc.assert(
      fc.property(
        fc.array(fc.stringMatching(/^\/[a-z]{3,10}$/), {
          minLength: 1,
          maxLength: 5,
        }),
        fc.stringMatching(/^\/[A-Z]{3,10}$/), // uppercase won't match lowercase hrefs
        function (paths, pathname) {
          var container = document.createElement("div");
          document.body.appendChild(container);

          try {
            var links = createNavLinks(container, paths);
            var activeCount = markActiveLinks(links, pathname);

            expect(activeCount).toBe(0);
            links.forEach(function (link) {
              expect(link.classList.contains("navbar__link--active")).toBe(
                false,
              );
            });

            return true;
          } finally {
            cleanup([container]);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});

// ---------------------------------------------------------------------------
// Property 4: hamburger toggle is a round-trip — two toggles restore original state
// Feature: fashion-store-modernization, Property 4: hamburger toggle is a round-trip — two toggles restore original state
// ---------------------------------------------------------------------------

describe("Property 4: hamburger toggle is a round-trip — two toggles restore original state", function () {
  test("two toggles from closed state restore closed state", function () {
    fc.assert(
      fc.property(
        fc.boolean(), // initial state: open or closed
        function (startOpen) {
          var els = createDrawerElements();
          var drawer = els.drawer;
          var hamburger = els.hamburger;

          try {
            // Set initial state
            if (startOpen) {
              openDrawer(drawer, hamburger);
            } else {
              closeDrawer(drawer, hamburger);
            }

            var initialIsOpen = drawer.classList.contains(
              "navbar__drawer--open",
            );
            var initialAriaExpanded = hamburger.getAttribute("aria-expanded");

            // Two toggles
            toggleDrawer(drawer, hamburger);
            toggleDrawer(drawer, hamburger);

            var finalIsOpen = drawer.classList.contains("navbar__drawer--open");
            var finalAriaExpanded = hamburger.getAttribute("aria-expanded");

            // Must be back to original state
            expect(finalIsOpen).toBe(initialIsOpen);
            expect(finalAriaExpanded).toBe(initialAriaExpanded);

            return true;
          } finally {
            cleanup([drawer, hamburger]);
          }
        },
      ),
      { numRuns: 100 },
    );
  });

  test("single toggle changes state, second toggle restores it", function () {
    fc.assert(
      fc.property(fc.boolean(), function (startOpen) {
        var els = createDrawerElements();
        var drawer = els.drawer;
        var hamburger = els.hamburger;

        try {
          if (startOpen) {
            openDrawer(drawer, hamburger);
          } else {
            closeDrawer(drawer, hamburger);
          }

          var initialIsOpen = drawer.classList.contains("navbar__drawer--open");

          // First toggle: state must change
          toggleDrawer(drawer, hamburger);
          var afterFirstToggle = drawer.classList.contains(
            "navbar__drawer--open",
          );
          expect(afterFirstToggle).toBe(!initialIsOpen);

          // Second toggle: state must revert
          toggleDrawer(drawer, hamburger);
          var afterSecondToggle = drawer.classList.contains(
            "navbar__drawer--open",
          );
          expect(afterSecondToggle).toBe(initialIsOpen);

          return true;
        } finally {
          cleanup([drawer, hamburger]);
        }
      }),
      { numRuns: 100 },
    );
  });

  test("aria-expanded attribute is consistent with drawer open state", function () {
    fc.assert(
      fc.property(
        fc.boolean(),
        fc.integer({ min: 1, max: 10 }),
        function (startOpen, toggleCount) {
          var els = createDrawerElements();
          var drawer = els.drawer;
          var hamburger = els.hamburger;

          try {
            if (startOpen) {
              openDrawer(drawer, hamburger);
            } else {
              closeDrawer(drawer, hamburger);
            }

            for (var i = 0; i < toggleCount; i++) {
              toggleDrawer(drawer, hamburger);
            }

            var isOpen = drawer.classList.contains("navbar__drawer--open");
            var ariaExpanded = hamburger.getAttribute("aria-expanded");

            // aria-expanded must always match the actual open state
            expect(ariaExpanded).toBe(isOpen ? "true" : "false");

            return true;
          } finally {
            cleanup([drawer, hamburger]);
          }
        },
      ),
      { numRuns: 100 },
    );
  });
});
