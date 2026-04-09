/**
 * Search Results Page JavaScript
 * ServiceHub - Provider Listings & Filtering
 * Version: 1.0.0
 */

"use strict";

// ========================================
// DOM ELEMENTS
// ========================================

const filterToggle = document.querySelector(".btn-filter-toggle");
const filterSidebar = document.querySelector(".filters-sidebar");
const closeFiltersBtn = document.querySelector(".btn-close-filters");
const sortSelect = document.querySelector(".sort-select");
const clearFiltersBtn = document.querySelector(".btn-clear-filters");
const maxPriceInput = document.getElementById("max-price");
const minPriceInput = document.getElementById("min-price");
const priceRangeMin = document.getElementById("price-range-min");
const priceRangeMax = document.getElementById("price-range-max");
const saveButtons = document.querySelectorAll(".btn-save-provider");
const contactButtons = document.querySelectorAll(".btn-contact-provider");
const filterCheckboxes = document.querySelectorAll(".filter-checkbox input");
const loadMoreBtn = document.querySelector(".btn-load-more");

// ========================================
// STATE MANAGEMENT
// ========================================

const filtersState = {
  priceMin: 0,
  priceMax: 100000,
  experience: [],
  rating: [],
  availability: [],
  skills: [],
  jobsCompleted: [],
  sortBy: "relevance",
};

const savedProviders = new Set(
  JSON.parse(localStorage.getItem("saved_providers") || "[]"),
);

// ========================================
// MOBILE FILTER SIDEBAR
// ========================================

/**
 * Initialize mobile filter toggle
 */
function initializeFilterToggle() {
  if (filterToggle) {
    filterToggle.addEventListener("click", openFilterSidebar);
  }

  if (closeFiltersBtn) {
    closeFiltersBtn.addEventListener("click", closeFilterSidebar);
  }

  // Close on outside click
  document.addEventListener("click", (e) => {
    if (filterSidebar && filterSidebar.classList.contains("open")) {
      if (
        !filterSidebar.contains(e.target) &&
        !filterToggle.contains(e.target)
      ) {
        closeFilterSidebar();
      }
    }
  });
}

/**
 * Open filter sidebar (mobile)
 */
function openFilterSidebar() {
  if (filterSidebar) {
    filterSidebar.classList.add("open");
    document.body.style.overflow = "hidden";
  }
}

/**
 * Close filter sidebar (mobile)
 */
function closeFilterSidebar() {
  if (filterSidebar) {
    filterSidebar.classList.remove("open");
    document.body.style.overflow = "auto";
  }
}

// ========================================
// PRICE RANGE FILTER
// ========================================

/**
 * Initialize price range filter
 */
function initializePriceFilter() {
  if (!minPriceInput || !maxPriceInput || !priceRangeMin || !priceRangeMax)
    return;

  // Sync text inputs with range sliders
  minPriceInput.addEventListener("input", (e) => {
    const value = Math.min(
      parseInt(e.target.value),
      parseInt(maxPriceInput.value),
    );
    e.target.value = value;
    priceRangeMin.value = value;
    filtersState.priceMin = value;
    applyFilters();
  });

  maxPriceInput.addEventListener("input", (e) => {
    const value = Math.max(
      parseInt(e.target.value),
      parseInt(minPriceInput.value),
    );
    e.target.value = value;
    priceRangeMax.value = value;
    filtersState.priceMax = value;
    applyFilters();
  });

  // Sync range sliders with text inputs
  priceRangeMin.addEventListener("input", (e) => {
    const value = Math.min(
      parseInt(e.target.value),
      parseInt(priceRangeMax.value),
    );
    e.target.value = value;
    minPriceInput.value = value;
    filtersState.priceMin = value;
    applyFilters();
  });

  priceRangeMax.addEventListener("input", (e) => {
    const value = Math.max(
      parseInt(e.target.value),
      parseInt(priceRangeMin.value),
    );
    e.target.value = value;
    maxPriceInput.value = value;
    filtersState.priceMax = value;
    applyFilters();
  });
}

// ========================================
// FILTER CHECKBOXES
// ========================================

/**
 * Initialize filter checkboxes
 */
function initializeFilterCheckboxes() {
  filterCheckboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", handleFilterChange);
  });
}

/**
 * Handle filter checkbox changes
 */
function handleFilterChange(e) {
  const checkbox = e.target;
  const value = checkbox.value;

  // Determine which category the checkbox belongs to
  const parent = checkbox.closest(".filter-group");
  if (!parent) return;

  const title = parent.querySelector(".filter-group-title")?.textContent;

  if (title.includes("Experience")) {
    updateFilterArray(filtersState.experience, value, checkbox.checked);
  } else if (title.includes("Rating")) {
    updateFilterArray(filtersState.rating, value, checkbox.checked);
  } else if (title.includes("Availability")) {
    updateFilterArray(filtersState.availability, value, checkbox.checked);
  } else if (title.includes("Skills")) {
    updateFilterArray(filtersState.skills, value, checkbox.checked);
  } else if (title.includes("Jobs")) {
    updateFilterArray(filtersState.jobsCompleted, value, checkbox.checked);
  }

  applyFilters();
}

/**
 * Update filter array
 */
function updateFilterArray(arr, value, isChecked) {
  if (isChecked) {
    if (!arr.includes(value)) {
      arr.push(value);
    }
  } else {
    const index = arr.indexOf(value);
    if (index > -1) {
      arr.splice(index, 1);
    }
  }
}

// ========================================
// SORTING
// ========================================

/**
 * Initialize sorting
 */
function initializeSorting() {
  if (sortSelect) {
    sortSelect.addEventListener("change", (e) => {
      filtersState.sortBy = e.target.value;
      applyFilters();
      console.log("Sort changed to:", e.target.value);
    });
  }
}

// ========================================
// CLEAR FILTERS
// ========================================

/**
 * Initialize clear filters button
 */
function initializeClearFilters() {
  if (clearFiltersBtn) {
    clearFiltersBtn.addEventListener("click", clearAllFilters);
  }
}

/**
 * Clear all filters
 */
function clearAllFilters() {
  // Reset state
  filtersState.priceMin = 0;
  filtersState.priceMax = 100000;
  filtersState.experience = [];
  filtersState.rating = [];
  filtersState.availability = [];
  filtersState.skills = [];
  filtersState.jobsCompleted = [];
  filtersState.sortBy = "relevance";

  // Reset UI
  if (minPriceInput) minPriceInput.value = 0;
  if (maxPriceInput) maxPriceInput.value = 100000;
  if (priceRangeMin) priceRangeMin.value = 0;
  if (priceRangeMax) priceRangeMax.value = 100000;
  if (sortSelect) sortSelect.value = "relevance";

  filterCheckboxes.forEach((checkbox) => {
    checkbox.checked = false;
  });

  applyFilters();
  showToast("Filters cleared", "info");
}

// ========================================
// APPLY FILTERS
// ========================================

/**
 * Apply current filters (simulate filtering)
 */
function applyFilters() {
  console.log("Applying filters:", filtersState);

  // Store filter state
  localStorage.setItem("filters_state", JSON.stringify(filtersState));

  // Simulate API call to filter providers
  // In production, this would send filters to backend

  // Show feedback
  const filterCount = Object.values(filtersState).reduce((count, arr) => {
    return count + (Array.isArray(arr) ? arr.length : 0);
  }, 0);

  if (filterCount > 0) {
    showToast(`Filters applied (${filterCount} active)`, "info", 2000);
  }

  // Close mobile sidebar
  closeFilterSidebar();
}

// ========================================
// SAVE/FAVORITE PROVIDERS
// ========================================

/**
 * Initialize save buttons
 */
function initializeSaveButtons() {
  saveButtons.forEach((btn, index) => {
    // Load saved status
    if (savedProviders.has(index)) {
      btn.classList.add("saved");
    }

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      toggleSaveProvider(btn, index);
    });
  });
}

/**
 * Toggle save provider
 */
function toggleSaveProvider(btn, index) {
  if (savedProviders.has(index)) {
    savedProviders.delete(index);
    btn.classList.remove("saved");
    showToast("Removed from saved providers", "info", 2000);
  } else {
    savedProviders.add(index);
    btn.classList.add("saved");
    showToast("Added to saved providers", "success", 2000);
  }

  // Update localStorage
  localStorage.setItem(
    "saved_providers",
    JSON.stringify(Array.from(savedProviders)),
  );
}

// ========================================
// CONTACT PROVIDER
// ========================================

/**
 * Initialize contact buttons
 */
function initializeContactButtons() {
  contactButtons.forEach((btn, index) => {
    btn.addEventListener("click", handleContactClick);
  });
}

/**
 * Handle contact provider click
 */
function handleContactClick(e) {
  const btn = e.target.closest(".btn-contact-provider");
  const card = btn.closest(".provider-card");
  const providerName =
    card?.querySelector(".provider-name")?.textContent || "Provider";
  const price = card?.querySelector(".price-value")?.textContent || "";

  console.log("Contact clicked for:", {
    name: providerName,
    startingPrice: price,
    timestamp: new Date().toISOString(),
  });

  // Store analytics before navigation
  storeSearchAnalytics("provider_contact", {
    providerName: providerName,
    price: price,
  });

  // Show feedback
  showToast(`Connecting with ${providerName}...`, "info");

  // Navigate to contact page with provider name as parameter
  setTimeout(() => {
    const providerSlug = providerName.toLowerCase().replace(/\s+/g, "-");
    window.location.href = `contact.html?provider=${providerSlug}`;
  }, 500);
}

// ========================================
// LOAD MORE
// ========================================

/**
 * Initialize load more button
 */
function initializeLoadMore() {
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", handleLoadMore);
  }
}

/**
 * Handle load more providers
 */
function handleLoadMore() {
  const btn = loadMoreBtn;
  const originalText = btn.textContent;

  btn.disabled = true;
  btn.textContent = "Loading...";

  // Simulate loading delay
  setTimeout(() => {
    btn.textContent = "Loaded 6 more providers!";
    showToast("6 more providers loaded", "success", 2000);

    setTimeout(() => {
      btn.textContent = originalText;
      btn.disabled = false;
    }, 2000);
  }, 1500);

  // In production, load more from backend
}

// ========================================
// ANALYTICS & TRACKING
// ========================================

/**
 * Store search analytics
 */
function storeSearchAnalytics(action, data) {
  const analytics = {
    action: action,
    filters: filtersState,
    ...data,
    timestamp: new Date().toISOString(),
  };

  console.log("Analytics:", analytics);

  // In production, send to analytics service
  const storedAnalytics = JSON.parse(
    localStorage.getItem("search_analytics") || "[]",
  );
  storedAnalytics.push(analytics);
  localStorage.setItem(
    "search_analytics",
    JSON.stringify(storedAnalytics.slice(-50)),
  ); // Keep last 50
}

// ========================================
// PROVIDER CARD INTERACTIONS
// ========================================

/**
 * Initialize provider card interactions
 */
function initializeProviderCards() {
  const cards = document.querySelectorAll(".provider-card");
  cards.forEach((card, index) => {
    // Click on card to view details (in production, opens detail page)
    card.addEventListener("click", (e) => {
      if (!e.target.closest("button")) {
        const providerName = card.querySelector(".provider-name")?.textContent;
        console.log("Provider card clicked:", providerName);
        storeSearchAnalytics("provider_view", { provider: providerName });
      }
    });
  });
}

// ========================================
// BREADCRUMB NAVIGATION
// ========================================

/**
 * Initialize breadcrumb links
 */
function initializeBreadcrumbs() {
  const breadcrumbs = document.querySelectorAll(".breadcrumb-link");
  breadcrumbs.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      console.log("Breadcrumb clicked:", link.textContent);
      // In production, navigate to appropriate page
    });
  });
}

// ========================================
// UTILITY FUNCTIONS (from main.js)
// ========================================

const CONFIG = {
  debounceDelay: 300,
  scrollOffset: 80,
  storeKey: "servicehub_prefs",
};

/**
 * Store user preference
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
 * Show toast notification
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

// ========================================
// PAGE INITIALIZATION
// ========================================

/**
 * Main initialization function
 */
function init() {
  console.log("🚀 Search Results Page Initializing...");

  // Initialize features
  initializeFilterToggle();
  initializePriceFilter();
  initializeFilterCheckboxes();
  initializeSorting();
  initializeClearFilters();
  initializeSaveButtons();
  initializeContactButtons();
  initializeLoadMore();
  initializeProviderCards();
  initializeBreadcrumbs();

  // Load saved filter state
  const savedFilters = localStorage.getItem("filters_state");
  if (savedFilters) {
    Object.assign(filtersState, JSON.parse(savedFilters));
  }

  // Track page view
  storeSearchAnalytics("search_results_page_view", {
    category: document.querySelector(".results-title")?.textContent,
    location: document.querySelector(".result-location")?.textContent,
  });

  console.log("✅ Search Results Page Ready");
}

// ========================================
// ERROR HANDLING
// ========================================

window.addEventListener("error", (event) => {
  console.error("Global error:", event.error);
});

window.addEventListener("unhandledrejection", (event) => {
  console.error("Unhandled promise rejection:", event.reason);
});

// ========================================
// DOM READY
// ========================================

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}

// Export for testing
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    updateFilterArray,
    clearAllFilters,
    toggleSaveProvider,
    storeSearchAnalytics,
  };
}
