
// 0. Smooth Page Preloader Dismissal (waits for images/fonts, max 1500ms safety fallback)
(function () {
  const hidePreloader = () => {
    const el = document.getElementById('pagePreloader');
    if (!el || el.classList.contains('is-done')) return;
    el.classList.add('is-done');
    setTimeout(() => { el.remove(); }, 520);
  };
  if (document.readyState === 'complete') {
    setTimeout(hidePreloader, 180);
  } else {
    window.addEventListener('load', () => setTimeout(hidePreloader, 220), { once: true });
    setTimeout(hidePreloader, 1500);
  }
})();

document.addEventListener('DOMContentLoaded', () => {
  // 1. Modern Animated Mobile Hamburger & Glass Sheet + Accordions
  const toggleBtn = document.getElementById('mobileMenuToggle');
  const drawer = document.getElementById('mobileDrawer');

  const setDrawer = (open) => {
    if (!drawer || !toggleBtn) return;
    drawer.classList.toggle('open', open);
    toggleBtn.classList.toggle('is-open', open);
    toggleBtn.setAttribute('aria-expanded', String(open));
    drawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      const willOpen = !drawer.classList.contains('open');
      setDrawer(willOpen);
    });
  }

  document.querySelectorAll('.mob-acc-trigger').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const parent = trigger.closest('.mob-accordion');
      const isOpen = parent.classList.toggle('open');
      trigger.setAttribute('aria-expanded', String(isOpen));
    });
  });

  // 1b. Mobile-only Interactive Hub Tabs ("Her klinik durum için...")
  const hubTabs = document.querySelectorAll('.hub-mob-tab');
  const hubPanels = document.querySelectorAll('[data-hub-panel]');
  if (hubTabs.length && hubPanels.length) {
    hubTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = tab.dataset.hubIdx;
        hubTabs.forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        hubPanels.forEach((p) => {
          p.classList.toggle('hub-mob-active', p.dataset.hubPanel === idx);
        });
      });
    });
  }

  // 2. Interactive Fanned Card Carousel — Smooth Autoplay (Desktop + Mobile) + Touch Swipe
  const fanStage = document.getElementById('fanStage');
  const fanCards = Array.from(document.querySelectorAll('.fan-card'));
  const prevBtn = document.getElementById('fanPrev');
  const nextBtn = document.getElementById('fanNext');
  let activeIdx = 2;
  let autoTimer = null;
  let isPaused = false;

  const updateFan = () => {
    const total = fanCards.length;
    fanCards.forEach((card, i) => {
      let diff = i - activeIdx;
      if (diff > Math.floor(total / 2)) diff -= total;
      if (diff < -Math.floor(total / 2)) diff += total;
      card.setAttribute('data-pos', String(diff));
    });
  };

  const stepNext = () => {
    activeIdx = (activeIdx + 1) % fanCards.length;
    updateFan();
  };

  const stepPrev = () => {
    activeIdx = (activeIdx - 1 + fanCards.length) % fanCards.length;
    updateFan();
  };

  const startAuto = () => {
    stopAuto();
    autoTimer = window.setInterval(() => {
      if (!isPaused && !document.hidden) {
        stepNext();
      }
    }, 3000);
  };

  const stopAuto = () => {
    if (autoTimer) {
      window.clearInterval(autoTimer);
      autoTimer = null;
    }
  };

  if (fanCards.length > 0) {
    updateFan();
    startAuto();

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        stepPrev();
        startAuto();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        stepNext();
        startAuto();
      });
    }

    if (fanStage) {
      // Pause gently on desktop hover so user can click a card easily
      fanStage.addEventListener('mouseenter', () => { isPaused = true; });
      fanStage.addEventListener('mouseleave', () => { isPaused = false; });

      // Touch swipe support for mobile
      let touchStartX = 0;
      fanStage.addEventListener('touchstart', (e) => {
        isPaused = true;
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });

      fanStage.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(dx) > 36) {
          if (dx < 0) stepNext();
          else stepPrev();
        }
        isPaused = false;
        startAuto();
      }, { passive: true });
    }
  }

  // 3. Filterable NextWave Bento Grid
  const filterBtns = document.querySelectorAll('.nw-filter-btn');
  const nwCards = document.querySelectorAll('.nw-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      nwCards.forEach((card) => {
        const cat = card.dataset.category;
        if (filter === 'all' || cat === filter) {
          card.classList.remove('hidden-card');
        } else {
          card.classList.add('hidden-card');
        }
      });
    });
  });

  // 4. YouTube Video Lightbox
  const modal = document.getElementById('videoModal');
  const iframe = document.getElementById('videoModalIframe');
  const closeModalBtn = document.getElementById('videoModalClose');

  const openVideo = (id) => {
    if (!modal || !iframe) return;
    iframe.src = `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';
  };

  const closeVideo = () => {
    if (!modal || !iframe) return;
    iframe.src = '';
    modal.classList.remove('open');
    document.body.style.overflow = '';
  };

  document.querySelectorAll('[data-video-id]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openVideo(el.dataset.videoId);
    });
  });

  if (closeModalBtn) closeModalBtn.addEventListener('click', closeVideo);
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeVideo();
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVideo();
      setDrawer(false);
    }
  });

  // 5. Scroll Reveal
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    reveals.forEach((el) => obs.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('visible'));
  }


  // 6. Apple Continuous Corner (Squircle) Fallback for browsers without native CSS corner-shape
  if (typeof CSS === 'undefined' || !CSS.supports('corner-shape', 'squircle')) {
    const buildAppleSquirclePath = (w, h, r) => {
      const radius = Math.min(r, w / 2, h / 2);
      // Apple iOS continuous corner cubic Bézier smoothing factor (~1.286x)
      const s = Math.min(radius * 1.286, w / 2, h / 2);
      const c = radius * 0.448;
      return [
        `M ${s},0`,
        `L ${w - s},0`,
        `C ${w - c},0 ${w},${c} ${w},${s}`,
        `L ${w},${h - s}`,
        `C ${w},${h - c} ${w - c},${h} ${w - s},${h}`,
        `L ${s},${h}`,
        `C ${c},${h} 0,${h - c} 0,${h - s}`,
        `L 0,${s}`,
        `C 0,${c} ${c},0 ${s},0`,
        'Z'
      ].join(' ');
    };

    const targets = document.querySelectorAll(
      '.pastel-card, .fan-card, .hub-node, .nw-card, .nw-thumb, .about-photo-box, .principle-card, .quick-media-card, .blog-card, .blog-thumb, .cta-visual-bento, .footer-bento, .helix-float-card, .helix-float-icon, .thumb-stack img'
    );

    const applySquircle = (el) => {
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const r = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 24;
      el.style.clipPath = `path('${buildAppleSquirclePath(rect.width, rect.height, r)}')`;
    };

    if ('ResizeObserver' in window) {
      const ro = new ResizeObserver((entries) => {
        entries.forEach((entry) => applySquircle(entry.target));
      });
      targets.forEach((el) => {
        ro.observe(el);
        applySquircle(el);
      });
    } else {
      targets.forEach(applySquircle);
    }
  }



  // 7. Top Scroll Progress Bar
  const progressBar = document.getElementById('scrollProgress');
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // 8. Staggered Cascade Reveal for Cards across the page
  const staggerGroups = [
    '.pastel-4-grid .pastel-card',
    '.hub-stage .hub-node',
    '.nw-grid .nw-card',
    '.principle-cards .principle-card',
    '.blog-3-grid .blog-card'
  ];

  if ('IntersectionObserver' in window) {
    staggerGroups.forEach((selector) => {
      const items = document.querySelectorAll(selector);
      items.forEach((el, idx) => {
        el.classList.add('stagger-card');
        el.style.transitionDelay = `${idx * 85}ms`;
      });

      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              // Clear delay after entrance so hover remains snappy
              setTimeout(() => { entry.target.style.transitionDelay = '0ms'; }, 750);
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      items.forEach((el) => io.observe(el));
    });
  }

  // 9. Subtle Desktop Mouse Parallax on Hero Composition
  const heroRight = document.querySelector('.helix-right');
  const heroBlob = document.querySelector('.helix-blob');
  const heroPebble = document.querySelector('.helix-pebble-card');
  if (heroRight && window.matchMedia('(pointer: fine)').matches) {
    heroRight.addEventListener('mousemove', (e) => {
      const r = heroRight.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (heroBlob) heroBlob.style.transform = `translate(${nx * -10}px, ${ny * -8}px)`;
      if (heroPebble) heroPebble.style.transform = `translate(${nx * 12}px, ${ny * 10}px)`;
    });
    heroRight.addEventListener('mouseleave', () => {
      if (heroBlob) heroBlob.style.transform = '';
      if (heroPebble) heroPebble.style.transform = '';
    });
  }



  // 10. Photo & Certificate Lightbox (fotograflar.html & belgeler.html)
  const lbItems = Array.from(document.querySelectorAll('[data-lightbox]'));
  const lb = document.getElementById('imgLightbox');
  const lbImg = document.getElementById('imgLightboxSrc');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  let lbIdx = 0;

  if (lb && lbImg && lbItems.length) {
    const showLb = (i) => {
      lbIdx = (i + lbItems.length) % lbItems.length;
      lbImg.src = lbItems[lbIdx].dataset.lightbox;
      lbImg.alt = lbItems[lbIdx].dataset.alt || '';
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    };
    const closeLb = () => {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    };
    lbItems.forEach((item, idx) => item.addEventListener('click', () => showLb(idx)));
    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', () => showLb(lbIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => showLb(lbIdx + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowRight') showLb(lbIdx + 1);
      if (e.key === 'ArrowLeft') showLb(lbIdx - 1);
    });
  }

  // 11. Blog Page Category Filter
  const blogFilterBtns = document.querySelectorAll('[data-blog-filter]');
  const blogFilterCards = document.querySelectorAll('[data-blog-cat]');
  if (blogFilterBtns.length && blogFilterCards.length) {
    blogFilterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.blogFilter;
        blogFilterBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        blogFilterCards.forEach((c) => {
          c.style.display = (val === 'all' || c.dataset.blogCat === val) ? '' : 'none';
        });
      });
    });
  }

  // 12. Contact Form Instant Feedback
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');
  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formFeedback.style.display = 'block';
      contactForm.reset();
    });
  }

});
