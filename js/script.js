/**
 * ==========================================================================
 * M/S NEW FURNITURE - PLYWOOD, GLASS & INTERIOR MATERIALS
 * COMPLETE PRODUCTION JAVASCRIPT (js/script.js)
 * Pure Vanilla JavaScript ES6+ (No Dependencies)
 * ==========================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  // --- 1. STATE & STORAGE MANAGEMENT ---
  const ENQUIRY_STORAGE_KEY = 'ms_new_furniture_enquiry_list';
  let enquiryList = [];

  // Load from sessionStorage or localStorage
  try {
    const saved = localStorage.getItem(ENQUIRY_STORAGE_KEY) || sessionStorage.getItem(ENQUIRY_STORAGE_KEY);
    if (saved) {
      enquiryList = JSON.parse(saved);
    }
  } catch (e) {
    console.warn('Storage access restricted or unavailable, memory storage will be used.');
  }

  const saveEnquiryList = () => {
    try {
      localStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(enquiryList));
    } catch (e) {
      try {
        sessionStorage.setItem(ENQUIRY_STORAGE_KEY, JSON.stringify(enquiryList));
      } catch (err) {
        // Fallback to memory only
      }
    }
  };

  // --- 2. DYNAMIC FOOTER YEAR ---
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // --- 3. STICKY HEADER & SCROLL STATE ---
  const header = document.getElementById('mainHeader');
  const onScroll = () => {
    if (!header) return;
    if (window.scrollY > 20) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // --- 4. BODY SCROLL LOCK HELPER ---
  let scrollLockCount = 0;
  const lockBodyScroll = () => {
    scrollLockCount++;
    if (scrollLockCount === 1) {
      document.body.style.overflow = 'hidden';
    }
  };
  const unlockBodyScroll = () => {
    scrollLockCount = Math.max(0, scrollLockCount - 1);
    if (scrollLockCount === 0) {
      document.body.style.overflow = '';
    }
  };

  // --- 5. TOAST NOTIFICATION SYSTEM ---
  const toastContainer = document.getElementById('toastContainer') || (() => {
    const div = document.createElement('div');
    div.id = 'toastContainer';
    div.className = 'toast-container';
    div.setAttribute('aria-live', 'polite');
    document.body.appendChild(div);
    return div;
  })();

  const showToast = (message, duration = 3000) => {
    const toast = document.createElement('div');
    toast.className = 'toast-message';
    toast.innerHTML = `
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <polyline points="20 6 9 17 4 12"></polyline>
      </svg>
      <span>${message}</span>
    `;
    toastContainer.innerHTML = '';
    toastContainer.appendChild(toast);
    setTimeout(() => {
      if (toast.parentNode === toastContainer) {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
      }
    }, duration);
  };

  // --- 6. MOBILE OFF-CANVAS MENU ---
  const mobileMenuToggle = document.getElementById('mobileNavToggle');
  const mobileMenuOverlay = document.getElementById('mobileMenuOverlay');
  const mobileMenuClose = document.getElementById('mobileMenuClose');
  const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

  const openMobileMenu = () => {
    if (!mobileMenuOverlay || !mobileMenuToggle) return;
    mobileMenuOverlay.classList.add('is-active');
    mobileMenuToggle.setAttribute('aria-expanded', 'true');
    mobileMenuOverlay.setAttribute('aria-hidden', 'false');
    lockBodyScroll();
    if (mobileMenuClose) mobileMenuClose.focus();
  };

  const closeMobileMenu = () => {
    if (!mobileMenuOverlay || !mobileMenuToggle) return;
    mobileMenuOverlay.classList.remove('is-active');
    mobileMenuToggle.setAttribute('aria-expanded', 'false');
    mobileMenuOverlay.setAttribute('aria-hidden', 'true');
    unlockBodyScroll();
    mobileMenuToggle.focus();
  };

  if (mobileMenuToggle) {
    mobileMenuToggle.addEventListener('click', openMobileMenu);
  }
  if (mobileMenuClose) {
    mobileMenuClose.addEventListener('click', closeMobileMenu);
  }
  if (mobileMenuOverlay) {
    mobileMenuOverlay.addEventListener('click', (e) => {
      if (e.target === mobileMenuOverlay) closeMobileMenu();
    });
  }
  mobileNavLinks.forEach(link => {
    link.addEventListener('click', closeMobileMenu);
  });

  // --- 7. ACTIVE NAVIGATION HIGHLIGHTING ---
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-link');

  const updateActiveNavLink = () => {
    const scrollPos = window.scrollY + 120;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  };
  window.addEventListener('scroll', updateActiveNavLink, { passive: true });
  updateActiveNavLink();

  // --- 8. SECTION REVEAL ANIMATIONS ---
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!prefersReducedMotion && 'IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll('.reveal-on-scroll');
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    revealTargets.forEach(target => {
      revealObserver.observe(target);
    });
  }

  // --- 9. CATALOGUE FILTERING & SEARCH ---
  const filterPills = document.querySelectorAll('.filter-pill');
  const searchInput = document.getElementById('productSearchInput');
  const clearSearchBtn = document.getElementById('clearSearchBtn');
  const productCards = document.querySelectorAll('.product-card');
  const noResultsEl = document.getElementById('catalogueNoResults');

  let activeCategoryFilter = 'all';
  let activeSearchQuery = '';

  const filterProducts = () => {
    let visibleCount = 0;

    productCards.forEach(card => {
      const category = card.getAttribute('data-category') || 'all';
      const title = (card.querySelector('.product-title')?.textContent || '').toLowerCase();
      const desc = (card.querySelector('.product-desc')?.textContent || '').toLowerCase();
      const specs = (card.querySelector('.product-specs-list')?.textContent || '').toLowerCase();

      const matchesCategory = activeCategoryFilter === 'all' || category === activeCategoryFilter;
      const matchesSearch = !activeSearchQuery || 
                            title.includes(activeSearchQuery) || 
                            desc.includes(activeSearchQuery) || 
                            specs.includes(activeSearchQuery);

      if (matchesCategory && matchesSearch) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (noResultsEl) {
      if (visibleCount === 0) {
        noResultsEl.classList.add('is-visible');
      } else {
        noResultsEl.classList.remove('is-visible');
      }
    }
  };

  filterPills.forEach(pill => {
    pill.addEventListener('click', () => {
      filterPills.forEach(p => p.classList.remove('is-active'));
      pill.classList.add('is-active');
      activeCategoryFilter = pill.getAttribute('data-filter') || 'all';
      filterProducts();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      activeSearchQuery = e.target.value.trim().toLowerCase();
      if (clearSearchBtn) {
        clearSearchBtn.style.display = activeSearchQuery ? 'inline-block' : 'none';
      }
      filterProducts();
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      activeSearchQuery = '';
      clearSearchBtn.style.display = 'none';
      filterProducts();
      if (searchInput) searchInput.focus();
    });
  }

  // --- 10. ENQUIRY DRAWER & LIST MANAGEMENT ---
  const enquiryOverlay = document.getElementById('enquiryDrawerOverlay');
  const enquiryCloseBtn = document.getElementById('enquiryDrawerClose');
  const enquiryTriggers = document.querySelectorAll('.enquiry-trigger-btn');
  const enquiryBadgeCountEls = document.querySelectorAll('.enquiry-count-badge');
  const enquiryItemsContainer = document.getElementById('enquiryItemsList');
  const enquiryEmptyState = document.getElementById('enquiryEmptyState');
  const clearEnquiryListBtn = document.getElementById('clearEnquiryListBtn');
  const sendEnquiryWhatsAppBtn = document.getElementById('sendEnquiryWhatsAppBtn');
  const enquiryLocationInput = document.getElementById('enquiryLocationInput');
  const enquiryTimelineSelect = document.getElementById('enquiryTimelineSelect');

  const updateEnquiryBadges = () => {
    const count = enquiryList.length;
    enquiryBadgeCountEls.forEach(badge => {
      badge.textContent = count;
    });
    const mobileBadge = document.getElementById('mobileBottomEnquiryCount');
    if (mobileBadge) mobileBadge.textContent = count;
  };

  const renderEnquiryDrawer = () => {
    if (!enquiryItemsContainer) return;
    updateEnquiryBadges();

    if (enquiryList.length === 0) {
      if (enquiryEmptyState) enquiryEmptyState.style.display = 'block';
      enquiryItemsContainer.innerHTML = '';
      if (sendEnquiryWhatsAppBtn) sendEnquiryWhatsAppBtn.disabled = true;
      if (clearEnquiryListBtn) clearEnquiryListBtn.style.display = 'none';
      return;
    }

    if (enquiryEmptyState) enquiryEmptyState.style.display = 'none';
    if (sendEnquiryWhatsAppBtn) sendEnquiryWhatsAppBtn.disabled = false;
    if (clearEnquiryListBtn) clearEnquiryListBtn.style.display = 'inline-block';

    enquiryItemsContainer.innerHTML = '';
    enquiryList.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'enquiry-item-card';
      card.innerHTML = `
        <div class="enquiry-item-header">
          <span class="enquiry-item-title">${index + 1}. ${item.category}</span>
          <button type="button" class="enquiry-item-remove" data-id="${item.id}" aria-label="Remove ${item.category}">Remove</button>
        </div>
        <div class="enquiry-item-controls">
          <div class="enquiry-field-group">
            <label class="enquiry-field-label">Quantity</label>
            <input type="text" class="enquiry-input item-quantity-input" data-id="${item.id}" value="${item.quantity || '10 sheets/pcs'}" placeholder="e.g. 20 sheets">
          </div>
          <div class="enquiry-field-group">
            <label class="enquiry-field-label">Specification Note (Size/Thickness/Brand)</label>
            <input type="text" class="enquiry-input item-spec-input" data-id="${item.id}" value="${item.specification || ''}" placeholder="e.g. 18mm Commercial Grade, 8x4">
          </div>
        </div>
      `;
      enquiryItemsContainer.appendChild(card);
    });

    // Attach listener for removes
    enquiryItemsContainer.querySelectorAll('.enquiry-item-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        enquiryList = enquiryList.filter(item => item.id !== id);
        saveEnquiryList();
        renderEnquiryDrawer();
        showToast('Item removed from enquiry list');
      });
    });

    // Attach listeners for quantity / spec changes
    enquiryItemsContainer.querySelectorAll('.item-quantity-input').forEach(input => {
      input.addEventListener('input', () => {
        const id = input.getAttribute('data-id');
        const found = enquiryList.find(item => item.id === id);
        if (found) {
          found.quantity = input.value;
          saveEnquiryList();
        }
      });
    });

    enquiryItemsContainer.querySelectorAll('.item-spec-input').forEach(input => {
      input.addEventListener('input', () => {
        const id = input.getAttribute('data-id');
        const found = enquiryList.find(item => item.id === id);
        if (found) {
          found.specification = input.value;
          saveEnquiryList();
        }
      });
    });
  };

  const openEnquiryDrawer = () => {
    if (!enquiryOverlay) return;
    renderEnquiryDrawer();
    enquiryOverlay.classList.add('is-open');
    enquiryOverlay.setAttribute('aria-hidden', 'false');
    lockBodyScroll();
    if (enquiryCloseBtn) enquiryCloseBtn.focus();
  };

  const closeEnquiryDrawer = () => {
    if (!enquiryOverlay) return;
    enquiryOverlay.classList.remove('is-open');
    enquiryOverlay.setAttribute('aria-hidden', 'true');
    unlockBodyScroll();
  };

  enquiryTriggers.forEach(btn => {
    btn.addEventListener('click', openEnquiryDrawer);
  });
  if (enquiryCloseBtn) {
    enquiryCloseBtn.addEventListener('click', closeEnquiryDrawer);
  }
  if (enquiryOverlay) {
    enquiryOverlay.addEventListener('click', (e) => {
      if (e.target === enquiryOverlay) closeEnquiryDrawer();
    });
  }

  // Add to Enquiry button click handler
  document.querySelectorAll('.btn-add-enquiry').forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.getAttribute('data-category-name') || 'Material Item';
      const defaultSpec = btn.getAttribute('data-default-spec') || '';

      // Check duplicate
      const exists = enquiryList.some(item => item.category.toLowerCase() === category.toLowerCase());
      if (exists) {
        showToast(`"${category}" is already in your enquiry list!`);
        openEnquiryDrawer();
        return;
      }

      const newItem = {
        id: 'enq_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        category: category,
        quantity: '10 sheets/pcs',
        specification: defaultSpec
      };

      enquiryList.push(newItem);
      saveEnquiryList();
      renderEnquiryDrawer();
      showToast(`${category} added to enquiry list`);
    });
  });

  if (clearEnquiryListBtn) {
    clearEnquiryListBtn.addEventListener('click', () => {
      enquiryList = [];
      saveEnquiryList();
      renderEnquiryDrawer();
      showToast('Enquiry list cleared');
    });
  }

  // Generate WhatsApp Message from Enquiry List
  if (sendEnquiryWhatsAppBtn) {
    sendEnquiryWhatsAppBtn.addEventListener('click', () => {
      if (enquiryList.length === 0) return;

      const location = (enquiryLocationInput && enquiryLocationInput.value.trim()) || 'Durgapur Project';
      const timeline = (enquiryTimelineSelect && enquiryTimelineSelect.value) || 'Within one week';

      let message = `Hello M/s New Furniture,\n\nI would like to enquire about the following materials:\n`;

      enquiryList.forEach((item, index) => {
        message += `\n${index + 1}. ${item.category}`;
        message += `\nQuantity: ${item.quantity || 'Not specified'}`;
        message += `\nSpecification: ${item.specification || 'Standard'}\n`;
      });

      message += `\nProject location: ${location}`;
      message += `\nExpected purchase time: ${timeline}`;
      message += `\n\nPlease share current availability and pricing.`;

      const encoded = encodeURIComponent(message);
      const url = `https://wa.me/919933982665?text=${encoded}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
  }

  // Initial render of badges
  updateEnquiryBadges();

  // --- 11. FAQ ACCORDION ---
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach(item => {
    const questionBtn = item.querySelector('.faq-question');
    const answerDiv = item.querySelector('.faq-answer');
    if (!questionBtn || !answerDiv) return;

    questionBtn.addEventListener('click', () => {
      const isOpen = item.classList.contains('is-open');

      // Close all items (Accordion behavior)
      faqItems.forEach(otherItem => {
        otherItem.classList.remove('is-open');
        const otherBtn = otherItem.querySelector('.faq-question');
        const otherAnswer = otherItem.querySelector('.faq-answer');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAnswer) otherAnswer.style.maxHeight = '0px';
      });

      if (!isOpen) {
        item.classList.add('is-open');
        questionBtn.setAttribute('aria-expanded', 'true');
        answerDiv.style.maxHeight = answerDiv.scrollHeight + 'px';
      }
    });

    // Keyboard support
    questionBtn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        questionBtn.click();
      }
    });
  });

  // --- 12. WHATSAPP QUOTATION FORM VALIDATION & SUBMISSION ---
  const quoteForm = document.getElementById('whatsappQuoteForm');
  if (quoteForm) {
    let isSubmitting = false;

    const validatePhoneIndian = (phone) => {
      // Basic validation for 10-digit Indian phone or with +91 / 0 prefix
      const cleaned = phone.replace(/[\s\-\(\)\.]/g, '');
      return /^(\+91|91|0)?[6-9]\d{9}$/.test(cleaned);
    };

    quoteForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      // Reset previous error states
      quoteForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('has-error'));
      quoteForm.querySelectorAll('.form-control').forEach(c => c.classList.remove('is-invalid'));

      let isValid = true;

      // Validate Name
      const nameInput = document.getElementById('quoteName');
      if (!nameInput || !nameInput.value.trim()) {
        isValid = false;
        nameInput?.closest('.form-group')?.classList.add('has-error');
        nameInput?.classList.add('is-invalid');
      }

      // Validate Phone
      const phoneInput = document.getElementById('quotePhone');
      if (!phoneInput || !validatePhoneIndian(phoneInput.value.trim())) {
        isValid = false;
        phoneInput?.closest('.form-group')?.classList.add('has-error');
        phoneInput?.classList.add('is-invalid');
      }

      // Validate Customer Type
      const typeInput = document.getElementById('quoteCustomerType');
      if (!typeInput || !typeInput.value) {
        isValid = false;
        typeInput?.closest('.form-group')?.classList.add('has-error');
        typeInput?.classList.add('is-invalid');
      }

      // Validate Category
      const catInput = document.getElementById('quoteCategory');
      if (!catInput || !catInput.value) {
        isValid = false;
        catInput?.closest('.form-group')?.classList.add('has-error');
        catInput?.classList.add('is-invalid');
      }

      if (!isValid) {
        showToast('Please check the required fields highlighted in red.');
        return;
      }

      isSubmitting = true;

      // Collect values
      const name = nameInput.value.trim();
      const phone = phoneInput.value.trim();
      const custType = typeInput.value;
      const location = document.getElementById('quoteLocation')?.value.trim() || 'Durgapur area';
      const category = catInput.value;
      const description = document.getElementById('quoteDescription')?.value.trim() || 'Not specified';
      const brand = document.getElementById('quoteBrand')?.value.trim() || 'Any suitable brand';
      const size = document.getElementById('quoteSize')?.value.trim() || 'Standard';
      const thickness = document.getElementById('quoteThickness')?.value.trim() || 'Standard';
      const quantity = document.getElementById('quoteQuantity')?.value.trim() || 'Not specified';
      const finish = document.getElementById('quoteFinish')?.value.trim() || 'Standard';
      const pickupOrDelivery = document.getElementById('quotePickupDelivery')?.value || 'Not decided';
      const timeline = document.getElementById('quoteTimeline')?.value || 'Planning / Inquiry';
      const additional = document.getElementById('quoteAdditional')?.value.trim() || 'None';
      const hasPhoto = document.getElementById('quoteHasPhoto')?.checked;

      let message = `Hello M/s New Furniture,\n\nI would like to request current stock and pricing information.\n`;
      message += `\nName: ${name}`;
      message += `\nPhone: ${phone}`;
      message += `\nCustomer Type: ${custType}`;
      message += `\nProject or Delivery Location: ${location}`;
      message += `\nProduct Category: ${category}`;
      message += `\nProduct Description: ${description}`;
      message += `\nPreferred Brand: ${brand}`;
      message += `\nRequired Size: ${size}`;
      message += `\nRequired Thickness: ${thickness}`;
      message += `\nQuantity: ${quantity}`;
      message += `\nColour or Finish: ${finish}`;
      message += `\nPickup or Delivery: ${pickupOrDelivery}`;
      message += `\nExpected Purchase Time: ${timeline}`;
      message += `\nAdditional Requirement: ${additional}\n`;

      if (hasPhoto) {
        message += `\nI can also share a reference photograph on WhatsApp.\n`;
      }

      message += `\nPlease share current availability and pricing.`;

      const encoded = encodeURIComponent(message);
      const url = `https://wa.me/919933982665?text=${encoded}`;
      window.open(url, '_blank', 'noopener,noreferrer');

      showToast('Opening WhatsApp with your quotation request...');
      setTimeout(() => {
        isSubmitting = false;
      }, 1500);
    });

    const clearFormBtn = document.getElementById('clearQuoteFormBtn');
    if (clearFormBtn) {
      clearFormBtn.addEventListener('click', () => {
        quoteForm.reset();
        quoteForm.querySelectorAll('.form-group').forEach(g => g.classList.remove('has-error'));
        quoteForm.querySelectorAll('.form-control').forEach(c => c.classList.remove('is-invalid'));
        showToast('Form cleared');
      });
    }
  }

  // --- 13. COPY ADDRESS FUNCTIONALITY ---
  const copyAddressBtn = document.getElementById('copyAddressBtn');
  if (copyAddressBtn) {
    const fullAddress = 'M/s New Furniture, Jadabendra Panja Avenue, Muchipara, Industrial Area, Durgapur, West Bengal 713212';
    copyAddressBtn.addEventListener('click', async () => {
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(fullAddress);
        } else {
          // Fallback textarea
          const textArea = document.createElement('textarea');
          textArea.value = fullAddress;
          textArea.style.position = 'fixed';
          textArea.style.left = '-999999px';
          document.body.appendChild(textArea);
          textArea.focus();
          textArea.select();
          document.execCommand('copy');
          textArea.remove();
        }

        const labelSpan = copyAddressBtn.querySelector('span');
        const originalText = labelSpan ? labelSpan.textContent : 'Copy Address';
        if (labelSpan) labelSpan.textContent = 'Address Copied';
        copyAddressBtn.style.backgroundColor = 'var(--color-wood-dark)';
        copyAddressBtn.style.color = 'var(--color-white)';

        showToast('Address copied to clipboard');

        setTimeout(() => {
          if (labelSpan) labelSpan.textContent = originalText;
          copyAddressBtn.style.backgroundColor = '';
          copyAddressBtn.style.color = '';
        }, 2000);
      } catch (err) {
        showToast('Unable to copy address automatically. Please copy manually.');
      }
    });
  }

  // --- 14. GLOBAL ESCAPE KEY HANDLER ---
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // Close Mobile Menu
      if (mobileMenuOverlay && mobileMenuOverlay.classList.contains('is-active')) {
        closeMobileMenu();
      }
      // Close Enquiry Drawer
      if (enquiryOverlay && enquiryOverlay.classList.contains('is-open')) {
        closeEnquiryDrawer();
      }
    }
  });

  // --- 15. IMAGE FALLBACK SYSTEM ---
  // Ensures that if any custom image in assets/images/ is not found or fails,
  // it gracefully renders a rich SVG wood-grain/material representative placeholder.
  const handleImageFallbacks = () => {
    const images = document.querySelectorAll('img[data-fallback-title]');
    images.forEach(img => {
      img.addEventListener('error', () => {
        if (img.dataset.hasFallbackApplied) return;
        img.dataset.hasFallbackApplied = 'true';

        const title = img.getAttribute('data-fallback-title') || 'M/s New Furniture Material';
        const color = img.getAttribute('data-fallback-color') || '#654329';
        const svgString = `
          <svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
            <defs>
              <linearGradient id="g_${title.replace(/\s+/g,'_')}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="${color}" />
                <stop offset="100%" stop-color="#1D1F1E" />
              </linearGradient>
            </defs>
            <rect width="100%" height="100%" fill="url(#g_${title.replace(/\s+/g,'_')})" />
            <!-- Decorative diagonal grid lines representing layered plywood & materials -->
            <path d="M-100 0 L600 700 M-50 0 L600 650 M0 0 L600 600 M100 0 L600 500" stroke="rgba(255,255,255,0.06)" stroke-width="20" />
            <rect x="30" y="30" width="540" height="340" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="2" rx="12" />
            <text x="50%" y="46%" font-family="Georgia, serif" font-size="28" font-weight="bold" fill="#F6F1E8" text-anchor="middle">${title}</text>
            <text x="50%" y="58%" font-family="Inter, sans-serif" font-size="14" font-weight="600" fill="#E8DDCD" text-anchor="middle">M/S NEW FURNITURE DURGAPUR</text>
          </svg>
        `.trim();

        img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgString);
      });
    });
  };

  handleImageFallbacks();
});
