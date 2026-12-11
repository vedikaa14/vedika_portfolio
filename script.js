const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-navigation");
const year = document.querySelector("#current-year");
const contactForm = document.querySelector(".contact-form");
const contactPopup = document.querySelector("#contact-popup");

if (year) {
  year.textContent = new Date().getFullYear();
}

if (contactForm instanceof HTMLFormElement && contactPopup instanceof HTMLElement) {
  const popupMessage = contactPopup.querySelector("strong");
  const popupDescription = contactPopup.querySelector("p");
  const popupIcon = contactPopup.querySelector(".form-popup-icon");
  const popupClose = contactPopup.querySelector("button");
  const submitButton = contactForm.querySelector('button[type="submit"]');
  const replyToField = contactForm.querySelector('input[name="_replyto"]');
  const senderEmailField = contactForm.querySelector('input[name="email"]');
  let popupTimer = 0;
  let isSubmitting = false;

  const closePopup = () => {
    contactPopup.classList.remove("is-visible");
    contactPopup.setAttribute("aria-hidden", "true");
  };

  const showPopup = (success, message, description) => {
    window.clearTimeout(popupTimer);
    contactPopup.classList.toggle("is-error", !success);
    contactPopup.classList.add("is-visible");
    contactPopup.setAttribute("aria-hidden", "false");
    if (popupMessage) popupMessage.textContent = message;
    if (popupDescription) popupDescription.textContent = description;
    if (popupIcon) popupIcon.textContent = success ? "✓" : "!";
    popupTimer = window.setTimeout(closePopup, 5000);
  };

  popupClose?.addEventListener("click", closePopup);

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!(submitButton instanceof HTMLButtonElement) || isSubmitting) return;

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    if (replyToField instanceof HTMLInputElement && senderEmailField instanceof HTMLInputElement) {
      replyToField.value = senderEmailField.value.trim();
    }

    isSubmitting = true;
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";
    contactForm.setAttribute("aria-busy", "true");

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" },
      });
      const result = await response.json().catch(() => null);

      if (!response.ok || !result || (result.success !== true && result.success !== "true")) {
        throw new Error(
          result?.message || "The form service rejected the submission. Please try again."
        );
      }

      contactForm.reset();
      showPopup(
        true,
        "Message sent successfully",
        "Your message has been delivered to Vedika’s email."
      );
    } catch (error) {
      const description = error instanceof Error
        ? error.message
        : "Please try again or email Vedika directly.";
      showPopup(false, "Message not sent", description);
    } finally {
      isSubmitting = false;
      submitButton.disabled = false;
      submitButton.innerHTML = 'Send message <span aria-hidden="true">↗</span>';
      contactForm.removeAttribute("aria-busy");
    }
  });
}

if (menuToggle && navigation) {
  const closeMenu = () => {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
    navigation.classList.remove("is-open");
  };

  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    navigation.classList.toggle("is-open", !isOpen);
  });

  navigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      closeMenu();
    }
  });

  document.addEventListener("click", (event) => {
    if (event.target instanceof Node && !navigation.contains(event.target) && !menuToggle.contains(event.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menuToggle.focus();
    }
  });

  window.matchMedia("(min-width: 761px)").addEventListener("change", closeMenu);

  const navItems = Array.from(navigation.querySelectorAll('a[href^="#"]'))
    .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
    .filter((item) => item.section instanceof HTMLElement)
    .sort((a, b) => {
      if (!a.section || !b.section) return 0;
      return a.section.compareDocumentPosition(b.section) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
    });

  let activeFrame = 0;
  const updateActiveLink = () => {
    if (activeFrame) return;
    activeFrame = window.requestAnimationFrame(() => {
      activeFrame = 0;
      const marker = window.scrollY + window.innerHeight * 0.36;
      let activeItem = null;

      navItems.forEach((item) => {
        if (item.section && item.section.getBoundingClientRect().top + window.scrollY <= marker) {
          activeItem = item;
        }
      });

      navItems.forEach(({ link }) => {
        const isActive = activeItem?.link === link;
        link.classList.toggle("is-active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  };

  window.addEventListener("scroll", updateActiveLink, { passive: true });
  window.addEventListener("resize", updateActiveLink);
  updateActiveLink();
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (!prefersReducedMotion && "IntersectionObserver" in window) {
  const revealTargets = document.querySelectorAll(
    ".hero-art, .certification-card, .project-card, .skill-group, .resource-card, .about-copy, .about-details, .contact-section"
  );
  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -36px 0px" }
  );

  document.documentElement.classList.add("has-motion");
  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
}
