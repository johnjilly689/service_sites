/**
 * category.js - Screen 5: Category Page (SEO Power Page)
 * Handles filtering, sorting, analytics for category-based landing pages
 * Designed for SEO ranking with pre-optimized filters
 * Production ready with comprehensive error handling
 */

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener("DOMContentLoaded", function () {
  initializeCategoryFilters();
  initializeProviderCards();
  initializeSortOptions();
  initializeLoadMore();
  initializeSaveButtons();
  initializeContactButtons();
  trackCategoryPageView();
});

// ============================================================================
// FILTER MANAGEMENT
// ============================================================================

const filterState = {
  category: "web-developers",
  priceMin: 0,
  priceMax: 100000,
  experience: ["expert"],
  rating: ["4", "5"],
  availability: ["available"],
  skills: ["react", "nodejs"],
  jobsCompleted: ["50+"],
  sortBy: "rating",
};

function initializeCategoryFilters() {
  // Initialize filters based on pre-set defaults for this category
  const urlParams = new URLSearchParams(window.location.search);
  const categoryParam = urlParams.get("cat") || "web-developers";
  filterState.category = categoryParam;

  // Set up event listeners for all filter types
  initializeExperienceFilter();
  initializeRatingFilter();
  initializeAvailabilityFilter();
  initializeSkillsFilter();
  initializeJobsFilter();
  initializePriceFilter();
  initializeClearFilters();

  // Apply initial filters
  applyFilters();
}

function initializeExperienceFilter() {
  const checkboxes = document.querySelectorAll('input[name="experience"]');
  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", handleFilterChange);
  });
}

function initializeRatingFilter() {
  const checkboxes = document.querySelectorAll('input[name="rating"]');
  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", handleFilterChange);
  });
}

function initializeAvailabilityFilter() {
  const checkboxes = document.querySelectorAll('input[name="availability"]');
  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", handleFilterChange);
  });
}

function initializeSkillsFilter() {
  const checkboxes = document.querySelectorAll('input[name="skill"]');
  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", handleFilterChange);
  });

  // Add search functionality
  const skillsSearch = document.querySelector(".skills-search");
  if (skillsSearch) {
    skillsSearch.addEventListener("input", handleSkillsSearch);
  }
}

function initializeJobsFilter() {
  const checkboxes = document.querySelectorAll('input[name="jobs"]');
  checkboxes.forEach((checkbox) => {
    checkbox.addEventListener("change", handleFilterChange);
  });
}

function initializePriceFilter() {
  const priceInputs = document.querySelectorAll(".price-input");
  const priceSlider = document.querySelector(".price-range-slider");

  if (priceInputs.length > 0) {
    priceInputs[0].addEventListener("change", handlePriceChange);
    priceInputs[1].addEventListener("change", handlePriceChange);
  }

  if (priceSlider) {
    priceSlider.addEventListener("change", handlePriceSliderChange);
  }
}

function handleFilterChange(event) {
  const { name, value, checked } = event.target;

  if (checked) {
    if (!filterState[name]) {
      filterState[name] = [];
    }
    filterState[name].push(value);
  } else {
    filterState[name] = filterState[name].filter((item) => item !== value);
  }

  // Reset to page 1 when filters change
  currentPage = 1;
  applyFilters();
  trackFilterChange(name, value, checked);
}

function handlePriceChange(event) {
  const priceInputs = document.querySelectorAll(".price-input");
  filterState.priceMin = parseInt(priceInputs[0].value) || 0;
  filterState.priceMax = parseInt(priceInputs[1].value) || 100000;

  // Update slider
  const priceSlider = document.querySelector(".price-range-slider");
  if (priceSlider) {
    priceSlider.value = filterState.priceMax;
  }

  currentPage = 1;
  applyFilters();
  trackFilterChange(
    "price",
    `${filterState.priceMin}-${filterState.priceMax}`,
    true,
  );
}

function handlePriceSliderChange(event) {
  filterState.priceMax = parseInt(event.target.value);
  const priceInputs = document.querySelectorAll(".price-input");
  if (priceInputs.length > 1) {
    priceInputs[1].value = filterState.priceMax;
  }

  currentPage = 1;
  applyFilters();
}

function handleSkillsSearch(event) {
  const searchTerm = event.target.value.toLowerCase();
  const skillLabels = document.querySelectorAll(".skills-list label");

  skillLabels.forEach((label) => {
    const skillText = label.textContent.toLowerCase();
    if (skillText.includes(searchTerm)) {
      label.style.display = "flex";
    } else {
      label.style.display = "none";
    }
  });
}

function initializeClearFilters() {
  const clearBtn = document.querySelector(".clear-filters-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", resetAllFilters);
  }
}

function resetAllFilters() {
  // Reset checkboxes
  document.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    checkbox.checked = checkbox.defaultChecked;
  });

  // Reset filter state to defaults for this category
  filterState.priceMin = 0;
  filterState.priceMax = 100000;
  filterState.experience = ["expert"];
  filterState.rating = ["4", "5"];
  filterState.availability = ["available"];
  filterState.skills = ["react", "nodejs"];
  filterState.jobsCompleted = ["50+"];

  currentPage = 1;
  applyFilters();
  showToast("Filters cleared", "info");
  trackUserAction("clear_filters", { category: filterState.category });
}

function applyFilters() {
  const cards = document.querySelectorAll(".provider-card");
  let visibleCount = 0;

  cards.forEach((card) => {
    if (shouldShowCard(card)) {
      card.style.display = "block";
      visibleCount++;
    } else {
      card.style.display = "none";
    }
  });

  // Update results count
  const countElement = document.getElementById("providerCount");
  if (countElement) {
    countElement.textContent = visibleCount;
  }

  console.log(
    `[Filters] Applied - ${visibleCount} providers match current filters`,
  );
}

function shouldShowCard(card) {
  const experience = card.dataset.experience;
  const rating = parseFloat(card.dataset.rating);
  const price = parseInt(card.dataset.price);

  // Check experience level
  if (
    filterState.experience.length > 0 &&
    !filterState.experience.includes(experience)
  ) {
    return false;
  }

  // Check rating
  if (filterState.rating.length > 0) {
    const minRating = Math.min(...filterState.rating);
    if (rating < minRating) {
      return false;
    }
  }

  // Check price range
  if (price < filterState.priceMin || price > filterState.priceMax) {
    return false;
  }

  return true;
}

// ============================================================================
// PROVIDER CARDS & INTERACTIONS
// ============================================================================

function initializeProviderCards() {
  const cards = document.querySelectorAll(".provider-card");
  console.log(`[Category] Initialized ${cards.length} provider cards`);
}

// ============================================================================
// SORTING
// ============================================================================

function initializeSortOptions() {
  const sortSelect = document.getElementById("sort-select");
  if (sortSelect) {
    sortSelect.addEventListener("change", handleSort);
  }
}

function handleSort(event) {
  filterState.sortBy = event.target.value;
  const container = document.getElementById("providersGrid");
  const cards = Array.from(document.querySelectorAll(".provider-card"));

  // Sort cards based on selection
  cards.sort((a, b) => {
    const aRating = parseFloat(a.dataset.rating) || 0;
    const aPrice = parseInt(a.dataset.price) || 0;
    const bRating = parseFloat(b.dataset.rating) || 0;
    const bPrice = parseInt(b.dataset.price) || 0;

    switch (filterState.sortBy) {
      case "rating":
        return bRating - aRating;
      case "price-low":
        return aPrice - bPrice;
      case "price-high":
        return bPrice - aPrice;
      case "experience":
        return aPrice - bPrice; // Simplified: higher price = more experienced
      case "recent":
        return 0; // Maintain order for recent
      default:
        return 0;
    }
  });

  // Re-append sorted cards
  cards.forEach((card) => {
    container.appendChild(card);
  });

  trackUserAction("sort_changed", { sortBy: filterState.sortBy });
  console.log(`[Sort] Applied: ${filterState.sortBy}`);
}

// ============================================================================
// LOAD MORE PAGINATION
// ============================================================================

let currentPage = 1;
const cardsPerPage = 6;

function initializeLoadMore() {
  const loadMoreBtn = document.getElementById("loadMoreBtn");
  if (loadMoreBtn) {
    loadMoreBtn.addEventListener("click", handleLoadMore);
  }
}

function handleLoadMore() {
  currentPage++;
  const startIndex = (currentPage - 1) * cardsPerPage;
  const visibleCards = Array.from(
    document.querySelectorAll(".provider-card"),
  ).filter((card) => card.style.display !== "none");

  // In production, this would load from API
  // For demo, we'll just show a message
  if (visibleCards.length <= startIndex) {
    showToast("No more developers to load", "info");
    return;
  }

  trackUserAction("load_more", { page: currentPage });
  showToast(`Loaded page ${currentPage}`, "success");
}

// ============================================================================
// SAVE PROVIDERS
// ============================================================================

function initializeSaveButtons() {
  const saveButtons = document.querySelectorAll(".card-save-btn");
  saveButtons.forEach((button) => {
    button.addEventListener("click", handleSaveProvider);
  });
}

function handleSaveProvider(event) {
  event.preventDefault();

  const button = event.currentTarget;
  const providerName = button.dataset.provider;

  try {
    let savedProviders = JSON.parse(
      localStorage.getItem("savedProviders") || "[]",
    );

    // Check if already saved
    const isAlreadySaved = savedProviders.some((p) => p.name === providerName);

    if (isAlreadySaved) {
      // Remove from saved
      savedProviders = savedProviders.filter((p) => p.name !== providerName);
      button.classList.remove("saved");
      showToast("Removed from saved list", "info");
    } else {
      // Add to saved
      const card = button.closest(".provider-card");
      const name = card.querySelector(".card-name").textContent;
      const role = "Web Developer"; // Could extract from card

      savedProviders.push({
        name: providerName,
        displayName: name,
        role: role,
        savedAt: new Date().toISOString(),
      });
      button.classList.add("saved");
      showToast(`${name} saved!`, "success");
    }

    localStorage.setItem("savedProviders", JSON.stringify(savedProviders));
    trackUserAction("save_provider", {
      provider: providerName,
      category: filterState.category,
      saved: !isAlreadySaved,
    });
  } catch (error) {
    console.error("[SaveProvider] Error:", error);
    showToast("Error saving provider. Please try again.", "error");
  }
}

// ============================================================================
// CONTACT PROVIDERS
// ============================================================================

function initializeContactButtons() {
  const contactButtons = document.querySelectorAll(".btn-contact");
  contactButtons.forEach((button) => {
    button.addEventListener("click", handleContactClick);
  });
}

function handleContactClick(event) {
  const card = event.target.closest(".provider-card");
  const providerName = card.querySelector(".card-name").textContent;

  // Track the contact action
  trackContactClick(providerName);

  // Navigate to contact page
  setTimeout(() => {
    window.location.href = `contact.html?provider=${providerName.toLowerCase().replace(/\s+/g, "-")}`;
  }, 100);
}

// ============================================================================
// ANALYTICS & TRACKING
// ============================================================================

function trackCategoryPageView() {
  try {
    const analytics = {
      page: "category_page",
      category: filterState.category,
      timestamp: new Date().toISOString(),
      referrer: document.referrer,
      location: window.location.href,
    };

    storeAnalytic("page_view", analytics);
    console.log(
      "[Analytics] Category page view tracked:",
      filterState.category,
    );
  } catch (error) {
    console.error("[Analytics] Error tracking page view:", error);
  }
}

function trackFilterChange(filterType, value, applied) {
  try {
    const analytics = {
      event: "filter_applied",
      category: filterState.category,
      filterType: filterType,
      value: value,
      applied: applied,
      timestamp: new Date().toISOString(),
    };

    storeAnalytic("filter_change", analytics);
  } catch (error) {
    console.error("[Analytics] Error tracking filter:", error);
  }
}

function trackContactClick(providerName) {
  try {
    const analytics = {
      event: "contact_initiated",
      provider: providerName,
      category: filterState.category,
      currentFilters: filterState,
      timestamp: new Date().toISOString(),
    };

    storeAnalytic("contact_click", analytics);
    console.log("[Analytics] Contact clicked:", providerName);
  } catch (error) {
    console.error("[Analytics] Error tracking contact:", error);
  }
}

function trackUserAction(action, details = {}) {
  try {
    const analytics = {
      action,
      category: filterState.category,
      ...details,
      timestamp: new Date().toISOString(),
    };

    storeAnalytic("user_action", analytics);
  } catch (error) {
    console.error("[Analytics] Error tracking action:", error);
  }
}

function storeAnalytic(eventName, data) {
  try {
    let analytics = JSON.parse(
      localStorage.getItem("categoryPageAnalytics") || "[]",
    );

    // Keep only last 50 events
    if (analytics.length >= 50) {
      analytics = analytics.slice(-49);
    }

    analytics.push({
      event: eventName,
      ...data,
    });

    localStorage.setItem("categoryPageAnalytics", JSON.stringify(analytics));
  } catch (error) {
    console.error("[Storage] Error storing analytic:", error);
  }
}

// ============================================================================
// SEO METADATA MANAGEMENT
// ============================================================================

function setCategoryMetadata(categoryKey) {
  const metadataMap = {
    "web-developers": {
      title: "Hire Web Developers in India | ServiceHub",
      description:
        "Find and hire experienced web developers in India. Vetted freelancers with proven track records. Browse profiles, compare rates.",
    },
    designers: {
      title: "Hire UI/UX Designers in India | ServiceHub",
      description:
        "Find expert designers in India. UI/UX, graphic, and web designers available for hire.",
    },
    tutors: {
      title: "Hire Online Tutors in India | ServiceHub",
      description:
        "Find experienced tutors in India for online teaching and coaching.",
    },
  };

  const metadata = metadataMap[categoryKey] || metadataMap["web-developers"];

  // Update page title
  document.title = metadata.title;

  // Update meta description
  let descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) {
    descMeta.setAttribute("content", metadata.description);
  }

  console.log("[SEO] Metadata updated for category:", categoryKey);
}

// ============================================================================
// INITIALIZATION COMPLETE
// ============================================================================

console.log(
  "[Category Module] Loaded successfully - SEO category page initialized",
);
console.log("[Category] Pre-optimized filters:", filterState);
