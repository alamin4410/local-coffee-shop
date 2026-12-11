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

  // Customer Reviews: load approved reviews + submit new review
  const reviewsList = document.getElementById("reviews-list");
  if (reviewsList) {
    fetch("/api/reviews")
      .then((res) => res.json())
      .then((data) => {
        if (!data.ok || !data.reviews.length) {
          reviewsList.innerHTML = '<p class="reviews-empty">No reviews published yet. Be the first to share your experience!</p>';
          return;
        }
        reviewsList.innerHTML = "";
        data.reviews.forEach((rev) => {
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
      })
      .catch(() => {
        reviewsList.innerHTML = '<p class="reviews-empty">Reviews will appear here once connected to the backend.</p>';
      });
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
