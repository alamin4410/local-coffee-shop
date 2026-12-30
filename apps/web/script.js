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

  /** Bind a JSON POST form once with double-submit guard, honeypot, fill-time check & feedback banner. */
  const bindApiForm = (formId, feedbackId, endpoint, buildPayload, { hideButtonOnSuccess = true } = {}) => {
    const form = document.getElementById(formId);
    if (!form || form.dataset.bound) return;
    form.dataset.bound = "1";
    form.dataset.loadedAt = String(Date.now());

    let hpInput = form.querySelector('input[name="website"]');
    if (!hpInput) {
      hpInput = document.createElement("input");
      hpInput.type = "text";
      hpInput.name = "website";
      hpInput.className = "hp-field";
      hpInput.tabIndex = -1;
      hpInput.autocomplete = "off";
      hpInput.setAttribute("aria-hidden", "true");
      form.appendChild(hpInput);
    }

    const feedback = document.getElementById(feedbackId);
    const submitBtn = form.querySelector('button[type="submit"]');
    let isSubmitting = false;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;

      const payloadResult = buildPayload(form);
      if (payloadResult?.error) {
        showFeedback(feedback, payloadResult.error, true);
        return;
      }

      isSubmitting = true;
      const originalText = submitBtn ? submitBtn.textContent : "";
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }

      try {
        const bodyPayload = {
          ...payloadResult.payload,
          website: hpInput.value || "",
          _elapsed_ms: Date.now() - Number(form.dataset.loadedAt || Date.now())
        };
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyPayload)
        });
        const data = await res.json();
        if (!res.ok || !data.ok) {
          throw new Error(data.error || "Request failed. Please try again.");
        }
        showFeedback(feedback, data.message);
        form.reset();
        form.dataset.loadedAt = String(Date.now());
        if (hideButtonOnSuccess && submitBtn) {
          submitBtn.hidden = true;
          setTimeout(() => {
            if (feedback) feedback.hidden = true;
            submitBtn.hidden = false;
          }, 6000);
        }
      } catch (err) {
        showFeedback(feedback, err.message || "Something went wrong. Please try again.", true);
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalText;
        }
      }
    });
  };

  const initReviewsCarousel = () => {
    const reviewsList = document.getElementById("reviews-list");
    if (!reviewsList || reviewsList.dataset.bound) return;
    reviewsList.dataset.bound = "1";
    const defaultReviews = [
      {
        name: "তানভীর আহমেদ",
        source: "Google",
        avatar: "assets/avatar-tanvir.jpg",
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
        avatar: "assets/avatar-rafiqul.jpg",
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
        avatar: "assets/avatar-mahfuzur.jpg",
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

    let timer = null;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stopAuto = () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
    const startAuto = () => {
      if (prefersReduced) return;
      stopAuto();
      timer = setInterval(() => {
        if (!document.hidden) {
          currentIndex += 1;
          updateCarousel();
        }
      }, 3500);
    };

    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        currentIndex -= 1;
        updateCarousel();
        startAuto();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        currentIndex += 1;
        updateCarousel();
        startAuto();
      });
    }

    window.addEventListener("resize", updateCarousel);

    // Touch swipe support on mobile (ignore vertical scroll gestures)
    let revTouchStartX = 0;
    let revTouchStartY = 0;
    reviewsList.addEventListener("touchstart", (e) => {
      revTouchStartX = e.touches[0].clientX;
      revTouchStartY = e.touches[0].clientY;
    }, { passive: true });
    reviewsList.addEventListener("touchend", (e) => {
      const dx = revTouchStartX - e.changedTouches[0].clientX;
      const dy = revTouchStartY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        currentIndex += dx > 0 ? 1 : -1;
        updateCarousel();
        startAuto();
      }
    }, { passive: true });

    if (!prefersReduced) {
      startAuto();

      const carousel = reviewsList.closest(".reviews-carousel");
      if (carousel) {
        carousel.addEventListener("mouseenter", stopAuto);
        carousel.addEventListener("mouseleave", startAuto);
        carousel.addEventListener("focusin", stopAuto);
        carousel.addEventListener("focusout", (e) => {
          if (!carousel.contains(e.relatedTarget)) startAuto();
        });
      }
    }
  };

  const parseTimeToHours = (str) => {
    const m = (str || "").trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)$/i);
    if (!m) return null;
    let h = Number(m[1]) % 12;
    const min = Number(m[2] || 0);
    if (m[3].toLowerCase() === "pm") h += 12;
    return h + min / 60;
  };

  const parseHourRange = (rangeStr) => {
    const parts = (rangeStr || "").split(/\s*[–—-]\s*/);
    if (parts.length !== 2) return null;
    const openH = parseTimeToHours(parts[0]);
    const closeH = parseTimeToHours(parts[1]);
    if (openH === null || closeH === null) return null;
    return { openH, closeH, openLabel: parts[0].trim(), closeLabel: parts[1].trim() };
  };

  const updateOpenStatus = (weekdayText, weekendText) => {
    const statusBadge = document.getElementById("open-status-badge");
    const statusNote = document.getElementById("open-status-note");
    const weekdayRow = document.getElementById("hours-weekday");
    const weekendRow = document.getElementById("hours-weekend");
    if (!statusBadge) return;

    const now = new Date();
    const day = now.getDay();
    const hour = now.getHours() + now.getMinutes() / 60;
    const isWeekend = day === 0 || day === 6;
    const activeRange = parseHourRange(isWeekend ? weekendText : weekdayText);

    if (activeRange) {
      const isOpen = hour >= activeRange.openH && hour < activeRange.closeH;
      statusBadge.textContent = isOpen ? "Open Now" : "Closed Now";
      statusBadge.classList.toggle("is-open", isOpen);
      statusBadge.classList.toggle("is-closed", !isOpen);
      if (statusNote) {
        statusNote.textContent = isOpen
          ? `Open today until ${activeRange.closeLabel}`
          : `Opens next at ${activeRange.openLabel}`;
      }
    } else {
      statusBadge.textContent = "Daily Schedule";
      statusBadge.classList.remove("is-open", "is-closed");
      if (statusNote) statusNote.textContent = "Daily cafe & bakery schedule";
    }

    if (weekdayRow && weekendRow) {
      weekdayRow.classList.toggle("is-today", !isWeekend);
      weekendRow.classList.toggle("is-today", isWeekend);
    }
  };

  const renderTeamGrid = (team) => {
    const teamSection = document.getElementById("team-section");
    const teamGrid = document.getElementById("team-grid");
    if (!teamGrid) return;

    if (!Array.isArray(team) || !team.length) {
      if (teamSection) teamSection.hidden = true;
      teamGrid.innerHTML = "";
      return;
    }

    if (teamSection) teamSection.hidden = false;
    teamGrid.innerHTML = "";

    team.forEach((member) => {
      const card = document.createElement("article");
      card.className = "team-card";

      const makeFallback = () => {
        const fb = document.createElement("span");
        fb.className = "team-avatar-fallback";
        fb.setAttribute("aria-hidden", "true");
        fb.textContent = (member.name || "?").trim().charAt(0).toUpperCase() || "?";
        return fb;
      };

      if (member.photo_url) {
        const img = document.createElement("img");
        img.className = "team-avatar";
        img.src = member.photo_url;
        img.alt = `${member.name}, ${member.role}`;
        img.width = 150;
        img.height = 150;
        img.loading = "lazy";
        img.addEventListener("error", () => {
          img.replaceWith(makeFallback());
        }, { once: true });
        card.appendChild(img);
      } else {
        card.appendChild(makeFallback());
      }

      const h3 = document.createElement("h3");
      h3.textContent = member.name;

      const role = document.createElement("p");
      role.className = "team-role";
      role.textContent = member.role;

      card.append(h3, role);
      teamGrid.appendChild(card);
    });
  };

  const formatPrice = (price, currency) => {
    const n = Number(price || 0);
    const sym = currency || "$";
    if (sym === "৳") {
      return Number.isInteger(n) ? `${sym}${n}` : `${sym}${n.toFixed(2)}`;
    }
    return `${sym}${n.toFixed(2)}`;
  };

  let activeMenuFilter = "all";

  const bindMenuFilters = () => {
    const filterBtns = document.querySelectorAll(".filter-btn");
    const menuSections = document.querySelectorAll(".menu-category[data-category]");
    if (!filterBtns.length || !menuSections.length) return;

    const applyFilter = (filter) => {
      activeMenuFilter = filter;
      filterBtns.forEach((b) => {
        const active = b.dataset.filter === filter;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      menuSections.forEach((sec) => {
        sec.hidden = filter !== "all" && sec.dataset.category !== filter;
      });
    };

    filterBtns.forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = "1";
      btn.addEventListener("click", () => applyFilter(btn.dataset.filter || "all"));
    });

    const hasFilter = Array.from(filterBtns).some((b) => b.dataset.filter === activeMenuFilter);
    applyFilter(hasFilter ? activeMenuFilter : "all");
  };

  let lightboxLastTrigger = null;

  const closeGalleryLightbox = () => {
    const lightbox = document.getElementById("gallery-lightbox");
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    if (lightboxLastTrigger && typeof lightboxLastTrigger.focus === "function") {
      lightboxLastTrigger.focus();
    }
    lightboxLastTrigger = null;
  };

  const bindGalleryLightbox = () => {
    const galleryImgs = document.querySelectorAll(".gallery-item img");
    if (!galleryImgs.length) return;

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
      lightbox.querySelector(".lightbox-close").addEventListener("click", closeGalleryLightbox);
      lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeGalleryLightbox();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeGalleryLightbox();
      });
    }

    const openLightbox = (img, trigger) => {
      lightboxLastTrigger = trigger || img;
      const lbImg = lightbox.querySelector("img");
      const lbCap = lightbox.querySelector(".lightbox-caption");
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = img.closest(".gallery-item")?.querySelector(".gallery-caption")?.textContent || "";
      lightbox.hidden = false;
      lightbox.querySelector(".lightbox-close")?.focus();
    };

    galleryImgs.forEach((img) => {
      if (img.dataset.bound) return;
      img.dataset.bound = "1";
      const caption = img.closest(".gallery-item")?.querySelector(".gallery-caption")?.textContent?.trim();
      const trigger = document.createElement("button");
      trigger.type = "button";
      trigger.className = "gallery-trigger";
      trigger.setAttribute("aria-label", caption ? `Preview ${caption}` : "Preview image");
      img.parentNode.insertBefore(trigger, img);
      trigger.appendChild(img);
      trigger.addEventListener("click", () => openLightbox(img, trigger));
    });
  };

  const HIGHLIGHT_SVGS = {
    coffee: '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z"/><line x1="6" y1="2" x2="6" y2="4"/><line x1="10" y1="2" x2="10" y2="4"/><line x1="14" y1="2" x2="14" y2="4"/>',
    pastry: '<path d="M4.6 13.11 10.9 6.8a2 2 0 0 1 2.83 0l3.47 3.47a2 2 0 0 1 0 2.83l-6.3 6.3a2 2 0 0 1-2.83 0L4.6 15.94a2 2 0 0 1 0-2.83Z"/><path d="m8 9.7 6.3 6.3"/><path d="M13.5 4.2 19.8 10.5"/><path d="M4.2 13.5 10.5 19.8"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>'
  };

  const renderHighlightsGrid = (highlights) => {
    const grid = document.getElementById("highlights-grid");
    if (!grid || !Array.isArray(highlights)) return;
    grid.innerHTML = "";
    highlights.forEach((item) => {
      const card = document.createElement("article");
      card.className = "card feature-card";

      const media = document.createElement("div");
      media.className = "feature-media";

      const img = document.createElement("img");
      img.className = "feature-photo";
      img.src = item.photo_url || "assets/coffee-cup.jpg";
      img.alt = item.title || "Cafe highlight";
      img.width = 800;
      img.height = 400;
      img.loading = "lazy";
      img.decoding = "async";

      const iconWrap = document.createElement("span");
      iconWrap.className = "feature-icon";
      iconWrap.setAttribute("aria-hidden", "true");
      const svgPath = HIGHLIGHT_SVGS[item.icon_key] || HIGHLIGHT_SVGS.coffee;
      iconWrap.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8B4513" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${svgPath}</svg>`;

      media.append(img, iconWrap);

      const body = document.createElement("div");
      body.className = "feature-body";

      const h3 = document.createElement("h3");
      h3.textContent = item.title || "";

      const p = document.createElement("p");
      p.textContent = item.description || "";

      body.append(h3, p);
      card.append(media, body);
      grid.appendChild(card);
    });
  };

  const renderGalleryGrid = (gallery) => {
    const grid = document.getElementById("gallery-grid");
    if (!grid || !Array.isArray(gallery)) return;
    grid.innerHTML = "";
    gallery.forEach((item) => {
      const fig = document.createElement("figure");
      fig.className = "gallery-item";

      const img = document.createElement("img");
      img.src = item.photo_url || "assets/coffee-cup.jpg";
      img.alt = item.alt_text || item.caption || "Coffee shop gallery image";
      img.width = 800;
      img.height = 800;
      img.loading = "lazy";
      img.decoding = "async";

      const cap = document.createElement("figcaption");
      cap.className = "gallery-caption";
      cap.textContent = item.caption || "";

      fig.append(img, cap);
      grid.appendChild(fig);
    });
    bindGalleryLightbox();
  };

  const renderMenuAndFavorites = (menu, currency, categories, showFavorites = true) => {
    if (!Array.isArray(menu)) return;

    const favSection = document.getElementById("favorites-section");
    const favGrid = document.getElementById("favorites-grid");
    if (favGrid) {
      const favs = menu.filter((m) => Number(m.is_favorite) === 1);
      if (favSection) favSection.hidden = !showFavorites || favs.length === 0;
      favGrid.innerHTML = "";
      favs.forEach((item) => {
        const card = document.createElement("article");
        card.className = "card favorite-card";

        const top = document.createElement("div");
        top.className = "favorite-top";

        const tag = document.createElement("span");
        tag.className = "favorite-tag";
        tag.textContent = item.badge || "Popular";

        const price = document.createElement("span");
        price.className = "favorite-price";
        price.textContent = formatPrice(item.price, currency);

        top.append(tag, price);

        const h3 = document.createElement("h3");
        h3.textContent = item.name;

        const desc = document.createElement("p");
        desc.textContent = item.description;

        card.append(top, h3, desc);
        favGrid.appendChild(card);
      });
    }

    const catsList = Array.isArray(categories) && categories.length
      ? categories
      : [
          { slug: "drinks", name: "Drinks", icon: "☕" },
          { slug: "pastries", name: "Pastries", icon: "🥐" }
        ];

    const filtersEl = document.getElementById("menu-filters");
    if (filtersEl) {
      filtersEl.innerHTML = "";
      const allBtn = document.createElement("button");
      allBtn.className = "filter-btn";
      allBtn.type = "button";
      allBtn.dataset.filter = "all";
      allBtn.textContent = "All";
      filtersEl.appendChild(allBtn);

      catsList.forEach((cat) => {
        const btn = document.createElement("button");
        btn.className = "filter-btn";
        btn.type = "button";
        btn.dataset.filter = cat.slug;
        btn.textContent = cat.icon ? `${cat.icon} ${cat.name}` : cat.name;
        filtersEl.appendChild(btn);
      });
    }

    const container = document.getElementById("menu-categories-container");
    if (container) {
      const isHomePage = !!document.getElementById("home");
      container.innerHTML = "";

      catsList.forEach((cat) => {
        const sec = document.createElement(isHomePage ? "div" : "section");
        sec.className = "menu-category";
        sec.dataset.category = cat.slug;
        const headingId = `${cat.slug}-heading`;
        sec.setAttribute("aria-labelledby", headingId);

        const heading = document.createElement(isHomePage ? "h3" : "h2");
        heading.id = headingId;
        if (isHomePage) {
          heading.style.textAlign = "center";
          heading.style.marginBottom = "1.25rem";
        }
        heading.textContent = cat.icon ? `${cat.icon} ${cat.name}` : cat.name;

        const grid = document.createElement("div");
        grid.id = `menu-${cat.slug}-grid`;
        grid.className = "menu-grid";

        const items = menu.filter((m) => m.category === cat.slug);
        if (!items.length) {
          const empty = document.createElement("p");
          empty.textContent = "No items available in this category right now.";
          grid.appendChild(empty);
        } else {
          items.forEach((item) => {
            const card = document.createElement("article");
            card.className = "menu-card";

            const header = document.createElement("div");
            header.className = "menu-card-header";

            const h = document.createElement("h3");
            h.textContent = item.name;

            const price = document.createElement("span");
            price.className = "menu-price";
            price.textContent = formatPrice(item.price, currency);

            header.append(h, price);

            const desc = document.createElement("p");
            desc.textContent = item.description;

            card.append(header, desc);
            grid.appendChild(card);
          });
        }

        sec.append(heading, grid);
        container.appendChild(sec);
      });
    }

    bindMenuFilters();
  };

  const applySiteData = (data) => {
    if (!data || typeof data !== "object") return;
    const settings = data.settings || {};

    document.querySelectorAll("[data-site]").forEach((el) => {
      const key = el.dataset.site;
      if (settings[key] !== undefined) {
        el.textContent = settings[key];
      }
    });

    document.querySelectorAll("[data-site-row]").forEach((row) => {
      const key = row.dataset.siteRow;
      if (settings[key] !== undefined) {
        row.hidden = !settings[key].trim();
      }
    });

    document.querySelectorAll("[data-site-phone]").forEach((el) => {
      const phone = (settings.phone || "").trim();
      if (phone) {
        const tel = phone.replace(/[^\d+]/g, "");
        el.href = `tel:${tel}`;
        el.textContent = phone;
      }
    });

    document.querySelectorAll("[data-site-email]").forEach((el) => {
      const email = (settings.email || "").trim();
      if (email) {
        el.href = `mailto:${email}`;
        el.textContent = email;
      }
    });

    document.querySelectorAll("[data-site-link]").forEach((el) => {
      const key = el.dataset.siteLink;
      const val = (settings[key] || "").trim();
      const li = el.closest("li");
      if (val) {
        el.href = val;
        if (li) li.hidden = false;
      } else if (li) {
        li.hidden = true;
      }
    });

    const query = (settings.map_query || settings.address || "").trim();
    if (query) {
      const encoded = encodeURIComponent(query);
      document.querySelectorAll("[data-site-map-frame]").forEach((frame) => {
        if (frame.dataset.currentQuery !== query) {
          frame.dataset.currentQuery = query;
          frame.src = `https://maps.google.com/maps?q=${encoded}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
        }
      });
      document.querySelectorAll("[data-site-map-link]").forEach((link) => {
        link.href = `https://www.google.com/maps/search/?api=1&query=${encoded}`;
      });
    }

    const heroImg = document.getElementById("hero-photo");
    if (heroImg && settings.hero_photo_url) {
      heroImg.src = settings.hero_photo_url;
    }

    updateOpenStatus(
      settings.weekday_hours || "7:00 AM – 8:00 PM",
      settings.weekend_hours || "8:00 AM – 9:00 PM"
    );

    if (Array.isArray(data.highlights)) {
      renderHighlightsGrid(data.highlights);
    }

    if (Array.isArray(data.team)) {
      renderTeamGrid(data.team);
    }

    if (Array.isArray(data.menu)) {
      renderMenuAndFavorites(
        data.menu,
        settings.currency || "$",
        data.categories,
        settings.show_favorites !== "0"
      );
    }

    if (Array.isArray(data.gallery)) {
      renderGalleryGrid(data.gallery);
    }

    const toggleSections = [
      ["show_highlights", "highlights-section"],
      ["show_hours", "hours-section"],
      ["show_reviews", "reviews-section"],
      ["show_about", "about"],
      ["show_team", "team-section"],
      ["show_menu", "menu"],
      ["show_gallery", "gallery"],
      ["show_newsletter", "newsletter-section"]
    ];
    toggleSections.forEach(([settingKey, secId]) => {
      const visible = settings[settingKey] !== "0";
      const sec = document.getElementById(secId);
      if (sec) sec.hidden = !visible;
      if (secId === "about" || secId === "menu" || secId === "gallery") {
        document
          .querySelectorAll(`#nav-links a[href="#${secId}"], #nav-links a[href="${secId}.html"]`)
          .forEach((a) => {
            const li = a.closest("li");
            if (li) li.hidden = !visible;
          });
      }
    });

    const menuVisible = settings.show_menu !== "0";
    document.querySelectorAll('#home a[href="#menu"], #favorites-section .section-cta').forEach((el) => {
      el.hidden = !menuVisible;
    });

    if (settings.brand_name) {
      const baseTitle = document.documentElement.dataset.baseTitle || (document.documentElement.dataset.baseTitle = document.title);
      document.title = baseTitle.replace("Local Coffee Shop", settings.brand_name);
    }
  };

  const initSiteContent = () => {
    try {
      const cached = sessionStorage.getItem("lcs_site_cache");
      if (cached) applySiteData(JSON.parse(cached));
    } catch {}

    fetch("/api/site", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.ok) {
          applySiteData(data);
          try {
            sessionStorage.setItem("lcs_site_cache", JSON.stringify({
              settings: data.settings,
              team: data.team,
              categories: data.categories,
              menu: data.menu,
              highlights: data.highlights,
              gallery: data.gallery
            }));
          } catch {}
        }
      })
      .catch(() => {});
  };

  updateOpenStatus("7:00 AM – 8:00 PM", "8:00 AM – 9:00 PM");

  const backToTop = document.getElementById("back-to-top");
  if (backToTop && !backToTop.dataset.bound) {
    backToTop.dataset.bound = "1";
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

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

  const initPageFeatures = () => {
    initSiteContent();
    initReviewsCarousel();
    bindMenuFilters();
    bindGalleryLightbox();

    bindApiForm("contact-form", "contact-feedback", "/api/contact", (form) => {
      const name = (form.name.value || "").trim();
      const email = (form.email.value || "").trim();
      const subject = (form.subject.value || "").trim();
      const message = (form.message.value || "").trim();
      if (!name || !email || !subject || !message) {
        return { error: "All fields are required." };
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return { error: "Please enter a valid email address." };
      }
      return { payload: { name, email, subject, message } };
    });

    bindApiForm("review-form", "review-feedback", "/api/reviews", (form) => {
      const name = (form.name.value || "").trim();
      const comment = (form.comment.value || "").trim();
      const rating = Number(form.rating.value);
      if (!name || !comment || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        return { error: "Name, rating (1-5), and review are required." };
      }
      return { payload: { name, rating, comment } };
    });

    bindApiForm(
      "newsletter-form",
      "newsletter-feedback",
      "/api/newsletter",
      (form) => {
        const email = (form.email?.value || "").trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return { error: "Please enter a valid email address." };
        }
        return { payload: { email } };
      },
      { hideButtonOnSuccess: false }
    );
  };

  initPageFeatures();

  // Smooth Scrollspy + Super-Fast Studio 2-Layer Curved Silk Transition + Coffee Hook
  const sectionIds = ["home", "about", "menu", "gallery", "contact"];
  const sectionMeta = {
    home: { title: "Local Coffee Shop", hook: "Freshly Brewed for You" },
    about: { title: "About Us", hook: "Crafted with Passion" },
    menu: { title: "Our Menu", hook: "Fresh Coffee & Warm Bakes" },
    gallery: { title: "Gallery", hook: "Moments Inside Our Cafe" },
    contact: { title: "Contact Us", hook: "Get in Touch" },
    "find-us-map": { title: "Find Us", hook: "Our Cafe Location" }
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
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let isTransitioning = false;

    const scrollToSection = (target, id) => {
      const headerOffset = 76;
      const targetTop = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, targetTop), behavior: "instant" });
      history.pushState(null, "", `#${id}`);
      updateScrollspy();
    };

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const id = link.getAttribute("href").slice(1);
        const target = document.getElementById(id);
        if (!target || target.hidden) return;
        e.preventDefault();
        if (isTransitioning) return;

        if (prefersReducedMotion) {
          scrollToSection(target, id);
          return;
        }

        isTransitioning = true;

        const meta = sectionMeta[id] || { title: link.textContent.trim(), hook: "Local Coffee Shop" };
        labelEl.textContent = meta.title;
        hookEl.textContent = meta.hook;
        overlay.classList.remove("is-active");
        void overlay.offsetWidth;
        overlay.classList.add("is-active");

        setTimeout(() => {
          scrollToSection(target, id);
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
      const visibleSections = sections.filter((sec) => !sec.hidden);
      if (!visibleSections.length) return;
      let currentId = visibleSections[0].id;
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
        currentId = visibleSections[visibleSections.length - 1].id;
      } else {
        for (const sec of visibleSections) {
          if (sec.getBoundingClientRect().top <= 120) {
            currentId = sec.id;
          }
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
    window.addEventListener("hashchange", updateScrollspy);
    updateScrollspy();
  }
});
