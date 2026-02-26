/* ===================================================================
   PawFinder — Interactive Features
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {

  // ── Navbar scroll effect ──
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });

  // ── Active nav link on scroll ──
  const sections = document.querySelectorAll('section[id]');
  const navLinksAll = document.querySelectorAll('.nav-links a');
  const updateActiveNav = () => {
    const scrollY = window.scrollY + 100;
    sections.forEach(section => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');
      if (scrollY >= top && scrollY < top + height) {
        navLinksAll.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === '#' + id) {
            link.classList.add('active');
          }
        });
      }
    });
  };
  window.addEventListener('scroll', updateActiveNav, { passive: true });

  // ── Mobile hamburger menu ──
  const hamburger = document.getElementById('navHamburger');
  const navLinks = document.getElementById('navLinks');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('active');
    navLinks.classList.toggle('open');
    document.body.style.overflow = navLinks.classList.contains('open') ? 'hidden' : '';
  });

  // Close mobile menu on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('active');
      navLinks.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // ── Scroll reveal animations ──
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

  // ── Animated Counters ──
  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const duration = 2000;
        const startTime = performance.now();

        const animateCount = (now) => {
          const elapsed = now - startTime;
          const progress = Math.min(elapsed / duration, 1);
          // Ease out cubic
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.floor(eased * target);
          el.textContent = current.toLocaleString() + suffix;

          if (progress < 1) {
            requestAnimationFrame(animateCount);
          } else {
            el.textContent = target.toLocaleString() + suffix;
          }
        };

        requestAnimationFrame(animateCount);
        counterObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  document.querySelectorAll('[data-count]').forEach(el => counterObserver.observe(el));

  // ── Pet filter pills ──
  const filterBar = document.getElementById('filterBar');
  const petsGrid = document.getElementById('petsGrid');
  if (filterBar && petsGrid) {
    filterBar.addEventListener('click', (e) => {
      const pill = e.target.closest('.filter-pill');
      if (!pill) return;

      // Update active state
      filterBar.querySelectorAll('.filter-pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');

      const filter = pill.dataset.filter;
      const cards = petsGrid.querySelectorAll('.pet-card');

      cards.forEach(card => {
        const type = card.dataset.type;
        if (filter === 'all' || type === filter) {
          card.style.display = '';
          card.style.animation = 'scale-in 0.4s var(--ease-out) forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  }

  // ── Multi-step report form ──
  const reportForm = document.getElementById('reportForm');
  const formPages = reportForm ? reportForm.querySelectorAll('.form-page') : [];
  const formSteps = document.querySelectorAll('.form-step');
  const formConnectors = document.querySelectorAll('.form-step-connector');
  const prevBtn = document.getElementById('formPrev');
  const nextBtn = document.getElementById('formNext');
  let currentPage = 1;
  const totalPages = formPages.length;

  const updateFormUI = () => {
    formPages.forEach(page => {
      page.classList.remove('active');
      if (parseInt(page.dataset.page) === currentPage) {
        page.classList.add('active');
      }
    });

    // Update step indicators
    formSteps.forEach(step => {
      const stepNum = parseInt(step.dataset.step);
      step.classList.remove('active', 'completed');
      if (stepNum === currentPage) step.classList.add('active');
      if (stepNum < currentPage) step.classList.add('completed');
    });

    // Update connectors
    formConnectors.forEach((conn, i) => {
      conn.classList.toggle('active', i + 1 < currentPage);
    });

    // Update buttons
    prevBtn.style.visibility = currentPage === 1 ? 'hidden' : 'visible';
    if (currentPage === totalPages) {
      nextBtn.textContent = '🚀 Submit Report';
      nextBtn.className = 'btn btn-accent';
    } else {
      nextBtn.textContent = 'Next Step →';
      nextBtn.className = 'btn btn-primary';
    }
  };

  const validatePage = (pageNum) => {
    const page = reportForm.querySelector(`[data-page="${pageNum}"]`);
    const requiredFields = page.querySelectorAll('[required]');
    let valid = true;

    requiredFields.forEach(field => {
      const error = field.parentElement.querySelector('.form-error');
      if (!field.value.trim()) {
        field.classList.add('error');
        if (error) error.style.display = 'block';
        valid = false;
      } else {
        field.classList.remove('error');
        if (error) error.style.display = 'none';
      }
    });

    return valid;
  };

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (!validatePage(currentPage)) return;

      if (currentPage < totalPages) {
        currentPage++;
        updateFormUI();
      } else {
        // Submit
        showFormSuccess();
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        updateFormUI();
      }
    });
  }

  const showFormSuccess = () => {
    const formCard = document.querySelector('.report-form-card');
    formCard.innerHTML = `
      <div style="text-align:center; padding: 60px 20px;">
        <div style="font-size: 4rem; margin-bottom: 24px; animation: scale-in 0.5s var(--ease-bounce);">🎉</div>
        <h3 style="font-size: 1.5rem; font-weight: 700; margin-bottom: 12px;">Report Submitted Successfully!</h3>
        <p style="color: var(--text-secondary); margin-bottom: 8px;">Your pet alert is now <strong style="color: var(--success);">LIVE</strong> and has been sent to <strong>2,450+</strong> pet lovers in your area.</p>
        <p style="color: var(--text-muted); font-size: 0.9rem;">We'll notify you instantly when someone spots your pet. Stay hopeful! ❤️</p>
        <a href="#missing-pets" class="btn btn-primary" style="margin-top: 32px;">View Live Alerts</a>
      </div>
    `;
  };

  // Clear error on input
  if (reportForm) {
    reportForm.addEventListener('input', (e) => {
      const field = e.target;
      if (field.classList.contains('error')) {
        field.classList.remove('error');
        const error = field.parentElement.querySelector('.form-error');
        if (error) error.style.display = 'none';
      }
    });
  }

  // ── File upload drag & drop ──
  const fileUpload = document.getElementById('fileUpload');
  const fileInput = document.getElementById('petPhoto');
  if (fileUpload && fileInput) {
    fileUpload.addEventListener('click', () => fileInput.click());

    fileUpload.addEventListener('dragover', (e) => {
      e.preventDefault();
      fileUpload.style.borderColor = 'var(--primary-light)';
      fileUpload.style.background = 'rgba(108,60,225,0.05)';
    });

    fileUpload.addEventListener('dragleave', () => {
      fileUpload.style.borderColor = '';
      fileUpload.style.background = '';
    });

    fileUpload.addEventListener('drop', (e) => {
      e.preventDefault();
      fileUpload.style.borderColor = '';
      fileUpload.style.background = '';
      const files = e.dataTransfer.files;
      if (files.length) {
        handleFileSelect(files[0]);
      }
    });

    fileInput.addEventListener('change', (e) => {
      if (e.target.files.length) {
        handleFileSelect(e.target.files[0]);
      }
    });

    const handleFileSelect = (file) => {
      if (!file.type.startsWith('image/')) return;
      fileUpload.innerHTML = `
        <div class="file-upload-icon">✅</div>
        <p class="file-upload-text"><strong>${file.name}</strong></p>
        <p style="color: var(--text-muted); font-size: 0.8rem; margin-top: 4px;">${(file.size / 1024).toFixed(1)} KB • Click to change</p>
      `;
    };
  }

  // ── Testimonials Carousel ──
  const carouselTrack = document.getElementById('carouselTrack');
  const carouselPrev = document.getElementById('carouselPrev');
  const carouselNext = document.getElementById('carouselNext');
  const carouselDots = document.getElementById('carouselDots');
  let currentSlide = 0;
  let totalSlides = 0;
  let autoSlideTimer = null;

  if (carouselTrack) {
    const slides = carouselTrack.querySelectorAll('.testimonial-card');
    totalSlides = slides.length;

    const goToSlide = (index) => {
      currentSlide = ((index % totalSlides) + totalSlides) % totalSlides;
      carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;

      // Update dots
      carouselDots.querySelectorAll('.carousel-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === currentSlide);
      });
    };

    const autoSlide = () => {
      autoSlideTimer = setInterval(() => {
        goToSlide(currentSlide + 1);
      }, 5000);
    };

    const resetAutoSlide = () => {
      clearInterval(autoSlideTimer);
      autoSlide();
    };

    carouselPrev.addEventListener('click', () => {
      goToSlide(currentSlide - 1);
      resetAutoSlide();
    });

    carouselNext.addEventListener('click', () => {
      goToSlide(currentSlide + 1);
      resetAutoSlide();
    });

    carouselDots.addEventListener('click', (e) => {
      const dot = e.target.closest('.carousel-dot');
      if (!dot) return;
      goToSlide(parseInt(dot.dataset.index));
      resetAutoSlide();
    });

    // Touch/swipe support
    let touchStartX = 0;
    let touchEndX = 0;
    carouselTrack.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    carouselTrack.addEventListener('touchend', (e) => {
      touchEndX = e.changedTouches[0].screenX;
      const diff = touchStartX - touchEndX;
      if (Math.abs(diff) > 50) {
        if (diff > 0) goToSlide(currentSlide + 1);
        else goToSlide(currentSlide - 1);
        resetAutoSlide();
      }
    }, { passive: true });

    autoSlide();
  }

  // ── Heart counter on success stories ──
  document.querySelectorAll('.story-hearts').forEach(heartBtn => {
    heartBtn.addEventListener('click', () => {
      let count = parseInt(heartBtn.dataset.hearts);
      if (heartBtn.classList.contains('liked')) {
        count--;
        heartBtn.classList.remove('liked');
      } else {
        count++;
        heartBtn.classList.add('liked');
        heartBtn.style.transform = 'scale(1.3)';
        setTimeout(() => { heartBtn.style.transform = ''; }, 200);
      }
      heartBtn.dataset.hearts = count;
      heartBtn.textContent = `❤️ ${count}`;
    });
  });

  // ── Newsletter / Alert form ──
  const alertForm = document.getElementById('alertForm');
  if (alertForm) {
    alertForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const card = document.querySelector('.alert-card');
      const originalContent = card.innerHTML;
      card.innerHTML = `
        <div style="padding: 40px; text-align: center; animation: scale-in 0.5s var(--ease-bounce);">
          <div style="font-size: 3rem; margin-bottom: 16px;">🎉</div>
          <h3 style="font-size: 1.3rem; font-weight: 700; margin-bottom: 8px;">You're All Set!</h3>
          <p style="color: var(--text-secondary);">You'll receive instant alerts when a pet goes missing near you.</p>
        </div>
      `;

      // Reset after 4 seconds
      setTimeout(() => { card.innerHTML = originalContent; }, 4000);
    });
  }

  // ── Smooth scroll for all anchor links ──
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // ── Share button (Web Share API fallback) ──
  document.querySelectorAll('.pet-share-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const card = btn.closest('.pet-card');
      const petName = card.querySelector('.pet-name')?.textContent || 'a missing pet';
      const shareData = {
        title: `Help Find ${petName}!`,
        text: `${petName} is missing! Please help spread the word and bring them home.`,
        url: window.location.href
      };

      try {
        if (navigator.share) {
          await navigator.share(shareData);
        } else {
          // Fallback: copy to clipboard
          await navigator.clipboard.writeText(`${shareData.title}\n${shareData.text}\n${shareData.url}`);
          btn.textContent = '✓';
          btn.style.background = 'var(--success)';
          btn.style.borderColor = 'var(--success)';
          btn.style.color = 'white';
          setTimeout(() => {
            btn.textContent = '↗';
            btn.style.background = '';
            btn.style.borderColor = '';
            btn.style.color = '';
          }, 2000);
        }
      } catch (err) {
        // User cancelled share
      }
    });
  });

  // ── Parallax paw prints on hero (subtle) ──
  const paws = document.querySelectorAll('.hero-paw');
  if (paws.length) {
    window.addEventListener('scroll', () => {
      const scrollY = window.scrollY;
      paws.forEach((paw, i) => {
        const speed = 0.1 + (i * 0.05);
        paw.style.transform = `translateY(${scrollY * speed}px)`;
      });
    }, { passive: true });
  }

});
