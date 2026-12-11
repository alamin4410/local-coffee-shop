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
      } catch (err) {
        showFeedback(feedback, err.message || "Something went wrong. Please try again.", true);
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }

  // Customer Reviews Carousel: 6 built-in Bengali reviews + approved API reviews
  const reviewsList = document.getElementById("reviews-list");
  if (reviewsList) {
    const defaultReviews = [
      { name: "Tanvir Ahmed", rating: 5, comment: "The espresso and butter croissants are consistently fresh. My favorite morning spot in town." },
      { name: "Nusrat Jahan", rating: 5, comment: "Warm, cozy atmosphere and genuinely friendly service. The iced latte is a must-try." },
      { name: "Rafiqul Islam", rating: 5, comment: "Great place to relax with friends. Their cinnamon rolls are soft, warm, and never overly sweet." },
      { name: "Farhana Yasmin", rating: 4, comment: "Calm seating, clean interior, and rich cappuccino foam. Ideal for a quiet afternoon break." },
      { name: "Mahfuzur Rahman", rating: 5, comment: "Consistent quality every single visit. The chai latte and blueberry muffin pair wonderfully." },
      { name: "Sadia Afrin", rating: 5, comment: "Freshly baked pastries and aromatic coffee that make you feel right at home." }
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

        const stars = document.createElement("div");
        stars.className = "review-stars";
        stars.textContent = "★".repeat(rev.rating) + "☆".repeat(5 - rev.rating);

        const comment = document.createElement("p");
        comment.textContent = rev.comment;

        const author = document.createElement("strong");
        author.className = "review-author";
        author.textContent = `— ${rev.name}`;

        card.append(stars, comment, author);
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
      }, 1000);

      const carousel = reviewsList.closest(".reviews-carousel");
      if (carousel) {
        carousel.addEventListener("mouseenter", () => clearInterval(timer));
        carousel.addEventListener("mouseleave", () => {
          timer = setInterval(() => {
            currentIndex += 1;
            updateCarousel();
          }, 1000);
        });
      }
    }
  }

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
      } catch (err) {
        showFeedback(feedback, err.message || "Something went wrong. Please try again.", true);
      } finally {
        isSubmitting = false;
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  }
});
