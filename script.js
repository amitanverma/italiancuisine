document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  initMobileNav();
  initChefSpotlight();
  initMenuFiltering();
  initScrollEffects();
  initLightbox();
  initReservationModal();
});

function initMobileNav() {
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  if (!navToggle || !primaryNav) return;

  const closeMenu = () => {
    primaryNav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  };

  navToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  primaryNav.querySelectorAll("a, button").forEach((item) => {
    item.addEventListener("click", closeMenu);
  });
}

function initChefSpotlight() {
  const tabs = document.querySelectorAll("[data-chef-tab]");
  const panels = document.querySelectorAll("[data-chef-panel]");
  if (!tabs.length || !panels.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.getAttribute("data-chef-tab");

      tabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      });

      panels.forEach((panel) => {
        const matches = panel.getAttribute("data-chef-panel") === target;
        panel.classList.toggle("is-active", matches);
        panel.hidden = !matches;
      });
    });
  });
}

function initMenuFiltering() {
  const categoryTabs = document.querySelectorAll(".menu-tab");
  const filterPills = document.querySelectorAll(".filter-pill");
  const menuItems = document.querySelectorAll(".menu-item");
  const emptyState = document.getElementById("menu-empty");
  const resetBtn = document.getElementById("reset-menu-filters");

  let activeCategory = "all";
  let activeFilter = "all";

  const applyFilters = () => {
    let visibleCount = 0;

    menuItems.forEach((item) => {
      const itemCategory = item.getAttribute("data-category") || "";
      const itemTags = (item.getAttribute("data-tags") || "").split(/\s+/).filter(Boolean);
      const matchesCategory = activeCategory === "all" || itemCategory === activeCategory;
      const matchesFilter = activeFilter === "all" || itemTags.includes(activeFilter);
      const show = matchesCategory && matchesFilter;

      item.hidden = !show;
      if (show) visibleCount += 1;
    });

    if (emptyState) {
      emptyState.hidden = visibleCount > 0;
    }
  };

  const setCategory = (category) => {
    activeCategory = category;
    categoryTabs.forEach((btn) => {
      const isActive = btn.getAttribute("data-category") === category;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
    applyFilters();
  };

  const setFilter = (filter) => {
    activeFilter = filter;
    filterPills.forEach((pill) => {
      const isActive = pill.getAttribute("data-filter") === filter;
      pill.classList.toggle("is-active", isActive);
      pill.setAttribute("aria-pressed", String(isActive));
    });
    applyFilters();
  };

  categoryTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setCategory(tab.getAttribute("data-category") || "all");
    });
  });

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      setFilter(pill.getAttribute("data-filter") || "all");
    });
  });

  resetBtn?.addEventListener("click", () => {
    setCategory("all");
    setFilter("all");
  });

  // Signature Dish "View in Menu" jump links
  document.querySelectorAll("[data-jump-dish]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const targetCategory = link.getAttribute("data-jump-category") || "primi";
      const targetDishId = link.getAttribute("data-jump-dish");
      if (!targetDishId) return;

      event.preventDefault();
      setFilter("all");
      setCategory(targetCategory);

      const dishEl = document.getElementById(targetDishId);
      if (dishEl) {
        dishEl.scrollIntoView({ behavior: "smooth", block: "center" });
        menuItems.forEach((el) => el.classList.remove("is-highlighted"));
        dishEl.classList.add("is-highlighted");
        window.setTimeout(() => dishEl.classList.remove("is-highlighted"), 2400);
      }
    });
  });

  applyFilters();
}

function initScrollEffects() {
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  const sectionEls = document.querySelectorAll("section[data-section]");
  const navLinks = document.querySelectorAll("a[data-nav-section]");

  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const revealVisibleNow = () => {
    const triggerBottom = (window.innerHeight || document.documentElement.clientHeight) + 120;
    revealEls.forEach((el) => {
      if (el.classList.contains("is-visible")) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= triggerBottom) {
        el.classList.add("is-visible");
      }
    });
  };

  // Reveal elements already above or near the viewport before enabling CSS hiding
  revealVisibleNow();
  document.documentElement.classList.add("js-reveal");

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 120) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.01, rootMargin: "120px 0px 120px 0px" }
  );

  revealEls.forEach((el) => {
    if (!el.classList.contains("is-visible")) {
      revealObserver.observe(el);
    }
  });

  window.addEventListener("scroll", revealVisibleNow, { passive: true });
  window.addEventListener("hashchange", () => window.setTimeout(revealVisibleNow, 60));

  const setActiveNav = (activeName) => {
    navLinks.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("data-nav-section") === activeName);
    });
  };

  const updateActiveNavOnScroll = () => {
    if (window.scrollY < 160) {
      setActiveNav("");
      return;
    }
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
      setActiveNav("visit");
      return;
    }

    const marker = window.innerHeight * 0.38;
    let current = "";
    sectionEls.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= marker && rect.bottom >= marker * 0.5) {
        current = sec.getAttribute("data-section") || "";
      }
    });
    if (current) setActiveNav(current);
  };

  window.addEventListener("scroll", updateActiveNavOnScroll, { passive: true });
  updateActiveNavOnScroll();
}

function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.querySelector(".lightbox-close");
  const zoomableImages = document.querySelectorAll("img[data-lightbox]");
  if (!lightbox || !lightboxImg || !lightboxCaption) return;

  let lastTrigger = null;

  const closeLightbox = () => {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    lightboxImg.src = "";
    document.body.style.overflow = "";
    if (lastTrigger instanceof HTMLElement) {
      lastTrigger.focus();
    }
    lastTrigger = null;
  };

  zoomableImages.forEach((img) => {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");

    const openImage = () => {
      lastTrigger = img;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.getAttribute("data-lightbox") || img.alt;
      lightbox.hidden = false;
      document.body.style.overflow = "hidden";
      if (lightboxClose instanceof HTMLElement) {
        lightboxClose.focus();
      }
    };

    img.addEventListener("click", openImage);
    img.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openImage();
      }
    });
  });

  lightboxClose?.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeLightbox();
  });
}

function initReservationModal() {
  const modal = document.getElementById("reserve-modal");
  const closeBtn = document.getElementById("close-reserve");
  const openTriggers = document.querySelectorAll("[data-open-reserve]");
  const formView = document.getElementById("reserve-form-view");
  const confirmedView = document.getElementById("reserve-confirmed-view");
  const form = document.getElementById("reserve-form");
  const dateInput = document.getElementById("res-date");
  const timeSelect = document.getElementById("res-time");
  const guestsSelect = document.getElementById("res-guests");
  const zoneSelect = document.getElementById("res-zone");
  const nameInput = document.getElementById("res-name");
  const contactInput = document.getElementById("res-contact");
  const notesInput = document.getElementById("res-notes");
  const tableNodes = Array.from(document.querySelectorAll(".svg-table"));
  const readoutEl = document.getElementById("selected-table-readout");
  const warningEl = document.getElementById("table-capacity-warning");
  const refCodeEl = document.getElementById("booked-ref-code");
  const summaryEl = document.getElementById("booked-summary");
  const mailtoEl = document.getElementById("booked-mailto");
  const bookAnotherBtn = document.getElementById("book-another");

  const submitBtn = form.querySelector('button[type="submit"]');

  if (!modal || !form || !formView || !confirmedView) return;

  // Baseline slot occupancy (per date + slot) plus bookings made during this session
  const baseOccupancy = {
    "5:30 PM": ["M2"],
    "7:00 PM": ["W2", "M2"],
    "8:30 PM": ["W1", "M4"],
    "9:45 PM": ["C1"],
  };
  const dateSlotReservations = new Map();

  let selectedTableId = "W1";
  let lastFocused = null;

  const formatIsoDate = (dateObj) => {
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, "0");
    const dd = String(dateObj.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  };

  const isMonday = (isoDate) => {
    if (!isoDate) return false;
    return new Date(`${isoDate}T00:00:00`).getDay() === 1;
  };

  const getTakenSet = (isoDate, slot) => {
    const key = `${isoDate}|${slot}`;
    if (!dateSlotReservations.has(key)) {
      dateSlotReservations.set(key, new Set(baseOccupancy[slot] || []));
    }
    return dateSlotReservations.get(key);
  };

  if (dateInput) {
    const defaultDate = new Date();
    const minIso = formatIsoDate(defaultDate);
    if (defaultDate.getDay() === 1) {
      defaultDate.setDate(defaultDate.getDate() + 1);
    }
    dateInput.min = minIso;
    dateInput.value = formatIsoDate(defaultDate);
  }

  const getSelectedNode = () =>
    tableNodes.find((btn) => btn.getAttribute("data-table-id") === selectedTableId);

  const updateValidationHint = () => {
    if (!warningEl) return;
    const dateVal = dateInput ? dateInput.value : "";
    const node = getSelectedNode();

    if (isMonday(dateVal)) {
      warningEl.hidden = false;
      warningEl.textContent = "We are closed on Mondays. Please choose Tuesday through Sunday.";
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    if (!node) {
      warningEl.hidden = true;
      warningEl.textContent = "";
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    const partySize = Number(guestsSelect ? guestsSelect.value : 2);
    const seats = Number(node.getAttribute("data-seats") || 2);
    if (partySize > seats) {
      warningEl.hidden = false;
      warningEl.textContent = `Table ${selectedTableId} seats up to ${seats}. Please select a larger table (e.g., W3, M1, M2, or M4) for ${partySize} guests.`;
      if (submitBtn) submitBtn.disabled = true;
    } else {
      warningEl.hidden = true;
      warningEl.textContent = "";
      if (submitBtn) submitBtn.disabled = false;
    }
  };

  const renderFloorPlan = () => {
    const dateVal = dateInput ? dateInput.value : "";
    const slot = timeSelect ? timeSelect.value : "7:00 PM";
    const takenSet = getTakenSet(dateVal, slot);

    // Ensure selectedTableId is valid and available in the current date/slot
    if (!selectedTableId || takenSet.has(selectedTableId)) {
      const firstAvail = tableNodes.find(
        (btn) => !takenSet.has(btn.getAttribute("data-table-id") || "")
      );
      selectedTableId = firstAvail ? firstAvail.getAttribute("data-table-id") || "" : "";
    }

    tableNodes.forEach((el) => {
      const id = el.getAttribute("data-table-id") || "";
      const zone = el.getAttribute("data-zone") || "";
      const seats = el.getAttribute("data-seats") || "2";
      const isTaken = takenSet.has(id);
      const isSelected = !isTaken && id === selectedTableId;
      el.classList.toggle("is-taken", isTaken);
      el.classList.toggle("is-selected", isSelected);
      el.setAttribute("aria-disabled", String(isTaken));
      el.setAttribute("aria-pressed", String(isSelected));
      el.setAttribute("tabindex", isTaken ? "-1" : "0");
      el.setAttribute(
        "aria-label",
        `Table ${id}, ${zone}, ${seats} seats, ${isTaken ? "Booked" : isSelected ? "Selected" : "Available"}`
      );
    });

    const node = getSelectedNode();
    if (readoutEl) {
      readoutEl.textContent = "";
      if (node) {
        const zone = node.getAttribute("data-zone") || "";
        const seats = node.getAttribute("data-seats") || "2";
        const strong = document.createElement("strong");
        strong.textContent = `Table ${selectedTableId}`;
        readoutEl.append("Selected: ", strong, ` · ${zone} (Up to ${seats} guests)`);
        if (zoneSelect && zoneSelect.value !== zone) {
          zoneSelect.value = zone;
        }
      } else {
        readoutEl.textContent = "All tables are currently booked for this slot. Please try another time.";
      }
    }

    updateValidationHint();
  };

  tableNodes.forEach((el) => {
    const selectTable = () => {
      if (el.classList.contains("is-taken")) return;
      selectedTableId = el.getAttribute("data-table-id") || "";
      renderFloorPlan();
    };

    el.addEventListener("click", selectTable);
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectTable();
      }
    });
  });

  dateInput?.addEventListener("change", renderFloorPlan);
  timeSelect?.addEventListener("change", renderFloorPlan);
  guestsSelect?.addEventListener("change", updateValidationHint);

  zoneSelect?.addEventListener("change", () => {
    const dateVal = dateInput ? dateInput.value : "";
    const slot = timeSelect ? timeSelect.value : "7:00 PM";
    const takenSet = getTakenSet(dateVal, slot);
    const partySize = guestsSelect ? Number(guestsSelect.value) : 2;
    const zone = zoneSelect.value;

    const match =
      tableNodes.find(
        (btn) =>
          btn.getAttribute("data-zone") === zone &&
          !takenSet.has(btn.getAttribute("data-table-id") || "") &&
          Number(btn.getAttribute("data-seats") || 2) >= partySize
      ) ||
      tableNodes.find(
        (btn) =>
          btn.getAttribute("data-zone") === zone &&
          !takenSet.has(btn.getAttribute("data-table-id") || "")
      );

    if (match) {
      selectedTableId = match.getAttribute("data-table-id") || selectedTableId;
      renderFloorPlan();
    }
  });

  const openModal = () => {
    lastFocused = document.activeElement;
    formView.hidden = false;
    confirmedView.hidden = true;
    renderFloorPlan();
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    closeBtn?.focus();
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
    document.body.style.overflow = "";
    if (lastFocused instanceof HTMLElement) {
      lastFocused.focus();
    }
  };

  openTriggers.forEach((trigger) => {
    trigger.addEventListener("click", openModal);
  });

  closeBtn?.addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const node = getSelectedNode();
    const dateVal = dateInput?.value || "";
    if (!node || isMonday(dateVal)) {
      updateValidationHint();
      return;
    }

    const partySize = Number(guestsSelect?.value || 2);
    const seats = Number(node.getAttribute("data-seats") || 2);
    if (partySize > seats) {
      updateValidationHint();
      return;
    }

    const guestName = (nameInput?.value || "").trim();
    const contactVal = (contactInput?.value || "").trim();
    if (!guestName || !contactVal) {
      if (warningEl) {
        warningEl.hidden = false;
        warningEl.textContent = "Please enter your name and phone number or email.";
      }
      return;
    }

    const slot = timeSelect?.value || "7:00 PM";
    const zone = node.getAttribute("data-zone") || zoneSelect?.value || "Main Dining Room";
    const notesVal = (notesInput?.value || "").trim();

    getTakenSet(dateVal, slot).add(selectedTableId);

    const refCode = `VA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    if (refCodeEl) refCodeEl.textContent = refCode;

    if (summaryEl) {
      summaryEl.textContent = "";
      const rows = [
        ["Guest", guestName],
        ["Table", `Table ${selectedTableId} (${zone})`],
        ["Date & Time", `${dateVal} at ${slot}`],
        ["Party Size", `${partySize} ${partySize === 1 ? "Guest" : "Guests"}`],
        ["Contact", contactVal],
      ];
      if (notesVal) rows.push(["Notes", notesVal]);

      rows.forEach(([label, value]) => {
        const wrapper = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = value;
        wrapper.append(dt, dd);
        summaryEl.appendChild(wrapper);
      });
    }

    if (mailtoEl) {
      const subject = encodeURIComponent(`Vai Avanti Table Reservation (${refCode})`);
      const body = encodeURIComponent(
        `Reservation Reference: ${refCode}\n` +
          `Guest: ${guestName}\n` +
          `Contact: ${contactVal}\n` +
          `Date: ${dateVal}\n` +
          `Time: ${slot}\n` +
          `Party Size: ${partySize}\n` +
          `Preferred Table: Table ${selectedTableId} (${zone})\n` +
          (notesVal ? `Notes: ${notesVal}\n` : "")
      );
      mailtoEl.href = `mailto:reservations@vaiavanti.example?subject=${subject}&body=${body}`;
    }

    formView.hidden = true;
    confirmedView.hidden = false;
  });

  bookAnotherBtn?.addEventListener("click", () => {
    formView.hidden = false;
    confirmedView.hidden = true;
    renderFloorPlan();
  });
}
