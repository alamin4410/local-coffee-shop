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
      const firstCard = reviewsList.querySelector(".review-card");
      if (!firstCard) return;
      const visible = getVisibleCount();
      const maxIndex = Math.max(0, totalItems - visible);
      if (currentIndex > maxIndex) currentIndex = 0;
      if (currentIndex < 0) currentIndex = maxIndex;
      const stepPx = firstCard.getBoundingClientRect().width + 16;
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

  initReviewsCarousel();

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
  };

  let isSwapping = false;
  const navigateInstant = async (targetFile, scrollPos = "top") => {
    if (isSwapping) return;
    isSwapping = true;
    try {
      let html = pageCache.get(targetFile);
      if (!html) {
        const res = await fetch(targetFile);
        if (!res.ok) {
          window.location.href = targetFile;
          return;
        }
        html = await res.text();
        pageCache.set(targetFile, html);
      }

      const doc = new DOMParser().parseFromString(html, "text/html");
      const newMain = doc.querySelector("main");
      const oldMain = document.querySelector("main");
      if (!newMain || !oldMain) {
        window.location.href = targetFile;
        return;
      }

      oldMain.classList.add("is-fading");
      await new Promise((r) => setTimeout(r, 150));

      newMain.classList.add("is-fading");
      oldMain.replaceWith(newMain);
      document.title = doc.title;
      history.pushState({ file: targetFile }, "", targetFile);

      requestAnimationFrame(() => {
        newMain.classList.remove("is-fading");
      });

      if (navLinks) {
        navLinks.querySelectorAll("a").forEach((a) => {
          const href = normalizePage(a.getAttribute("href"));
          if (href === targetFile) {
            a.setAttribute("aria-current", "page");
          } else {
            a.removeAttribute("aria-current");
          }
        });
      }

      if (scrollPos === "bottom") {
        window.scrollTo({ top: document.documentElement.scrollHeight - window.innerHeight, behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, behavior: "instant" });
      }

      initPageFeatures();
    } finally {
      setTimeout(() => {
        isSwapping = false;
      }, 600);
    }
  };

  if (navLinks) {
    navLinks.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", (e) => {
        const href = a.getAttribute("href");
        if (href && pageOrder.includes(normalizePage(href))) {
          e.preventDefault();
          navigateInstant(normalizePage(href), "top");
        }
      });
    });
  }

  window.addEventListener("popstate", () => {
    navigateInstant(normalizePage(window.location.pathname), "top");
  });

  const atBottom = () =>
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 5;
  const atTop = () => window.scrollY <= 5;

  window.addEventListener(
    "wheel",
    (e) => {
      if (isSwapping) return;
      const idx = pageOrder.indexOf(normalizePage(window.location.pathname));
      if (e.deltaY > 20 && atBottom() && idx < pageOrder.length - 1) {
        navigateInstant(pageOrder[idx + 1], "top");
      } else if (e.deltaY < -20 && atTop() && idx > 0) {
        navigateInstant(pageOrder[idx - 1], "bottom");
      }
    },
    { passive: true }
  );

  let touchStartY = 0;
  window.addEventListener("touchstart", (e) => { touchStartY = e.touches[0].clientY; }, { passive: true });
  window.addEventListener(
    "touchend",
    (e) => {
      if (isSwapping) return;
      const deltaY = touchStartY - e.changedTouches[0].clientY;
      const idx = pageOrder.indexOf(normalizePage(window.location.pathname));
      if (deltaY > 50 && atBottom() && idx < pageOrder.length - 1) {
        navigateInstant(pageOrder[idx + 1], "top");
      } else if (deltaY < -50 && atTop() && idx > 0) {
        navigateInstant(pageOrder[idx - 1], "bottom");
      }
    },
    { passive: true }
  );
});
