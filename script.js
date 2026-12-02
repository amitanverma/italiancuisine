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

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const activeName = entry.target.getAttribute("data-section");
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("data-nav-section") === activeName);
        });
      });
    },
    { rootMargin: "-35% 0px -50% 0px" }
  );

  sectionEls.forEach((sec) => navObserver.observe(sec));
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
  const tableNodes = Array.from(document.querySelectorAll(".table-node"));
  const readoutEl = document.getElementById("selected-table-readout");
  const warningEl = document.getElementById("table-capacity-warning");
  const refCodeEl = document.getElementById("booked-ref-code");
  const summaryEl = document.getElementById("booked-summary");
  const mailtoEl = document.getElementById("booked-mailto");
  const bookAnotherBtn = document.getElementById("book-another");

  if (!modal || !form || !formView || !confirmedView) return;

  // Baseline slot occupancy plus bookings made during this session
  const slotReservations = {
    "5:30 PM": new Set(["M2"]),
    "7:00 PM": new Set(["W2", "M2"]),
    "8:30 PM": new Set(["W1", "M4"]),
    "9:45 PM": new Set(["C1"]),
  };

  let selectedTableId = "W1";
  let lastFocused = null;

  if (dateInput) {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const isoToday = `${yyyy}-${mm}-${dd}`;
    dateInput.min = isoToday;
    dateInput.value = isoToday;
  }

  const getSelectedNode = () =>
    tableNodes.find((btn) => btn.getAttribute("data-table-id") === selectedTableId);

  const updateCapacityHint = () => {
    const node = getSelectedNode();
    if (!warningEl || !node || !guestsSelect) return;

    const partySize = Number(guestsSelect.value);
    const seats = Number(node.getAttribute("data-seats") || 2);
    if (partySize > seats) {
      warningEl.hidden = false;
      warningEl.textContent = `Table ${selectedTableId} seats up to ${seats}. Please select a larger table (e.g., W3, M1, M2, or M4) for ${partySize} guests.`;
    } else {
      warningEl.hidden = true;
      warningEl.textContent = "";
    }
  };

  const renderFloorPlan = () => {
    const slot = timeSelect ? timeSelect.value : "7:00 PM";
    const takenSet = slotReservations[slot] || new Set();

    // Ensure selectedTableId is valid and available in the current slot
    if (!selectedTableId || takenSet.has(selectedTableId)) {
      const firstAvail = tableNodes.find(
        (btn) => !takenSet.has(btn.getAttribute("data-table-id") || "")
      );
      selectedTableId = firstAvail ? firstAvail.getAttribute("data-table-id") || "" : "";
    }

    tableNodes.forEach((btn) => {
      const id = btn.getAttribute("data-table-id") || "";
      const isTaken = takenSet.has(id);
      const isSelected = !isTaken && id === selectedTableId;
      btn.disabled = isTaken;
      btn.classList.toggle("is-selected", isSelected);
      btn.setAttribute("aria-pressed", String(isSelected));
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

    updateCapacityHint();
  };

  tableNodes.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (btn.disabled) return;
      selectedTableId = btn.getAttribute("data-table-id") || "";
      renderFloorPlan();
    });
  });

  timeSelect?.addEventListener("change", renderFloorPlan);
  guestsSelect?.addEventListener("change", updateCapacityHint);

  zoneSelect?.addEventListener("change", () => {
    const slot = timeSelect ? timeSelect.value : "7:00 PM";
    const takenSet = slotReservations[slot] || new Set();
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
    closeBtn?.focus();
  };

  const closeModal = () => {
    if (modal.hidden) return;
    modal.hidden = true;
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
    if (!node) return;

    const partySize = Number(guestsSelect?.value || 2);
    const seats = Number(node.getAttribute("data-seats") || 2);
    if (partySize > seats) {
      updateCapacityHint();
      return;
    }

    const slot = timeSelect?.value || "7:00 PM";
    const zone = node.getAttribute("data-zone") || zoneSelect?.value || "Main Dining Room";
    const dateVal = dateInput?.value || "";
    const guestName = (nameInput?.value || "").trim();
    const contactVal = (contactInput?.value || "").trim();
    const notesVal = (notesInput?.value || "").trim();

    if (!slotReservations[slot]) {
      slotReservations[slot] = new Set();
    }
    slotReservations[slot].add(selectedTableId);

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
