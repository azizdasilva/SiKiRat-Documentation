/**
 * SiKiRat Documentation - Main JavaScript
 * Handles navigation, search, theme toggle, and interactivity
 * Version: 1.0
 * Date: April 6, 2026
 */

// ============================================
// DOM Content Loaded
// ============================================
document.addEventListener('DOMContentLoaded', () => {
  initializeSidebar();
  initializeSearch();
  initializeSmoothScroll();
  initializeActiveNavigation();
  initializeCodeCopyButtons();
  initializeMobileMenu();
  initializeAnimations();
});

// ============================================
// Sidebar Navigation
// ============================================
function initializeSidebar() {
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      // Allow default navigation for links
      // Close mobile menu if open
      const sidebar = document.querySelector('.doc-sidebar');
      if (sidebar && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
      }
    });
  });
}

// ============================================
// Search Functionality
// ============================================
function initializeSearch() {
  const searchInput = document.getElementById('search-input');
  if (!searchInput) return;

  const searchResults = document.getElementById('search-results');
  
  // Search index - will be populated from page data
  let searchIndex = [];

  // Build search index from navigation links
  const navLinks = document.querySelectorAll('.nav-link');
  navLinks.forEach(link => {
    const text = link.querySelector('.nav-link-text')?.textContent || '';
    const href = link.getAttribute('href') || '';
    if (text && href) {
      searchIndex.push({ text, href, type: 'page' });
    }
  });

  // Debounce function for search input
  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  };

  // Search handler
  const handleSearch = (query) => {
    if (!query || query.length < 2) {
      if (searchResults) searchResults.innerHTML = '';
      return;
    }

    const results = searchIndex.filter(item => 
      item.text.toLowerCase().includes(query.toLowerCase())
    );

    if (searchResults) {
      if (results.length === 0) {
        searchResults.innerHTML = '<div class="search-no-results">No results found</div>';
      } else {
        searchResults.innerHTML = results.map(result => `
          <a href="${result.href}" class="search-result-item">
            <span class="search-result-text">${result.text}</span>
            <span class="search-result-type badge badge-primary">${result.type}</span>
          </a>
        `).join('');
      }
    }
  };

  searchInput.addEventListener('input', debounce((e) => {
    handleSearch(e.target.value);
  }, 300));

  // Keyboard shortcut for search (Ctrl/Cmd + K)
  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      searchInput.focus();
    }
  });
}

// ============================================
// Smooth Scroll for Anchor Links
// ============================================
function initializeSmoothScroll() {
  const anchorLinks = document.querySelectorAll('a[href^="#"]');
  
  anchorLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href');
      if (targetId === '#') return;
      
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        const headerOffset = 80;
        const elementPosition = targetElement.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'smooth'
        });

        // Update URL without page reload
        history.pushState(null, null, targetId);
      }
    });
  });
}

// ============================================
// Active Navigation Highlighting
// ============================================
function initializeActiveNavigation() {
  const currentPath = window.location.pathname;
  const navLinks = document.querySelectorAll('.nav-link');
  
  navLinks.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath || currentPath.includes(href)) {
      link.classList.add('active');
    }
  });

  // Update on scroll
  const sections = document.querySelectorAll('section[id]');
  if (sections.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '-100px 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));
}

// ============================================
// Code Copy Buttons
// ============================================
function initializeCodeCopyButtons() {
  const codeBlocks = document.querySelectorAll('pre');
  
  codeBlocks.forEach(block => {
    const wrapper = document.createElement('div');
    wrapper.className = 'code-block';
    
    const header = document.createElement('div');
    header.className = 'code-header';
    
    const lang = document.createElement('span');
    lang.className = 'code-lang';
    // Try to detect language from class
    const code = block.querySelector('code');
    const langClass = code?.className || '';
    const langMatch = langClass.match(/language-(\w+)/);
    lang.textContent = langMatch ? langMatch[1].toUpperCase() : 'CODE';
    
    const copyBtn = document.createElement('button');
    copyBtn.className = 'code-copy';
    copyBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>';
    copyBtn.title = 'Copy code';
    
    copyBtn.addEventListener('click', async () => {
      const code = block.querySelector('code') || block;
      const text = code.textContent;
      
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
        copyBtn.title = 'Copied!';
        
        setTimeout(() => {
          copyBtn.innerHTML = '<svg viewBox="0 0 24 24"><path d="M16 1H4c-1.1 0-2 .9-2 2v14h2V3h12V1zm3 4H8c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h11c1.1 0 2-.9 2-2V7c0-1.1-.9-2-2-2zm0 16H8V7h11v14z"/></svg>';
          copyBtn.title = 'Copy code';
        }, 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    });
    
    header.appendChild(lang);
    header.appendChild(copyBtn);
    
    block.parentNode.insertBefore(wrapper, block);
    wrapper.appendChild(header);
    wrapper.appendChild(block);
  });
}

// ============================================
// Mobile Menu Toggle
// ============================================
function initializeMobileMenu() {
  const menuToggle = document.getElementById('menu-toggle');
  const sidebar = document.querySelector('.doc-sidebar');
  
  if (menuToggle && sidebar) {
    menuToggle.addEventListener('click', () => {
      sidebar.classList.toggle('open');
    });

    // Close sidebar when clicking outside
    document.addEventListener('click', (e) => {
      if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('open');
      }
    });
  }
}

// ============================================
// Scroll Animations
// ============================================
function initializeAnimations() {
  const animatedElements = document.querySelectorAll('.card, .diagram-container, .table-container, .alert');
  
  const observerOptions = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-fadeIn');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  animatedElements.forEach(element => {
    element.style.opacity = '0';
    observer.observe(element);
  });
}

// ============================================
// Utility Functions
// ============================================

/**
 * Format date for display
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}

/**
 * Copy text to clipboard
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!', 'success');
  } catch (err) {
    console.error('Failed to copy:', err);
    showToast('Failed to copy', 'error');
  }
}

/**
 * Show toast notification
 */
function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed;
    bottom: 20px;
    right: 20px;
    padding: 12px 24px;
    background: ${type === 'success' ? '#00E676' : type === 'error' ? '#FF5252' : '#40C4FF'};
    color: ${type === 'success' ? '#000' : '#fff'};
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    z-index: 10000;
    animation: slideInRight 0.3s ease-out;
  `;
  
  document.body.appendChild(toast);
  
  setTimeout(() => {
    toast.style.animation = 'slideInRight 0.3s ease-out reverse';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

/**
 * Generate table of contents from headings
 */
function generateTOC(containerSelector = '.doc-content') {
  const container = document.querySelector(containerSelector);
  if (!container) return;
  
  const headings = container.querySelectorAll('h2, h3');
  if (headings.length === 0) return;
  
  const toc = document.createElement('div');
  toc.className = 'toc';
  
  const tocTitle = document.createElement('div');
  tocTitle.className = 'toc-title';
  tocTitle.textContent = 'Table of Contents';
  toc.appendChild(tocTitle);
  
  const tocList = document.createElement('ul');
  tocList.className = 'toc-list';
  
  headings.forEach((heading, index) => {
    if (!heading.id) {
      heading.id = `section-${index}`;
    }
    
    const listItem = document.createElement('li');
    listItem.className = 'toc-item';
    
    const link = document.createElement('a');
    link.className = 'toc-link';
    link.href = `#${heading.id}`;
    
    const number = document.createElement('span');
    number.className = 'toc-number';
    number.textContent = index + 1;
    
    const text = document.createElement('span');
    text.textContent = heading.textContent;
    
    link.appendChild(number);
    link.appendChild(text);
    listItem.appendChild(link);
    tocList.appendChild(listItem);
  });
  
  toc.appendChild(tocList);
  
  // Insert after first heading or at top of content
  const firstHeading = container.querySelector('h1, h2');
  if (firstHeading) {
    firstHeading.parentNode.insertBefore(toc, firstHeading.nextSibling);
  } else {
    container.insertBefore(toc, container.firstChild);
  }
}

/**
 * Print current page
 */
function printPage() {
  window.print();
}

/**
 * Export page as PDF (using print dialog)
 */
function exportPDF() {
  showToast('Opening print dialog - select "Save as PDF"', 'info');
  setTimeout(() => window.print(), 500);
}

// ============================================
// Export functions for global access
// ============================================
window.SikiratDocs = {
  copyToClipboard,
  showToast,
  generateTOC,
  printPage,
  exportPDF,
  formatDate
};
