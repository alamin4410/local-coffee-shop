document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  if (navToggle && navLinks) {
    const closeMenu = () => {
      navLinks.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    };

    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("open")) {
        closeMenu();
        navToggle.focus();
      }
    });
  }

  const showFeedback = (el, text, isError = false) => {
    if (!el) return;
    el.textContent = text;
    el.classList.toggle("is-error", isError);
    el.hidden = false;
  };

  // Contact Form with double-submit prevention & backend API
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    const feedback = document.getElementById("contact-feedback");
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    let isSubmitting = false;

    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;
      isSubmitting = true;
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: contactForm.name.value,
            email: contactForm.email.value,
            subject: contactForm.subject.value,
            message: contactForm.message.value
          })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Could not send message.");
        }
        showFeedback(feedback, data.message);
        contactForm.reset();
        submitBtn.hidden = true;
        setTimeout(() => {
          feedback.hidden = true;
          submitBtn.hidden = false;
        }, 6000);
      } catch (err) {
        showFeedback(feedback, err.message || "Something went wrong. Please try again.", true);
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  const initReviewsCarousel = () => {
    const reviewsList = document.getElementById("reviews-list");
    if (!reviewsList || reviewsList.dataset.bound) return;
    reviewsList.dataset.bound = "1";
    const defaultReviews = [
      {
        name: "তানভীর আহমেদ",
        source: "Google",
        avatar: "https://images.unsplash.com/photo-1653055645127-54ec96add7b5?w=200&auto=format&fit=crop&q=80",
        rating: 5,
        comment: "ফরিদপুরে এমন চমৎকার এসপ্রেসো আর ক্রোয়াসাঁ আগে পাইনি! পরিবেশটা খুবই শান্ত ও আরামদায়ক।"
      },
      {
        name: "নুসরাত জাহান",
        source: "Facebook",
        rating: 5,
        comment: "বন্ধুদের নিয়ে আড্ডা দেওয়ার জন্য দারুণ জায়গা। ওদের আইসড ল্যাটে আর চকলেট চিপ কুকি অসাধারণ।"
      },
      {
        name: "রফিকুল ইসলাম",
        source: "Google",
        avatar: "https://images.unsplash.com/photo-1641260783083-a0af6cf964ca?w=200&auto=format&fit=crop&q=80",
        rating: 5,
        comment: "সার্ভিস খুব ভালো এবং পেস্ট্রিগুলো একদম ফ্রেশ। সকালে কফি খাওয়ার জন্য আমার পছন্দের জায়গা।"
      },
      {
        name: "ফারহানা ইয়াসমিন",
        source: "Facebook",
        rating: 4,
        comment: "পরিচ্ছন্ন ইন্টেরিয়র আর দারুণ ক্যাপুচিনো। বিকেলে একটু সময় কাটানোর জন্য চমৎকার পরিবেশ।"
      },
      {
        name: "মাহফুজুর রহমান",
        source: "Google",
        avatar: "https://images.unsplash.com/photo-1667552094726-6d4f0c80d836?w=200&auto=format&fit=crop&q=80",
        rating: 5,
        comment: "প্রতিবারই কফির মান একই রকম ভালো পাই। চাই ল্যাটে আর ব্লুবেরি মাফিন দারুণ লাগে।"
      },
      {
        name: "সাদিয়া আফরিন",
        source: "Facebook",
        rating: 5,
        comment: "গরম দারুচিনি রোল আর তাজা কফির ঘ্রাণ—সব মিলিয়ে একদম ঘরোয়া ও আন্তরিক পরিবেশ।"
      }
    ];

    const prevBtn = document.getElementById("reviews-prev");
    const nextBtn = document.getElementById("reviews-next");
    let currentIndex = 0;
    let totalItems = 0;

    const getVisibleCount = () => {
      if (window.innerWidth >= 1024) return 4;
      if (window.innerWidth >= 768) return 2;
      return 1;
    };

    const updateCarousel = () => {
      const cards = reviewsList.querySelectorAll(".review-card");
      if (!cards.length) return;
      const visible = getVisibleCount();
      const maxIndex = Math.max(0, totalItems - visible);
      if (currentIndex > maxIndex) currentIndex = 0;
      if (currentIndex < 0) currentIndex = maxIndex;
      const stepPx = cards.length > 1
        ? cards[1].offsetLeft - cards[0].offsetLeft
        : cards[0].getBoundingClientRect().width;
      reviewsList.style.transform = `translateX(-${currentIndex * stepPx}px)`;
    };

    const renderReviews = (items) => {
      reviewsList.innerHTML = "";
      totalItems = items.length;
      items.forEach((rev) => {
        const card = document.createElement("article");
        card.className = "review-card";

        const header = document.createElement("div");
        header.className = "review-header";

        if (rev.avatar) {
          const img = document.createElement("img");
          img.className = "review-avatar";
          img.src = rev.avatar;
          img.alt = rev.name;
          img.width = 44;
          img.height = 44;
          img.loading = "lazy";
          header.appendChild(img);
        } else {
          const fallback = document.createElement("span");
          fallback.className = "review-avatar-fallback";
          fallback.textContent = rev.name.charAt(0).toUpperCase();
          header.appendChild(fallback);
        }

        const meta = document.createElement("div");
        meta.className = "review-meta";

        const author = document.createElement("strong");
        author.className = "review-author";
        author.textContent = rev.name;

        const source = document.createElement("span");
        source.className = "review-source";
        source.textContent = rev.source ? `via ${rev.source}` : "Verified Guest";

        meta.append(author, source);
        header.appendChild(meta);

        const stars = document.createElement("div");
        stars.className = "review-stars";
        stars.textContent = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);

        const comment = document.createElement("p");
        comment.textContent = rev.comment;

        card.append(header, stars, comment);
        reviewsList.appendChild(card);
      });
      updateCarousel();
    };

    renderReviews(defaultReviews);

    fetch("/api/reviews")
      .then((res) => res.json())
      .then((data) => {
        if (data.ok && Array.isArray(data.reviews) && data.reviews.length) {
          renderReviews([...data.reviews, ...defaultReviews]);
        }
      })
      .catch(() => {});

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        currentIndex -= 1;
        updateCarousel();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        currentIndex += 1;
        updateCarousel();
      });
    }

    window.addEventListener("resize", updateCarousel);

    // Touch swipe support on mobile
    let revTouchStartX = 0;
    reviewsList.addEventListener("touchstart", (e) => {
      revTouchStartX = e.touches[0].clientX;
    }, { passive: true });
    reviewsList.addEventListener("touchend", (e) => {
      const dx = revTouchStartX - e.changedTouches[0].clientX;
      if (dx > 40) {
        currentIndex += 1;
        updateCarousel();
      } else if (dx < -40) {
        currentIndex -= 1;
        updateCarousel();
      }
    }, { passive: true });

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReduced) {
      let timer = setInterval(() => {
        currentIndex += 1;
        updateCarousel();
      }, 3500);

      const carousel = reviewsList.closest(".reviews-carousel");
      if (carousel) {
        carousel.addEventListener("mouseenter", () => clearInterval(timer));
        carousel.addEventListener("mouseleave", () => {
          timer = setInterval(() => {
            currentIndex += 1;
            updateCarousel();
          }, 3500);
        });
      }
    }
  };

  const initLandingEnhancements = () => {
    const statusBadge = document.getElementById("open-status-badge");
    const statusNote = document.getElementById("open-status-note");
    const weekdayRow = document.getElementById("hours-weekday");
    const weekendRow = document.getElementById("hours-weekend");
    if (statusBadge) {
      const now = new Date();
      const day = now.getDay();
      const hour = now.getHours() + now.getMinutes() / 60;
      const isWeekend = day === 0 || day === 6;
      const openHour = isWeekend ? 8 : 7;
      const closeHour = isWeekend ? 21 : 20;
      const isOpen = hour >= openHour && hour < closeHour;
      statusBadge.textContent = isOpen ? "Open Now" : "Closed Now";
      statusBadge.classList.toggle("is-open", isOpen);
      statusBadge.classList.toggle("is-closed", !isOpen);
      if (statusNote) {
        statusNote.textContent = isOpen
          ? `Open today until ${isWeekend ? "9:00 PM" : "8:00 PM"}`
          : `Opens next at ${isWeekend ? "8:00 AM" : "7:00 AM"}`;
      }
      if (weekdayRow && weekendRow) {
        weekdayRow.classList.toggle("is-today", !isWeekend);
        weekendRow.classList.toggle("is-today", isWeekend);
      }
    }

    const revealEls = document.querySelectorAll(".reveal");
    if (revealEls.length) {
      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.01, rootMargin: "0px 0px -40px 0px" }
        );
        revealEls.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight) {
            el.classList.add("is-visible");
          } else {
            observer.observe(el);
          }
        });
      } else {
        revealEls.forEach((el) => el.classList.add("is-visible"));
      }
    }

    const newsletterForm = document.getElementById("newsletter-form");
    const newsletterFeedback = document.getElementById("newsletter-feedback");
    if (newsletterForm && !newsletterForm.dataset.bound) {
      newsletterForm.dataset.bound = "1";
      newsletterForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailInput = document.getElementById("newsletter-email");
        const email = emailInput ? emailInput.value.trim() : "";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showFeedback(newsletterFeedback, "Please enter a valid email address.", true);
          return;
        }
        showFeedback(newsletterFeedback, "Welcome to the Morning Club! Check your inbox soon.");
        newsletterForm.reset();
      });
    }
    const backToTop = document.getElementById("back-to-top");
    if (backToTop && !backToTop.dataset.bound) {
      backToTop.dataset.bound = "1";
      backToTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  };

  const header = document.querySelector(".site-header");
  let progressBar = document.getElementById("scroll-progress");
  if (header && !progressBar) {
    progressBar = document.createElement("div");
    progressBar.id = "scroll-progress";
    progressBar.className = "scroll-progress";
    progressBar.setAttribute("aria-hidden", "true");
    header.appendChild(progressBar);
  }

  const onScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 16);
    if (progressBar) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }
    const backToTop = document.getElementById("back-to-top");
    if (backToTop) backToTop.hidden = y < 400;
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  initReviewsCarousel();
  initLandingEnhancements();

  const reviewForm = document.getElementById("review-form");
  if (reviewForm) {
    const feedback = document.getElementById("review-feedback");
    const submitBtn = reviewForm.querySelector('button[type="submit"]');
    let isSubmitting = false;

    reviewForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;
      isSubmitting = true;
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = "Sending...";

      try {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: reviewForm.name.value,
            rating: Number(reviewForm.rating.value),
            comment: reviewForm.comment.value
          })
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Could not submit review.");
        }
        showFeedback(feedback, data.message);
        reviewForm.reset();
        submitBtn.hidden = true;
        setTimeout(() => {
          feedback.hidden = true;
          submitBtn.hidden = false;
        }, 6000);
      } catch (err) {
        showFeedback(feedback, err.message || "Something went wrong. Please try again.", true);
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  // Instant zero-reload bidirectional scroll & nav transitions: Home <-> About <-> Menu <-> Gallery <-> Contact
  const pageOrder = ["index.html", "about.html", "menu.html", "gallery.html", "contact.html"];
  const pageCache = new Map();

  const normalizePage = (path) => {
    const raw = (path || "").split("/").pop() || "index.html";
    const file = raw.endsWith(".html") ? raw : `${raw}.html`;
    return pageOrder.includes(file) ? file : "index.html";
  };

  // Prefetch all 5 pages in background for 0ms instant switching
  pageOrder.forEach((file) => {
    fetch(file)
      .then((r) => (r.ok ? r.text() : null))
      .then((html) => {
        if (html) pageCache.set(file, html);
      })
      .catch(() => {});
  });

  const initPageFeatures = () => {
    initReviewsCarousel();

    // Menu filter tabs (All | Drinks | Pastries)
    const filterBtns = document.querySelectorAll(".filter-btn");
    const menuSections = document.querySelectorAll(".menu-category[data-category]");
    if (filterBtns.length && menuSections.length) {
      filterBtns.forEach((btn) => {
        if (btn.dataset.bound) return;
        btn.dataset.bound = "1";
        btn.addEventListener("click", () => {
          const filter = btn.dataset.filter;
          filterBtns.forEach((b) => b.classList.toggle("is-active", b === btn));
          menuSections.forEach((sec) => {
            sec.hidden = filter !== "all" && sec.dataset.category !== filter;
          });
        });
      });
    }

    // Gallery lightbox preview
    const galleryImgs = document.querySelectorAll(".gallery-item img");
    if (galleryImgs.length) {
      let lightbox = document.getElementById("gallery-lightbox");
      if (!lightbox) {
        lightbox = document.createElement("div");
        lightbox.id = "gallery-lightbox";
        lightbox.className = "lightbox";
        lightbox.hidden = true;
        lightbox.innerHTML = `
          <div class="lightbox-content" role="dialog" aria-modal="true" aria-label="Image preview">
            <button class="lightbox-close" type="button" aria-label="Close preview">&times;</button>
            <img src="" alt="">
            <div class="lightbox-caption"></div>
          </div>`;
        document.body.appendChild(lightbox);
        lightbox.querySelector(".lightbox-close").addEventListener("click", () => {
          lightbox.hidden = true;
        });
        lightbox.addEventListener("click", (e) => {
          if (e.target === lightbox) lightbox.hidden = true;
        });
        document.addEventListener("keydown", (e) => {
          if (e.key === "Escape" && !lightbox.hidden) lightbox.hidden = true;
        });
      }

      galleryImgs.forEach((img) => {
        if (img.dataset.bound) return;
        img.dataset.bound = "1";
        img.addEventListener("click", () => {
          const lbImg = lightbox.querySelector("img");
          const lbCap = lightbox.querySelector(".lightbox-caption");
          lbImg.src = img.src;
          lbImg.alt = img.alt;
          lbCap.textContent = img.closest(".gallery-item")?.querySelector(".gallery-caption")?.textContent || "";
          lightbox.hidden = false;
        });
      });
    }
    initLandingEnhancements();
    // Re-initialize contact form, review form, and reviews carousel on newly swapped <main>
    const contactForm = document.getElementById("contact-form");
    if (contactForm && !contactForm.dataset.bound) {
      contactForm.dataset.bound = "1";
      const feedback = document.getElementById("contact-feedback");
      const submitBtn = contactForm.querySelector('button[type="submit"]');
      let isSubmitting = false;

      contactForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (isSubmitting) return;
        isSubmitting = true;
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: contactForm.name.value,
              email: contactForm.email.value,
              subject: contactForm.subject.value,
              message: contactForm.message.value
            })
          });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || "Could not send message.");
          showFeedback(feedback, data.message);
          contactForm.reset();
        } catch (err) {
          showFeedback(feedback, err.message || "Something went wrong. Please try again.", true);
        } finally {
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      });
    }

    const reviewForm = document.getElementById("review-form");
    if (reviewForm && !reviewForm.dataset.bound) {
      reviewForm.dataset.bound = "1";
      const feedback = document.getElementById("review-feedback");
      const submitBtn = reviewForm.querySelector('button[type="submit"]');
      let isSubmitting = false;

      reviewForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (isSubmitting) return;
        isSubmitting = true;
        const originalText = submitBtn.textContent;
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
        try {
          const res = await fetch("/api/reviews", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              name: reviewForm.name.value,
              rating: Number(reviewForm.rating.value),
              comment: reviewForm.comment.value
            })
          });
          const data = await res.json();
          if (!res.ok || !data.ok) throw new Error(data.error || "Could not submit review.");
          showFeedback(feedback, data.message);
          reviewForm.reset();
        } catch (err) {
          showFeedback(feedback, err.message || "Something went wrong. Please try again.", true);
        } finally {
          isSubmitting = false;
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      });
    }
  };

  initPageFeatures();

  // Smooth Scrollspy + Super-Fast Studio 2-Layer Curved Silk Transition + Coffee Hook
  const sectionIds = ["home", "about", "menu", "gallery", "contact"];
  const sectionMeta = {
    home: { title: "Local Coffee Shop", hook: "Freshly Brewed for You" },
    about: { title: "About Us", hook: "Crafted with Passion" },
    menu: { title: "Our Menu", hook: "Fresh Coffee & Warm Bakes" },
    gallery: { title: "Gallery", hook: "Moments Inside Our Cafe" },
    contact: { title: "Contact Us", hook: "Visit Us in Faridpur" },
    "find-us-map": { title: "Find Us", hook: "Thana Road, Faridpur" }
  };
  const sections = sectionIds.map((id) => document.getElementById(id)).filter(Boolean);
  if (sections.length && navLinks) {
    let overlay = document.getElementById("studio-transition");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "studio-transition";
      overlay.className = "studio-transition";
      overlay.setAttribute("aria-hidden", "true");
      overlay.innerHTML = `
        <div class="studio-layer-back"></div>
        <div class="studio-layer-front"></div>
        <div class="studio-label-wrap">
          <svg class="studio-cup" width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M17 8h1a4 4 0 1 1 0 8h-1"/>
            <path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/>
            <line x1="6" y1="2" x2="6" y2="4"/>
            <line x1="10" y1="2" x2="10" y2="4"/>
            <line x1="14" y1="2" x2="14" y2="4"/>
          </svg>
          <span class="studio-label"></span>
          <span class="studio-hook"></span>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    const labelEl = overlay.querySelector(".studio-label");
    const hookEl = overlay.querySelector(".studio-hook");
    let isTransitioning = false;

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (!target || isTransitioning) return;
        e.preventDefault();
        isTransitioning = true;

        const meta = sectionMeta[id] || { title: link.textContent.trim(), hook: "Local Coffee Shop" };
        labelEl.textContent = meta.title;
        hookEl.textContent = meta.hook;
        overlay.classList.remove("is-active");
        void overlay.offsetWidth;
        overlay.classList.add("is-active");

        setTimeout(() => {
          const headerOffset = 76;
          const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
          window.scrollTo({ top: Math.max(0, targetTop), behavior: "instant" });
          history.pushState(null, "", `#${id}`);

          target.classList.remove("studio-reveal");
          void target.offsetWidth;
          target.classList.add("studio-reveal");
        }, 135);

        setTimeout(() => {
          overlay.classList.remove("is-active");
          isTransitioning = false;
        }, 330);
      });
    });

    const updateScrollspy = () => {
      let currentId = sections[0].id;
      for (const sec of sections) {
        if (sec.getBoundingClientRect().top <= 120) {
          currentId = sec.id;
        }
      }
      navLinks.querySelectorAll("a").forEach((a) => {
        if (a.getAttribute("href") === `#${currentId}`) {
          a.setAttribute("aria-current", "page");
        } else {
          a.removeAttribute("aria-current");
        }
      });
    };
    window.addEventListener("scroll", updateScrollspy, { passive: true });
  }
});
