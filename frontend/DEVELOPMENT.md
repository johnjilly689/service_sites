# DEVELOPMENT GUIDE

## 🎯 Project Development Guidelines

### File Structure Overview

```
frontend/
├── index.html                    # Main homepage (SEO optimized)
├── assets/
│   ├── css/
│   │   └── styles.css           # Production CSS (complete styling)
│   ├── js/
│   │   └── main.js              # Production JavaScript (all features)
│   └── images/
│       └── icons/               # SVG icons (for future assets)
├── package.json                 # NPM configuration
├── README.md                    # Full project documentation
├── DEVELOPMENT.md               # This file
└── .gitignore                   # Git ignore rules
```

---

## 🚀 Getting Started

### Prerequisites

- Modern web browser (Chrome, Firefox, Safari, Edge)
- Text editor (VS Code recommended)
- Optional: Node.js for local server

### Setup Steps

1. **Clone/Download Project**

   ```bash
   git clone <your-repo-url>
   cd frontend
   ```

2. **Start Local Server**

   ```bash
   # Using http-server (Node.js)
   npm install
   npm start

   # Using Python 3
   python -m http.server 8000

   # Using PHP
   php -S localhost:8000
   ```

3. **Access Application**
   - Open browser: `http://localhost:8000`
   - Or directly open `index.html` in browser

---

## 📝 Code Conventions

### HTML Best Practices

```html
<!-- Always use semantic HTML -->
<header><!-- Navigation --></header>
<main><!-- Page content --></main>
<section><!-- Important sections --></section>
<article><!-- Article content --></article>
<footer><!-- Footer content --></footer>

<!-- Always include accessibility attributes -->
<button aria-label="Close menu">X</button>
<input aria-label="Search services" placeholder="..." />
<a href="#" title="Link description">Link</a>
```

### CSS Naming Convention

```css
/* Use BEM for complex components */
.component {
}
.component__element {
}
.component--modifier {
}

/* Example */
.category-card {
}
.category-card__icon {
}
.category-card--active {
}

/* Utility classes */
.sr-only {
} /* Screen reader only */
.hidden {
} /* Hidden from display */
```

### JavaScript Best Practices

```javascript
// Use 'use strict' for safer code
"use strict";

// Use constants for configuration
const CONFIG = {
  apiEndpoint: "https://api.example.com",
  timeout: 5000,
};

// Use meaningful variable names
const isValidEmail = true; // Not: let x = true;

// Use arrow functions
const handleClick = () => {};

// Use async/await for promises
async function fetchData() {
  try {
    const response = await fetch(url);
    return response.json();
  } catch (error) {
    console.error("Error:", error);
  }
}

// Use destructuring
const { name, email } = userData;
```

---

## 🎨 CSS Customization

### Modifying Colors

Edit the CSS variables in `styles.css`:

```css
:root {
  --primary-color: #2563eb; /* Main brand color */
  --primary-dark: #1e40af; /* Hover state */
  --primary-light: #3b82f6; /* Secondary use */
  --success-color: #10b981; /* Success state */
  --danger-color: #ef4444; /* Error state */
}
```

### Adding New Sections

1. **Add HTML** in `index.html`:

   ```html
   <section class="my-section">
     <div class="my-container">
       <!-- Content -->
     </div>
   </section>
   ```

2. **Add CSS** in `styles.css`:

   ```css
   .my-section {
     padding: var(--spacing-4xl) var(--spacing-xl);
     background-color: var(--white);
   }

   .my-container {
     max-width: 1400px;
     margin: 0 auto;
   }
   ```

3. **Add JavaScript** in `main.js`:

   ```javascript
   function initializeMySection() {
     const elements = document.querySelectorAll(".my-section");
     elements.forEach((el) => {
       el.addEventListener("click", handleClick);
     });
   }

   // Call in init()
   function init() {
     initializeMySection();
   }
   ```

---

## 🧪 Testing & Debugging

### Browser DevTools

- **F12** or **Right-click → Inspect** to open DevTools
- **Console tab** shows JavaScript errors and logs
- **Network tab** shows all HTTP requests
- **Lighthouse tab** runs performance audit

### Common Debug Patterns

```javascript
// Log values
console.log("Value:", variable);

// Conditional logging
if (DEBUG) console.log("Debug info");

// Timing operations
console.time("operation");
// ... code to measure
console.timeEnd("operation");

// Break on specific conditions
debugger; // Pauses execution in DevTools
```

### Performance Testing

```javascript
// Measure page performance
const perfData = window.performance.timing;
const pageLoadTime = perfData.loadEventEnd - perfData.navigationStart;
console.log("Page loaded in:", pageLoadTime, "ms");
```

---

## 🔗 API Integration

### Connecting to Backend

1. **Update Fetch Calls**

   ```javascript
   async function handleSearch() {
     const query = searchInputs[0].value;

     try {
       const response = await fetch(`/api/search?q=${query}`);
       const data = await response.json();
       // Handle data
     } catch (error) {
       showToast("Error: " + error.message, "error");
     }
   }
   ```

2. **Add CORS Headers** (if needed)

   ```javascript
   const response = await fetch(url, {
     method: "GET",
     headers: {
       "Content-Type": "application/json",
       Authorization: `Bearer ${token}`,
     },
   });
   ```

3. **Error Handling**
   ```javascript
   try {
     const response = await fetch(url);
     if (!response.ok) {
       throw new Error(`HTTP error! status: ${response.status}`);
     }
     return response.json();
   } catch (error) {
     console.error("Fetch error:", error);
     throw error;
   }
   ```

---

## 📦 Adding Dependencies

### Using NPM

```bash
# Install package
npm install package-name

# Install dev dependency
npm install --save-dev package-name

# Update all packages
npm update

# List installed packages
npm list
```

### Popular Packages

- **http-server**: Local development server
- **webpack**: Module bundler
- **babel**: JavaScript transpiler
- **eslint**: Code quality tool
- **prettier**: Code formatter

---

## 🔐 Security Considerations

### Input Validation

```javascript
// Always validate user input
function sanitizeInput(input) {
  return input
    .trim()
    .replace(/[<>]/g, "") // Remove script tags
    .substring(0, 255); // Limit length
}
```

### Safe DOM Updates

```javascript
// Use textContent (safe) not innerHTML (vulnerable)
element.textContent = userInput; // SAFE
element.innerHTML = userInput; // VULNERABLE to XSS

// Use innerText for display
element.innerText = "Safe text";
```

### Environment Variables

```javascript
// Use .env for sensitive data
// Never commit .env to version control
const API_KEY = process.env.API_KEY;
```

---

## 📊 Performance Optimization

### Optimization Techniques

1. **Lazy Loading**

   ```javascript
   const images = document.querySelectorAll("img[data-src]");
   const imageObserver = new IntersectionObserver((entries) => {
     entries.forEach((entry) => {
       if (entry.isIntersecting) {
         entry.target.src = entry.target.dataset.src;
       }
     });
   });
   images.forEach((img) => imageObserver.observe(img));
   ```

2. **Debouncing**

   ```javascript
   // Use provided debounce function
   const debouncedSearch = debounce(handleSearch, 300);
   searchInput.addEventListener("input", debouncedSearch);
   ```

3. **Caching**
   ```javascript
   const cache = new Map();
   function getCachedData(key) {
     if (cache.has(key)) return cache.get(key);
     const data = fetchData(key);
     cache.set(key, data);
     return data;
   }
   ```

---

## 🚀 Deployment Checklist

- [ ] All images optimized
- [ ] CSS minified (for production)
- [ ] JavaScript minified (for production)
- [ ] Meta tags updated
- [ ] Social sharing images added
- [ ] Error tracking configured
- [ ] Analytics installed
- [ ] Security headers set
- [ ] 404 page created
- [ ] Robots.txt configured
- [ ] Sitemap.xml created
- [ ] SSL certificate installed
- [ ] Performance audit passed
- [ ] Accessibility audit passed

---

## 📚 Useful Resources

### Learning & Documentation

- [MDN Web Docs](https://developer.mozilla.org/)
- [Can I Use](https://caniuse.com/) - Browser compatibility
- [CSS Tricks](https://css-tricks.com/)
- [JavaScript.info](https://javascript.info/)

### Tools

- [DevTools](https://developer.chrome.com/docs/devtools/)
- [Lighthouse](https://developers.google.com/web/tools/lighthouse)
- [WebPageTest](https://www.webpagetest.org/)
- [Google PageSpeed Insights](https://pagespeed.web.dev/)

---

## 🐛 Troubleshooting

### Issue: "Local file access" error

**Solution**: Use a local server instead of opening HTML directly

### Issue: Styles not loading

**Solution**: Check CSS path in `<link>` tag and verify file exists

### Issue: JavaScript not working

**Solution**: Check browser console for errors, verify script path

### Issue: LocalStorage not working

**Solution**: Check browser privacy settings, use incognito mode

---

## 📞 Support & Contribution

For bugs, feature requests, or contributions:

1. Create an issue with detailed description
2. Fork the repository
3. Create feature branch: `git checkout -b feature/your-feature`
4. Commit changes: `git commit -am 'Add feature'`
5. Push to branch: `git push origin feature/your-feature`
6. Submit pull request

---

**Last Updated**: April 2026  
**Version**: 1.0.0
