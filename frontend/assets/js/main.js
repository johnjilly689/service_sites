/**
 * Production-Ready Frontend JavaScript
 * ServiceHub - Freelancer & Service Provider Platform
 * Version: 1.0.0
 */

"use strict";

// ========================================
// DOM ELEMENTS
// ========================================

const searchInputs = document.querySelectorAll(
  ".search-input, .hero-search-input",
);
const searchButtons = document.querySelectorAll(
  ".search-btn, .hero-search-btn",
);
const locationSelect = document.querySelector(".location-select");
const mobileMenuToggle = document.querySelector(".mobile-menu-toggle");
const navbarContainer = document.querySelector(".navbar-container");
const categoryCards = document.querySelectorAll(".category-card");
const newsletterForm = document.querySelector(".newsletter-form");
const newsletterInput = document.querySelector(".newsletter-input");

// ========================================
// CONFIGURATION
// ========================================

const CONFIG = {
  debounceDelay: 300,
  scrollOffset: 80,
  storeKey: "servicehub_prefs",
};

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Debounce function to limit function calls
 * @param {Function} func - Function to debounce
 * @param {Number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, delay = CONFIG.debounceDelay) {
  let timeoutId;
  return function (...args) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func.apply(this, args), delay);
  };
}

/**
 * Throttle function to limit function calls
 * @param {Function} func - Function to throttle
 * @param {Number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
function throttle(func, limit = 100) {
  let inThrottle;
  return function (...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}

/**
 * Store user preferences in localStorage
 * @param {String} key - Preference key
 * @param {*} value - Preference value
 */
function storePreference(key, value) {
  try {
    const preferences = JSON.parse(localStorage.getItem(CONFIG.storeKey)) || {};
    preferences[key] = value;
    localStorage.setItem(CONFIG.storeKey, JSON.stringify(preferences));
  } catch (error) {
    console.warn("Failed to store preference:", error);
  }
}

/**
 * Retrieve user preference from localStorage
 * @param {String} key - Preference key
 * @returns {*} Stored preference value
 */
function getPreference(key) {
  try {
    const preferences = JSON.parse(localStorage.getItem(CONFIG.storeKey)) || {};
    return preferences[key];
  } catch (error) {
    console.warn("Failed to retrieve preference:", error);
    return null;
  }
}

/**
 * Validate email format
 * @param {String} email - Email to validate
 * @returns {Boolean} True if email is valid
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Show toast notification
 * @param {String} message - Message to display
 * @param {String} type - Notification type (success, error, info)
 * @param {Number} duration - Display duration in milliseconds
 */
function showToast(message, type = "info", duration = 3000) {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        padding: 16px 24px;
        background-color: ${type === "success" ? "#10b981" : type === "error" ? "#ef4444" : "#3b82f6"};
        color: white;
        border-radius: 8px;
        box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
        z-index: 1000;
        animation: slideIn 0.3s ease-out;
    `;

  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = "slideOut 0.3s ease-in";
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

/**
 * Add CSS animations
 */
function injectToastAnimations() {
  if (!document.getElementById("toast-animations")) {
    const style = document.createElement("style");
    style.id = "toast-animations";
    style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(400px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px);
                    opacity: 0;
                }
            }
        `;
    document.head.appendChild(style);
  }
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

/**
 * Handle search initialization
 */
function initializeSearch() {
  searchButtons.forEach((button) => {
    button.addEventListener("click", handleSearch);
  });

  searchInputs.forEach((input) => {
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        handleSearch();
      }
    });
  });
}

/**
 * Handle search action
 */
function handleSearch() {
  const searchValue = searchInputs[0]?.value.trim() || "";
  const location = locationSelect?.value || "all";

  if (searchValue.length < 2) {
    showToast("Please enter at least 2 characters to search", "info");
    return;
  }

  // Log search action (in production, send to backend)
  console.log("Search:", {
    query: searchValue,
    location: location,
    timestamp: new Date().toISOString(),
  });

  // Store search in preferences
  storePreference("lastSearch", {
    query: searchValue,
    location: location,
    timestamp: new Date().toISOString(),
  });

  // Simulate search animation
  searchButtons.forEach((btn) => {
    btn.disabled = true;
    btn.style.opacity = "0.6";
    setTimeout(() => {
      btn.disabled = false;
      btn.style.opacity = "1";
    }, 1000);
  });

  showToast(`Searching for "${searchValue}" in ${location}...`, "info");

  // Navigate to search results page with query parameters
  setTimeout(() => {
    const searchParams = new URLSearchParams({
      q: searchValue,
      location: location
    });
    window.location.href = `search-results.html?${searchParams.toString()}`;
  }, 500);
}

// ========================================
// CATEGORY INTERACTIONS
// ========================================

/**
 * Initialize category card interactions
 */
function initializeCategoryCards() {
  categoryCards.forEach((card) => {
    card.addEventListener("click", handleCategoryClick);
    card.addEventListener("keypress", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        handleCategoryClick.call(card);
      }
    });
  });
}

/**
 * Handle category card click
 */
function handleCategoryClick(event) {
  const category = this.dataset.category;

  console.log("Category selected:", category);

  // Store category preference
  storePreference("selectedCategory", category);

  // Add visual feedback
  categoryCards.forEach((card) => card.classList.remove("active"));
  this.classList.add("active");

  // Show feedback toast
  showToast(`Browsing ${category.replace("-", " ")} services...`, "info");

  // Navigate to category page with category parameter
  setTimeout(() => {
    window.location.href = `category.html?cat=${category}`;
  }, 300);
}

  // Simulate navigation (in production, would trigger route change)
  showToast(`Viewing ${category.replace("-", " ")} services`, "info");
}

// ========================================
// MOBILE MENU
// ========================================

/**
 * Initialize mobile menu toggle
 */
function initializeMobileMenu() {
  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener("click", toggleMobileMenu);
  }

  // Close menu on link clicks
  document.addEventListener("click", (e) => {
    if (navbarContainer && !navbarContainer.contains(e.target)) {
      closeMobileMenu();
    }
  });
}

/**
 * Toggle mobile menu
 */
function toggleMobileMenu() {
  const isOpen = mobileMenuToggle.classList.contains("open");

  if (isOpen) {
    closeMobileMenu();
  } else {
    openMobileMenu();
  }
}

/**
 * Open mobile menu
 */
function openMobileMenu() {
  mobileMenuToggle.classList.add("open");
}

/**
 * Close mobile menu
 */
function closeMobileMenu() {
  mobileMenuToggle.classList.remove("open");
}

// ========================================
// LOCATION SELECTOR
// ========================================

/**
 * Initialize location selector
 */
function initializeLocationSelector() {
  if (locationSelect) {
    // Load saved location
    const savedLocation = getPreference("selectedLocation");
    if (savedLocation) {
      locationSelect.value = savedLocation;
    }

    locationSelect.addEventListener("change", (e) => {
      const location = e.target.value;
      storePreference("selectedLocation", location);
      console.log("Location changed to:", location);
      showToast(`Location changed to ${location}`, "info");
    });
  }
}

// ========================================
// NEWSLETTER SUBSCRIPTION
// ========================================

/**
 * Initialize newsletter form
 */
function initializeNewsletter() {
  if (newsletterForm) {
    newsletterForm.addEventListener("submit", handleNewsletterSubmit);
  }
}

/**
 * Handle newsletter form submission
 */
async function handleNewsletterSubmit(e) {
  e.preventDefault();

  const email = newsletterInput.value.trim();

  if (!email) {
    showToast("Please enter an email address", "error");
    return;
  }

  if (!isValidEmail(email)) {
    showToast("Please enter a valid email address", "error");
    return;
  }

  try {
    // Disable form while submitting
    newsletterForm.style.opacity = "0.6";
    newsletterForm.style.pointerEvents = "none";

    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // Store email preference
    storePreference("newsletterEmail", email);

    // Success response
    showToast("Successfully subscribed to newsletter!", "success");
    newsletterInput.value = "";

    console.log("Newsletter subscription:", {
      email: email,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error subscribing to newsletter:", error);
    showToast("Failed to subscribe. Please try again.", "error");
  } finally {
    // Re-enable form
    newsletterForm.style.opacity = "1";
    newsletterForm.style.pointerEvents = "auto";
  }
}

// ========================================
// SCROLL BEHAVIOR
// ========================================

/**
 * Initialize scroll behaviors
 */
function initializeScrollBehaviors() {
  // Smooth scroll on hash links
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault();
      const target = document.querySelector(this.getAttribute("href"));
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    });
  });

  // Sticky header shadow on scroll
  const navbar = document.querySelector(".navbar");
  if (navbar) {
    const toggleNavbarShadow = throttle(() => {
      const isScrolled = window.scrollY > 10;
      if (isScrolled) {
        navbar.style.boxShadow = "0 4px 6px -1px rgba(0, 0, 0, 0.1)";
      } else {
        navbar.style.boxShadow = "none";
      }
    });

    window.addEventListener("scroll", toggleNavbarShadow);
  }
}

// ========================================
// PERFORMANCE MONITORING
// ========================================

/**
 * Log performance metrics
 */
function logPerformanceMetrics() {
  if (window.performance && window.performance.timing) {
    window.addEventListener("load", () => {
      const perfData = window.performance.timing;
      const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;

      console.log("Performance Metrics:", {
        pageLoadTime: `${pageLoadTime}ms`,
        domReady: `${perfData.domContentLoadedEventEnd - perfData.navigationStart}ms`,
        firstPaint: `${perfData.responseStart - perfData.navigationStart}ms`,
      });
    });
  }
}

// ========================================
// INITIALIZATION
// ========================================

/**
 * Main initialization function
 */
function init() {
  console.log("🚀 ServiceHub Frontend Initializing...");

  // Inject toast animations
  injectToastAnimations();

  // Initialize features
  initializeSearch();
  initializeCategoryCards();
  initializeMobileMenu();
  initializeLocationSelector();
  initializeNewsletter();
  initializeScrollBehaviors();

  // Log performance metrics
  logPerformanceMetrics();

  // Load user preferences
  const savedLocation = getPreference("selectedLocation");
  if (savedLocation) {
    console.log("Loaded saved location:", savedLocation);
  }

  console.log("✅ ServiceHub Frontend Ready");
}

// ========================================
// ERROR HANDLING
// ========================================

/**
 * Global error handler
 */
window.addEventListener("error", (event) => {
  console.error("Global error:", event.error);
  // In production, send to error tracking service
});

window.addEventListener("unhandledrejection", (event) => {
  console.error("Unhandled promise rejection:", event.reason);
  // In production, send to error tracking service
});

// ========================================
// DOM READY
// ========================================

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

// Export functions for testing (if using modules)
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    debounce,
    throttle,
    storePreference,
    getPreference,
    isValidEmail,
    showToast,
  };
}
