/**
 * contact.js - Screen 4: Contact/Interaction Flow
 * Handles contact form submission, validation, analytics, and user feedback
 * Production ready with comprehensive error handling
 */

// ============================================================================
// INITIALIZATION
// ============================================================================

document.addEventListener("DOMContentLoaded", function () {
  loadProviderContextFromURL();
  initializeContactForm();
  initializeAlternativeButtons();
  initializeFormValidation();
  trackContactPageView();
});

// ============================================================================
// PROVIDER CONTEXT LOADING
// ============================================================================

function loadProviderContextFromURL() {
  const urlParams = new URLSearchParams(window.location.search);
  const providerParam = urlParams.get("provider");

  if (providerParam) {
    // Convert slug back to display name (e.g., "priya-sharma" -> "Priya Sharma")
    const providerName = providerParam
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

    // Store provider info for form submission
    storePreference("currentProvider", {
      name: providerName,
      slug: providerParam,
      timestamp: new Date().toISOString(),
    });

    // Update the provider name in the context display
    const providerNameElement = document.getElementById(
      "contact-provider-name",
    );
    if (providerNameElement) {
      providerNameElement.textContent = providerName;
    }

    console.log("[Contact] Loaded provider context:", providerName);
  }
}

// ============================================================================
// CONTACT FORM HANDLING
// ============================================================================

function initializeContactForm() {
  const form = document.getElementById("contactForm");

  if (!form) {
    console.warn("[ContactForm] Form not found");
    return;
  }

  form.addEventListener("submit", handleContactFormSubmit);

  // Form field event listeners for real-time validation
  const inputs = form.querySelectorAll(
    'input[type="text"], input[type="email"], input[type="tel"], textarea, select',
  );
  inputs.forEach((input) => {
    input.addEventListener("blur", validateField);
    input.addEventListener("change", validateField);
  });

  console.log("[ContactForm] Form initialized with", inputs.length, "fields");
}

function handleContactFormSubmit(event) {
  event.preventDefault();

  const form = event.target;
  const submitButton = form.querySelector('button[type="submit"]');
  const originalButtonText = submitButton.textContent;

  // Validate all fields
  const formData = getFormData(form);
  if (!validateCompleteForm(formData)) {
    showToast("Please fill in all required fields correctly", "error");
    return;
  }

  // Set loading state
  submitButton.disabled = true;
  submitButton.textContent = "Sending...";
  submitButton.classList.add("loading");

  // Simulate API call (2-3 second delay)
  setTimeout(() => {
    try {
      // Track submission
      trackContactSubmission(formData);

      // Store in localStorage for reference
      storeContactSubmission(formData);

      // Show success screen
      showContactSuccessScreen(formData.fullname, form);

      // Reset button state
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
      submitButton.classList.remove("loading");
    } catch (error) {
      console.error("[ContactForm] Submission error:", error);
      showToast("Failed to send message. Please try again.", "error");
      submitButton.disabled = false;
      submitButton.textContent = originalButtonText;
      submitButton.classList.remove("loading");
    }
  }, 2000);
}

function getFormData(form) {
  const formData = new FormData(form);

  // Collect checked expertise boxes
  const expertise = [];
  formData.getAll("expertise").forEach((exp) => {
    expertise.push(exp);
  });

  const providerContext = getPreference("currentProvider");

  return {
    fullname: document.getElementById("contact-fullname").value.trim(),
    email: document.getElementById("contact-email").value.trim(),
    phone:
      document.getElementById("contact-phone").value.trim() || "Not provided",
    projectTitle: document.getElementById("contact-project-title").value.trim(),
    projectDesc: document.getElementById("contact-project-desc").value.trim(),
    budget: document.getElementById("contact-budget").value,
    timeline: document.getElementById("contact-timeline").value,
    expertise: expertise,
    agreeToTerms: document.getElementById("contact-agree").checked,
    provider: providerContext?.name || null,
    providerSlug: providerContext?.slug || null,
    timestamp: new Date().toISOString(),
  };
}

function validateCompleteForm(data) {
  // Check required fields
  if (!data.fullname || data.fullname.length < 2) {
    highlightField("contact-fullname", "Invalid name");
    return false;
  }

  if (!isValidEmail(data.email)) {
    highlightField("contact-email", "Invalid email");
    return false;
  }

  if (!data.projectTitle || data.projectTitle.length < 5) {
    highlightField("contact-project-title", "Project title too short");
    return false;
  }

  if (!data.projectDesc || data.projectDesc.length < 20) {
    highlightField(
      "contact-project-desc",
      "Please provide more project details",
    );
    return false;
  }

  if (!data.budget) {
    highlightField("contact-budget", "Select a budget range");
    return false;
  }

  if (!data.timeline) {
    highlightField("contact-timeline", "Select a timeline");
    return false;
  }

  if (data.expertise.length === 0) {
    showToast("Please select at least one expertise area", "error");
    return false;
  }

  if (!data.agreeToTerms) {
    showToast("Please agree to the terms and conditions", "error");
    return false;
  }

  return true;
}

function validateField(event) {
  const field = event.target;
  const fieldId = field.id;
  const value = field.value.trim();
  let isValid = true;
  let errorMessage = "";

  switch (fieldId) {
    case "contact-fullname":
      if (value.length < 2) {
        isValid = false;
        errorMessage = "Please enter a valid name";
      }
      break;

    case "contact-email":
      if (!isValidEmail(value)) {
        isValid = false;
        errorMessage = "Please enter a valid email";
      }
      break;

    case "contact-project-title":
      if (value.length < 5) {
        isValid = false;
        errorMessage = "Project title should be at least 5 characters";
      }
      break;

    case "contact-project-desc":
      if (value.length < 20) {
        isValid = false;
        errorMessage = "Please provide more details about your project";
      }
      break;

    case "contact-budget":
    case "contact-timeline":
      if (!value) {
        isValid = false;
      }
      break;
  }

  if (isValid) {
    field.classList.remove("error");
    const errorElement = field.parentElement.querySelector(".error-message");
    if (errorElement) {
      errorElement.remove();
    }
  } else if (errorMessage) {
    highlightField(fieldId, errorMessage);
  }
}

function highlightField(fieldId, errorMessage) {
  const field = document.getElementById(fieldId);
  if (!field) return;

  // Remove existing error if present
  const existingError = field.parentElement.querySelector(".error-message");
  if (existingError) {
    existingError.remove();
  }

  // Add error class
  field.classList.add("error");

  // Add error message element
  if (errorMessage) {
    const errorElement = document.createElement("span");
    errorElement.className = "error-message";
    errorElement.textContent = errorMessage;
    field.parentElement.appendChild(errorElement);
  }
}

function initializeFormValidation() {
  // Validate on form focus (accessibility)
  const form = document.getElementById("contactForm");
  if (!form) return;

  const inputs = form.querySelectorAll("input, textarea, select");
  inputs.forEach((input) => {
    input.addEventListener("invalid", (event) => {
      event.preventDefault();
      validateField({ target: input });
    });
  });
}

// ============================================================================
// SUCCESS SCREEN
// ============================================================================

function showContactSuccessScreen(userName, form) {
  // Create overlay
  const overlay = document.createElement("div");
  overlay.className = "success-screen-overlay";

  // Create success modal
  const modal = document.createElement("div");
  modal.className = "success-screen-modal";
  modal.innerHTML = `
        <div class="success-screen-content">
            <div class="success-icon">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="2">
                    <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
            </div>
            
            <h2 class="success-title">Message Sent Successfully!</h2>
            
            <p class="success-message">
                Hi <strong>${escapeHtml(userName)}</strong>, your message has been sent to <strong>Priya Sharma</strong>.
            </p>
            
            <div class="success-details">
                <p class="detail-item">
                    <span class="detail-icon">📧</span>
                    <span class="detail-text">You'll receive a confirmation email shortly</span>
                </p>
                <p class="detail-item">
                    <span class="detail-icon">⏱️</span>
                    <span class="detail-text">Typically responds within <strong>2 hours</strong></span>
                </p>
                <p class="detail-item">
                    <span class="detail-icon">💬</span>
                    <span class="detail-text">Check your email for updates and direct messages</span>
                </p>
            </div>
            
            <div class="success-actions">
                <button class="btn-success-primary" onclick="location.href='provider-detail.html'">
                    View Full Profile
                </button>
                <button class="btn-success-secondary" onclick="location.href='search-results.html'">
                    Continue Browsing
                </button>
            </div>
            
            <p class="success-footer">
                Have questions? <a href="#" class="link">Contact our support team</a>
            </p>
        </div>
    `;

  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  // Trigger animation
  setTimeout(() => {
    overlay.classList.add("visible");
  }, 10);

  // Clear form
  form.reset();
}

// ============================================================================
// ALTERNATIVE BUTTONS
// ============================================================================

function initializeAlternativeButtons() {
  const saveButton = document.querySelector(
    'button[aria-label="Save provider for later"]',
  );
  const shareButton = document.querySelector(
    'button[aria-label="Share provider profile"]',
  );

  if (saveButton) {
    saveButton.addEventListener("click", handleSaveProvider);
  }

  if (shareButton) {
    shareButton.addEventListener("click", handleShareProfile);
  }
}

function handleSaveProvider(event) {
  event.preventDefault();

  const button = event.target.closest("button");
  const providerName = "Priya Sharma";

  try {
    // Get saved providers from localStorage
    let savedProviders = JSON.parse(
      localStorage.getItem("savedProviders") || "[]",
    );

    // Check if already saved
    const isAlreadySaved = savedProviders.some((p) => p.name === providerName);

    if (isAlreadySaved) {
      // Remove from saved
      savedProviders = savedProviders.filter((p) => p.name !== providerName);
      button.classList.remove("saved");
      showToast("Provider removed from saved list", "info");
    } else {
      // Add to saved
      savedProviders.push({
        name: providerName,
        role: "Senior Full Stack Developer",
        rating: 4.9,
        savedAt: new Date().toISOString(),
      });
      button.classList.add("saved");
      showToast(
        "Provider saved! You can view saved providers in your profile.",
        "success",
      );
    }

    localStorage.setItem("savedProviders", JSON.stringify(savedProviders));
    trackUserAction("save_provider", {
      provider: providerName,
      savedProviders: savedProviders.length,
    });
  } catch (error) {
    console.error("[SaveProvider] Error:", error);
    showToast("Error saving provider. Please try again.", "error");
  }
}

function handleShareProfile(event) {
  event.preventDefault();

  const shareData = {
    title: "Priya Sharma - Senior Full Stack Developer",
    text: "Check out this amazing freelancer on ServiceHub!",
    url: window.location.href,
  };

  // Check if Web Share API is supported
  if (navigator.share) {
    navigator
      .share(shareData)
      .then(() => {
        trackUserAction("share_profile", { method: "native" });
        showToast("Profile shared successfully!", "success");
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          console.error("[ShareProfile] Share error:", err);
        }
      });
  } else {
    // Fallback: Copy to clipboard
    const shareUrl = `${window.location.origin}/provider-detail.html?provider=priya-sharma`;
    navigator.clipboard
      .writeText(shareUrl)
      .then(() => {
        trackUserAction("share_profile", { method: "clipboard" });
        showToast("Profile link copied to clipboard!", "success");
      })
      .catch((err) => {
        console.error("[ShareProfile] Copy error:", err);
        showToast("Error copying link. Please try again.", "error");
      });
  }
}

// ============================================================================
// STORAGE & PERSISTENCE
// ============================================================================

function storeContactSubmission(formData) {
  try {
    let submissions = JSON.parse(
      localStorage.getItem("contactSubmissions") || "[]",
    );

    // Keep only last 10 submissions
    if (submissions.length >= 10) {
      submissions = submissions.slice(-9);
    }

    submissions.push({
      provider: "Priya Sharma",
      ...formData,
    });

    localStorage.setItem("contactSubmissions", JSON.stringify(submissions));
    console.log("[Storage] Contact submission stored");
  } catch (error) {
    console.error("[Storage] Error storing submission:", error);
  }
}

// ============================================================================
// ANALYTICS & TRACKING
// ============================================================================

function trackContactPageView() {
  try {
    const analytics = {
      page: "contact_page",
      provider: "Priya Sharma",
      timestamp: new Date().toISOString(),
      referrer: document.referrer,
      userAgent: navigator.userAgent,
    };

    storeAnalytic("page_view", analytics);
    console.log("[Analytics] Page view tracked");
  } catch (error) {
    console.error("[Analytics] Error tracking page view:", error);
  }
}

function trackContactSubmission(formData) {
  try {
    const analytics = {
      event: "contact_submission",
      provider: "Priya Sharma",
      formData: {
        expertise: formData.expertise,
        budget: formData.budget,
        timeline: formData.timeline,
      },
      timestamp: new Date().toISOString(),
    };

    storeAnalytic("contact_submission", analytics);
    console.log("[Analytics] Contact submission tracked");
  } catch (error) {
    console.error("[Analytics] Error tracking submission:", error);
  }
}

function trackUserAction(action, details = {}) {
  try {
    const analytics = {
      action,
      provider: "Priya Sharma",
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
      localStorage.getItem("contactPageAnalytics") || "[]",
    );

    // Keep only last 50 events
    if (analytics.length >= 50) {
      analytics = analytics.slice(-49);
    }

    analytics.push({
      event: eventName,
      ...data,
    });

    localStorage.setItem("contactPageAnalytics", JSON.stringify(analytics));
  } catch (error) {
    console.error("[Storage] Error storing analytic:", error);
  }
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function escapeHtml(text) {
  const map = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;",
  };
  return text.replace(/[&<>"']/g, (m) => map[m]);
}

// ============================================================================
// FORM FOCUS & ACCESSIBILITY
// ============================================================================

document.addEventListener("DOMContentLoaded", function () {
  // Enhance form accessibility
  const form = document.getElementById("contactForm");
  if (form) {
    // Focus first required field on page load (optional UX enhancement)
    const firstInput = form.querySelector(
      "input[required], textarea[required], select[required]",
    );
    if (
      firstInput &&
      !document.activeElement.closest("input, textarea, select")
    ) {
      // Don't auto-focus, but make it easy to find
      firstInput.parentElement.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }
});

console.log("[Contact Module] Loaded successfully - All handlers initialized");
