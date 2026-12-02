document.addEventListener("DOMContentLoaded", () => {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  initMobileNav();
  const updateGliders = initSlidingGliders();
  initChefSpotlight(updateGliders);
  initMenuFiltering(updateGliders);
  initScrollEffects();
  initLightbox();
  initTastingAndShortlist();
  initReservationPage();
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

function initSlidingGliders() {
  const containers = Array.from(document.querySelectorAll(".sliding-tabs"));

  const positionGlider = (container) => {
    const glider = container.querySelector(".tab-glider");
    const activeTab = container.querySelector(".is-active");
    if (!glider || !activeTab) return;

    glider.style.width = `${activeTab.offsetWidth}px`;
    glider.style.height = `${activeTab.offsetHeight}px`;
    glider.style.transform = `translate(${activeTab.offsetLeft}px, ${activeTab.offsetTop}px)`;
  };

  const updateAll = () => {
    containers.forEach(positionGlider);
    document.documentElement.classList.add("js-glider-ready");
  };
  window.addEventListener("resize", updateAll);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(updateAll);
  }
  updateAll();

  return updateAll;
}

function initChefSpotlight(updateGliders) {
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

      updateGliders?.();
    });
  });
}

function initTastingAndShortlist() {
  const toggleBtn = document.getElementById("toggle-tasting");
  const drawer = document.getElementById("tasting-drawer");
  const reserveTastingBtn = document.getElementById("reserve-tasting-btn");
  const shortlistButtons = Array.from(document.querySelectorAll("[data-shortlist-dish]"));
  const banner = document.getElementById("shortlist-banner");
  const countEl = document.getElementById("shortlist-count");
  const itemsEl = document.getElementById("shortlist-items");
  const shortlistReserveBtn = document.getElementById("shortlist-reserve-btn");
  const shortlistClearBtn = document.getElementById("shortlist-clear-btn");

  if (!toggleBtn && !shortlistButtons.length) return;

  const shortlist = new Set();

  toggleBtn?.addEventListener("click", () => {
    if (!drawer) return;
    const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
    drawer.hidden = isExpanded;
    toggleBtn.setAttribute("aria-expanded", String(!isExpanded));
  });

  const syncShortlistUI = () => {
    shortlistButtons.forEach((btn) => {
      const dish = btn.getAttribute("data-shortlist-dish") || "";
      const added = shortlist.has(dish);
      btn.classList.toggle("is-added", added);
      btn.setAttribute("aria-pressed", String(added));
      if (btn.classList.contains("mini-shortlist")) {
        btn.textContent = added ? "✓ Added" : "+ Pre-Order";
      } else {
        btn.textContent = added ? "✓ In Evening Notes" : "+ Add to Evening Notes";
      }
    });

    if (banner && countEl && itemsEl) {
      banner.hidden = shortlist.size === 0;
      countEl.textContent = `${shortlist.size} ${shortlist.size === 1 ? "dish" : "dishes"} selected for your evening`;
      itemsEl.textContent = Array.from(shortlist).join(" · ");
    }
  };

  shortlistButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const dish = btn.getAttribute("data-shortlist-dish") || "";
      if (!dish) return;
      if (shortlist.has(dish)) {
        shortlist.delete(dish);
      } else {
        shortlist.add(dish);
      }
      syncShortlistUI();
    });
  });

  shortlistClearBtn?.addEventListener("click", () => {
    shortlist.clear();
    syncShortlistUI();
  });

  shortlistReserveBtn?.addEventListener("click", () => {
    const prefill = shortlist.size ? `Pre-order request: ${Array.from(shortlist).join(", ")}` : "";
    const target = prefill ? `reserve.html?notes=${encodeURIComponent(prefill)}` : "reserve.html";
    window.location.href = target;
  });

  reserveTastingBtn?.addEventListener("click", () => {
    const tastingNote = "5-Course Coastal Tasting Menu (₹6,800 per guest)";
    window.location.href = `reserve.html?notes=${encodeURIComponent(tastingNote)}`;
  });
}

function initMenuFiltering(updateGliders) {
  const categoryTabs = document.querySelectorAll(".menu-tab");
  const filterPills = document.querySelectorAll(".filter-pill");
  const searchInput = document.getElementById("menu-search-input");
  const menuItems = document.querySelectorAll(".menu-item");
  const emptyState = document.getElementById("menu-empty");
  const resetBtn = document.getElementById("reset-menu-filters");

  let activeCategory = "all";
  let activeFilter = "all";
  let searchQuery = "";

  const applyFilters = () => {
    let visibleCount = 0;
    const query = searchQuery.trim().toLowerCase();

    menuItems.forEach((item) => {
      const itemCategory = item.getAttribute("data-category") || "";
      const itemTags = (item.getAttribute("data-tags") || "").split(/\s+/).filter(Boolean);
      const itemText = item.textContent ? item.textContent.toLowerCase() : "";

      const matchesCategory = activeCategory === "all" || itemCategory === activeCategory;
      const matchesFilter = activeFilter === "all" || itemTags.includes(activeFilter);
      const matchesQuery = !query || itemText.includes(query);
      const show = matchesCategory && matchesFilter && matchesQuery;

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
    updateGliders?.();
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

  searchInput?.addEventListener("input", () => {
    searchQuery = searchInput.value || "";
    applyFilters();
  });

  resetBtn?.addEventListener("click", () => {
    searchQuery = "";
    if (searchInput) searchInput.value = "";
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
      searchQuery = "";
      if (searchInput) searchInput.value = "";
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
  const parallaxEls = Array.from(document.querySelectorAll("[data-parallax]"));
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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

  const progressEl = document.getElementById("scroll-progress");

  const updateScrollProgress = () => {
    if (!progressEl) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    progressEl.style.setProperty("--scroll-progress", ratio.toFixed(4));
  };

  let parallaxTicking = false;
  const updateParallax = () => {
    parallaxTicking = false;
    if (prefersReducedMotion || window.innerWidth <= 980) {
      parallaxEls.forEach((el) => el.style.setProperty("--parallax-y", "0px"));
      return;
    }
    const viewportMid = window.innerHeight * 0.5;
    parallaxEls.forEach((el) => {
      const speed = Number(el.getAttribute("data-parallax") || 0.04);
      const rect = el.getBoundingClientRect();
      const offset = Math.max(-22, Math.min(22, (viewportMid - (rect.top + rect.height * 0.5)) * speed));
      el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
    });
  };

  const onScroll = () => {
    revealVisibleNow();
    updateActiveNavOnScroll();
    updateScrollProgress();
    if (!parallaxTicking) {
      parallaxTicking = true;
      window.requestAnimationFrame(updateParallax);
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  window.addEventListener("hashchange", () => window.setTimeout(revealVisibleNow, 60));
  updateActiveNavOnScroll();
  updateScrollProgress();
  updateParallax();
}

const dialogCloseTimers = new WeakMap();

function openAnimatedOverlay(el) {
  const prevTimer = dialogCloseTimers.get(el);
  if (prevTimer) {
    window.clearTimeout(prevTimer);
    dialogCloseTimers.delete(el);
  }
  el.hidden = false;
  document.body.style.overflow = "hidden";
  // Force style flush so opacity:0 -> .is-open transitions reliably on every open
  void el.offsetWidth;
  el.classList.add("is-open");
}

function closeAnimatedOverlay(el, onClosed) {
  if (el.hidden) return;
  el.classList.remove("is-open");
  document.body.style.overflow = "";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    el.hidden = true;
    onClosed?.();
    return;
  }
  const timer = window.setTimeout(() => {
    el.hidden = true;
    dialogCloseTimers.delete(el);
    onClosed?.();
  }, 240);
  dialogCloseTimers.set(el, timer);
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
    closeAnimatedOverlay(lightbox, () => {
      lightboxImg.src = "";
      if (lastTrigger instanceof HTMLElement) {
        lastTrigger.focus();
      }
      lastTrigger = null;
    });
  };

  zoomableImages.forEach((img) => {
    img.setAttribute("tabindex", "0");
    img.setAttribute("role", "button");

    const openImage = () => {
      lastTrigger = img;
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.getAttribute("data-lightbox") || img.alt;
      openAnimatedOverlay(lightbox);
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

function initReservationPage() {
  const modeButtons = Array.from(document.querySelectorAll("[data-booking-mode]"));
  const standardGroup = document.getElementById("svg-standard-group");
  const privateGroup = document.getElementById("svg-private-group");
  const tooltipEl = document.getElementById("floorplan-tooltip");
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
  const statusEyebrowEl = document.getElementById("booked-status-eyebrow");
  const refCodeEl = document.getElementById("booked-ref-code");
  const summaryEl = document.getElementById("booked-summary");
  const bookedNoteEl = document.getElementById("booked-note");
  const downloadPdfBtn = document.getElementById("download-pdf-btn");
  const mailtoEl = document.getElementById("booked-mailto");
  const bookAnotherBtn = document.getElementById("book-another");
  const submitBtn = document.getElementById("reserve-submit-btn");

  // Manage Booking Drawer elements
  const manageDrawer = document.getElementById("manage-drawer");
  const openManageBtns = [document.getElementById("hero-manage-btn")].filter(Boolean);
  const closeManageBtn = document.getElementById("close-manage-drawer");
  const manageForm = document.getElementById("manage-lookup-form");
  const manageRefInput = document.getElementById("manage-ref-input");
  const recentRefsWrap = document.getElementById("recent-refs");
  const recentRefsList = document.getElementById("recent-refs-list");
  const manageFeedback = document.getElementById("manage-feedback");
  const manageResult = document.getElementById("manage-result");
  const manageStatusPill = document.getElementById("manage-status-pill");
  const manageResultRef = document.getElementById("manage-result-ref");
  const manageSummary = document.getElementById("manage-summary");
  const manageDownloadPdfBtn = document.getElementById("manage-download-pdf");
  const manageCancelBtn = document.getElementById("manage-cancel-booking");

  if (!form || !formView || !confirmedView) return;

  const STORAGE_KEY = "vai_avanti_reservations_v1";
  const RECORDS_KEY = "vai_avanti_booking_records_v1";
  const IDB_NAME = "VaiAvantiStore";
  const IDB_STORE = "kv";
  const baseOccupancy = {
    "5:30 PM": ["M2"],
    "7:00 PM": ["W2", "M2"],
    "8:30 PM": ["W1", "M4"],
    "9:45 PM": ["C1"],
  };

  const readCookieJson = (key) => {
    try {
      const prefix = `${encodeURIComponent(key)}=`;
      const hit = document.cookie.split("; ").find((part) => part.startsWith(prefix));
      if (!hit) return {};
      const parsed = JSON.parse(decodeURIComponent(hit.slice(prefix.length)));
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch {
      return {};
    }
  };

  const writeCookieJson = (key, data) => {
    try {
      const entries = Object.entries(data || {});
      let subset = data;
      // Keep the newest entries if serialized payload exceeds cookie size limit
      for (let start = 0; start <= entries.length; start += 1) {
        const candidate = start === 0 ? subset : Object.fromEntries(entries.slice(start));
        const encoded = encodeURIComponent(JSON.stringify(candidate));
        if (encoded.length < 3500) {
          document.cookie = `${encodeURIComponent(key)}=${encoded}; path=/; max-age=2592000; SameSite=Lax`;
          return;
        }
      }
    } catch {
      // Ignore cookie write errors (e.g., restricted environments)
    }
  };

  const openIdb = () =>
    new Promise((resolve) => {
      if (!("indexedDB" in window)) {
        resolve(null);
        return;
      }
      try {
        const req = window.indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            db.createObjectStore(IDB_STORE);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });

  const idbGet = async (key) => {
    const db = await openIdb();
    if (!db) return null;
    return new Promise((resolve) => {
      try {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(key);
        req.onsuccess = () => resolve(req.result && typeof req.result === "object" ? req.result : null);
        req.onerror = () => resolve(null);
        tx.oncomplete = () => db.close();
        tx.onabort = () => db.close();
      } catch {
        db.close();
        resolve(null);
      }
    });
  };

  const idbSet = async (key, value) => {
    const db = await openIdb();
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, "readwrite");
      tx.objectStore(IDB_STORE).put(value, key);
      tx.oncomplete = () => db.close();
      tx.onabort = () => db.close();
      tx.onerror = () => db.close();
    } catch {
      db.close();
    }
  };

  const readJsonStorage = (key) => {
    let fromLs = {};
    try {
      const raw = window.localStorage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") fromLs = parsed;
      }
    } catch {
      // Fall back to cookie
    }
    const fromCookie = readCookieJson(key);
    return { ...fromCookie, ...fromLs };
  };

  const writeJsonStorage = (key, data) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(data));
    } catch {
      // Ignore localStorage quota / private-mode restrictions
    }
    writeCookieJson(key, data);
    idbSet(key, data);
  };

  let persistedOccupancy = readJsonStorage(STORAGE_KEY);
  let bookingRecords = readJsonStorage(RECORDS_KEY);
  const remoteSlotCache = new Map();
  const dateSlotReservations = new Map();

  let bookingMode = "standard";
  let selectedTableId = "W1";
  let lastBookedPayload = null;
  let activeManagedRef = "";
  let drawerTrigger = null;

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

  const syncFromStorage = () => {
    persistedOccupancy = { ...readJsonStorage(STORAGE_KEY), ...persistedOccupancy };
    bookingRecords = { ...readJsonStorage(RECORDS_KEY), ...bookingRecords };
  };

  const getTakenSet = (isoDate, slot) => {
    const key = `${isoDate}|${slot}`;
    const saved = Array.isArray(readJsonStorage(STORAGE_KEY)[key])
      ? readJsonStorage(STORAGE_KEY)[key]
      : Array.isArray(persistedOccupancy[key])
      ? persistedOccupancy[key]
      : [];
    const remote = remoteSlotCache.get(key) || [];
    const localMem = dateSlotReservations.get(key) ? Array.from(dateSlotReservations.get(key)) : [];
    const merged = new Set([...(baseOccupancy[slot] || []), ...saved, ...remote, ...localMem]);
    dateSlotReservations.set(key, merged);
    return merged;
  };

  const persistTableBooking = (booking) => {
    syncFromStorage();
    const key = `${booking.date}|${booking.time}`;
    const taken = getTakenSet(booking.date, booking.time);
    taken.add(booking.tableId);
    persistedOccupancy[key] = Array.from(taken);
    writeJsonStorage(STORAGE_KEY, persistedOccupancy);

    bookingRecords[booking.reference] = { ...booking, status: "Confirmed" };
    writeJsonStorage(RECORDS_KEY, bookingRecords);
  };

  const releaseTableBooking = (booking) => {
    syncFromStorage();
    const key = `${booking.date}|${booking.time}`;
    const taken = getTakenSet(booking.date, booking.time);
    taken.delete(booking.tableId);
    if (remoteSlotCache.has(key)) {
      remoteSlotCache.set(
        key,
        remoteSlotCache.get(key).filter((id) => id !== booking.tableId)
      );
    }
    persistedOccupancy[key] = Array.from(taken);
    writeJsonStorage(STORAGE_KEY, persistedOccupancy);

    if (bookingRecords[booking.reference]) {
      bookingRecords[booking.reference].status = "Cancelled";
      writeJsonStorage(RECORDS_KEY, bookingRecords);
    }
  };

  // Hydrate from IndexedDB & refresh live slot availability from Cloudflare KV/D1 if bound
  (async () => {
    const [idbOcc, idbRec] = await Promise.all([idbGet(STORAGE_KEY), idbGet(RECORDS_KEY)]);
    let changed = false;
    if (idbOcc) {
      persistedOccupancy = { ...idbOcc, ...persistedOccupancy };
      changed = true;
    }
    if (idbRec) {
      bookingRecords = { ...idbRec, ...bookingRecords };
      changed = true;
    }
    if (changed) {
      renderFloorPlan();
      renderRecentRefs();
    }
  })();

  window.addEventListener("storage", () => {
    persistedOccupancy = readJsonStorage(STORAGE_KEY);
    bookingRecords = readJsonStorage(RECORDS_KEY);
    dateSlotReservations.clear();
    renderFloorPlan();
    renderRecentRefs();
  });

  if (dateInput) {
    const defaultDate = new Date();
    const minIso = formatIsoDate(defaultDate);
    if (defaultDate.getDay() === 1) {
      defaultDate.setDate(defaultDate.getDate() + 1);
    }
    dateInput.min = minIso;
    dateInput.value = formatIsoDate(defaultDate);
  }

  const getActiveTables = () =>
    tableNodes.filter((el) =>
      bookingMode === "private"
        ? el.getAttribute("data-table-id") === "P1"
        : el.getAttribute("data-table-id") !== "P1"
    );

  const getSelectedNode = () =>
    getActiveTables().find((el) => el.getAttribute("data-table-id") === selectedTableId);

  const syncSelectOptionsForMode = () => {
    if (guestsSelect) {
      guestsSelect.textContent = "";
      const min = bookingMode === "private" ? 7 : 1;
      const max = bookingMode === "private" ? 14 : 6;
      const def = bookingMode === "private" ? 10 : 2;
      for (let count = min; count <= max; count += 1) {
        const opt = document.createElement("option");
        opt.value = String(count);
        opt.textContent = `${count} ${count === 1 ? "Guest" : "Guests"}`;
        if (count === def) opt.selected = true;
        guestsSelect.appendChild(opt);
      }
    }

    if (zoneSelect) {
      zoneSelect.textContent = "";
      const zones =
        bookingMode === "private"
          ? ["Private Coastal Alcove"]
          : ["Sea-Facing Window", "Main Dining Room", "Chef's Counter"];
      zones.forEach((z) => {
        const opt = document.createElement("option");
        opt.value = z;
        opt.textContent = z;
        zoneSelect.appendChild(opt);
      });
    }
  };

  const isValidIsoDate = (isoDate) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate || "")) return false;
    const [y, m, d] = isoDate.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
  };

  const isPastDate = (isoDate) => {
    if (!isValidIsoDate(isoDate)) return false;
    const todayIso = formatIsoDate(new Date());
    return isoDate < todayIso;
  };

  const updateValidationHint = () => {
    if (!warningEl) return;
    const dateVal = dateInput ? dateInput.value : "";
    const node = getSelectedNode();

    if (!isValidIsoDate(dateVal)) {
      warningEl.hidden = false;
      warningEl.textContent = "Please select a valid reservation date.";
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

    if (isPastDate(dateVal)) {
      warningEl.hidden = false;
      warningEl.textContent = "Please choose today or a future date.";
      if (submitBtn) submitBtn.disabled = true;
      return;
    }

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
    const activeTables = getActiveTables();

    if (standardGroup) standardGroup.classList.toggle("is-dimmed-wing", bookingMode === "private");
    if (privateGroup) privateGroup.classList.toggle("is-dimmed-wing", bookingMode !== "private");

    if (!selectedTableId || takenSet.has(selectedTableId) || !getSelectedNode()) {
      const firstAvail = activeTables.find(
        (el) => !takenSet.has(el.getAttribute("data-table-id") || "")
      );
      selectedTableId = firstAvail ? firstAvail.getAttribute("data-table-id") || "" : "";
    }

    tableNodes.forEach((el) => {
      const id = el.getAttribute("data-table-id") || "";
      const zone = el.getAttribute("data-zone") || "";
      const seats = el.getAttribute("data-seats") || "2";
      const isTaken = takenSet.has(id);
      const isActiveWing = bookingMode === "private" ? id === "P1" : id !== "P1";
      const isSelected = !isTaken && isActiveWing && id === selectedTableId;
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
        const ambiance = node.getAttribute("data-ambiance") || "";
        const strong = document.createElement("strong");
        strong.textContent = idLabel(selectedTableId);
        readoutEl.append("Selected: ", strong, ` · ${zone} (Up to ${seats} guests)`);
        if (tooltipEl && ambiance) {
          tooltipEl.textContent = `${idLabel(selectedTableId)} · ${ambiance}`;
        }
        if (zoneSelect && zoneSelect.value !== zone) {
          zoneSelect.value = zone;
        }
      } else {
        readoutEl.textContent =
          bookingMode === "private"
            ? "The Private Coastal Alcove is already booked for this time slot."
            : "All tables are currently booked for this slot. Please try another time.";
      }
    }

    updateValidationHint();
  };

  const idLabel = (id) => (id === "P1" ? "Private Alcove P1" : `Table ${id}`);

  const setBookingMode = (mode, preferredTableId = "") => {
    bookingMode = mode === "private" ? "private" : "standard";
    selectedTableId = preferredTableId || (bookingMode === "private" ? "P1" : "W1");
    modeButtons.forEach((btn) => {
      const active = btn.getAttribute("data-booking-mode") === bookingMode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });
    syncSelectOptionsForMode();
    renderFloorPlan();
  };

  modeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      setBookingMode(btn.getAttribute("data-booking-mode") || "standard");
    });
  });

  // Hover & focus ambiance preview below SVG floor plan
  tableNodes.forEach((el) => {
    const selectTable = () => {
      if (el.classList.contains("is-taken")) return;
      const clickedId = el.getAttribute("data-table-id") || "";
      if (clickedId === "P1" && bookingMode !== "private") {
        setBookingMode("private", "P1");
        return;
      }
      if (clickedId !== "P1" && bookingMode === "private") {
        setBookingMode("standard", clickedId);
        return;
      }
      selectedTableId = clickedId;
      renderFloorPlan();
    };

    const showTooltip = () => {
      if (!tooltipEl) return;
      const id = el.getAttribute("data-table-id") || "";
      const ambiance = el.getAttribute("data-ambiance") || "";
      const taken = el.classList.contains("is-taken");
      tooltipEl.textContent = taken ? `${idLabel(id)} · Already Booked` : `${idLabel(id)} · ${ambiance}`;
    };

    const hideTooltip = () => {
      if (!tooltipEl) return;
      const node = getSelectedNode();
      const ambiance = node?.getAttribute("data-ambiance") || "";
      tooltipEl.textContent = ambiance
        ? `${idLabel(selectedTableId)} · ${ambiance}`
        : "Hover or tap any table to preview its view";
    };

    el.addEventListener("click", selectTable);
    el.addEventListener("mouseenter", showTooltip);
    el.addEventListener("focus", showTooltip);
    el.addEventListener("mouseleave", hideTooltip);
    el.addEventListener("blur", hideTooltip);
    el.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectTable();
      }
    });
  });

  dateInput?.addEventListener("change", () => {
    renderFloorPlan();
    syncRemoteSlotOccupancy();
  });
  timeSelect?.addEventListener("change", () => {
    renderFloorPlan();
    syncRemoteSlotOccupancy();
  });
  guestsSelect?.addEventListener("change", updateValidationHint);

  zoneSelect?.addEventListener("change", () => {
    const dateVal = dateInput ? dateInput.value : "";
    const slot = timeSelect ? timeSelect.value : "7:00 PM";
    const takenSet = getTakenSet(dateVal, slot);
    const partySize = guestsSelect ? Number(guestsSelect.value) : 2;
    const zone = zoneSelect.value;
    const activeTables = getActiveTables();

    const match =
      activeTables.find(
        (el) =>
          el.getAttribute("data-zone") === zone &&
          !takenSet.has(el.getAttribute("data-table-id") || "") &&
          Number(el.getAttribute("data-seats") || 2) >= partySize
      ) ||
      activeTables.find(
        (el) =>
          el.getAttribute("data-zone") === zone &&
          !takenSet.has(el.getAttribute("data-table-id") || "")
      );

    if (match) {
      selectedTableId = match.getAttribute("data-table-id") || selectedTableId;
      renderFloorPlan();
    } else {
      const currentNode = getSelectedNode();
      if (currentNode) {
        zoneSelect.value = currentNode.getAttribute("data-zone") || zoneSelect.value;
      }
      if (warningEl) {
        warningEl.hidden = false;
        warningEl.textContent = `All ${zone} tables are currently booked for ${slot}. Please pick another zone or time.`;
      }
    }
  });

  // Initialize from URL query parameters (?mode=private&notes=...)
  const params = new URLSearchParams(window.location.search);
  const initialMode = params.get("mode") === "private" ? "private" : "standard";
  const initialNotes = params.get("notes") || "";
  setBookingMode(initialMode);
  if (initialNotes && notesInput) {
    notesInput.value = initialNotes;
  }

  const sanitizePdfText = (value) =>
    String(value || "")
      .replace(/₹/g, "Rs. ")
      .replace(/[—–]/g, "-")
      .replace(/[•·]/g, "|")
      .replace(/[’‘]/g, "'")
      .replace(/[“”]/g, '"')
      .replace(/[^\x20-\x7E]/g, " ")
      .replace(/\\/g, "\\\\")
      .replace(/\(/g, "\\(")
      .replace(/\)/g, "\\)");

  const wrapPlainLines = (text, maxChars) => {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    const lines = [];
    let current = words[0];
    for (let i = 1; i < words.length; i += 1) {
      if (current.length + 1 + words[i].length <= maxChars) {
        current += ` ${words[i]}`;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
    return lines;
  };

  const truncatePdfField = (text, maxLen) => {
    const clean = String(text || "").trim();
    return clean.length > maxLen ? `${clean.slice(0, maxLen - 3).trimEnd()}...` : clean;
  };

  // Builds a single-page A4 branded PDF 1.4 confirmation with booking details and Terms & Conditions
  const buildReservationPdfBlob = (booking) => {
    const cmds = [];
    const drawText = (font, size, x, y, text, rgb = "0.169 0.051 0.051") => {
      cmds.push(`BT /${font} ${size} Tf ${rgb} rg 1 0 0 1 ${x} ${y} Tm (${sanitizePdfText(text)}) Tj ET`);
    };

    // Cream page canvas (#F9F1DE) + outer crimson frame (#9C2020)
    cmds.push("0.976 0.945 0.871 rg 0 0 595 842 re f");
    cmds.push("0.612 0.125 0.125 RG 1 w 24 24 547 794 re S");

    // Deep burgundy header banner (#5D1212) + inner cream hairline
    cmds.push("0.365 0.071 0.071 rg 24 694 547 124 re f");
    cmds.push("0.976 0.945 0.871 RG 0.7 w 32 702 531 108 re S");

    drawText("F1", 30, 48, 760, "Vai Avanti", "0.976 0.945 0.871");
    drawText("F4", 8.5, 48, 736, "MARINE DRIVE  |  SOUTH MUMBAI  |  FINE ITALIAN DINING", "0.976 0.945 0.871");
    drawText("F3", 8.5, 48, 718, "OFFICIAL TABLE RESERVATION CONFIRMATION", "0.94 0.86 0.76");

    // Reference badge on header right
    cmds.push("0.612 0.125 0.125 rg 0.976 0.945 0.871 RG 0.9 w 384 726 164 58 re B");
    drawText("F4", 8, 400, 764, "RESERVATION CONFIRMED", "0.976 0.945 0.871");
    drawText("F4", 12, 400, 742, `REF: ${booking.reference}`, "0.976 0.945 0.871");

    // Greeting
    drawText("F2", 16, 44, 662, `Dear ${truncatePdfField(booking.name, 40)},`, "0.612 0.125 0.125");
    drawText(
      "F3",
      10,
      44,
      642,
      "We are delighted to confirm your upcoming dining experience overlooking Marine Drive.",
      "0.361 0.161 0.161"
    );

    // Reservation Details Card (#FCF7EC with crimson border + 4pt accent bar)
    cmds.push("0.988 0.969 0.925 rg 0.612 0.125 0.125 RG 0.8 w 44 394 507 230 re B");
    cmds.push("0.612 0.125 0.125 rg 44 394 4 230 re f");

    const drawField = (x, yLabel, label, val) => {
      drawText("F4", 7.5, x, yLabel, label, "0.612 0.125 0.125");
      drawText("F4", 10.5, x, yLabel - 15, truncatePdfField(val, 34), "0.169 0.051 0.051");
    };

    drawField(64, 600, "BOOKING REFERENCE", booking.reference);
    drawField(308, 600, "STATUS", "Confirmed");

    drawField(64, 558, "DATE", booking.date);
    drawField(308, 558, "TIME SLOT", booking.time);

    drawField(
      64,
      516,
      "PARTY SIZE",
      `${booking.guests} ${booking.guests === 1 ? "Guest" : "Guests"}`
    );
    drawField(308, 516, "ASSIGNED SEATING", `${idLabel(booking.tableId)} (${booking.zone})`);

    drawField(64, 474, "GUEST NAME", booking.name);
    drawField(308, 474, "CONTACT", booking.contact);

    drawText("F4", 7.5, 64, 434, "OCCASION / PRE-ORDER NOTES", "0.612 0.125 0.125");
    const allNoteLines = wrapPlainLines(
      booking.notes || "None specified (standard a la carte service)",
      76
    );
    const noteLines = allNoteLines.slice(0, 2);
    if (allNoteLines.length > 2) {
      noteLines[1] = truncatePdfField(noteLines[1], 74);
    }
    noteLines.forEach((line, idx) => {
      drawText("F3", 9.8, 64, 419 - idx * 13, line, "0.169 0.051 0.051");
    });

    // Arrival & Concierge Strip (#F2E6CC)
    cmds.push("0.949 0.902 0.800 rg 0.612 0.125 0.125 RG 0.6 w 44 316 507 62 re B");
    drawText("F4", 7.5, 58, 360, "LOCATION", "0.612 0.125 0.125");
    drawText("F3", 8.5, 58, 346, "Marine Drive, South Mumbai", "0.169 0.051 0.051");
    drawText("F3", 8.5, 58, 333, "Mumbai, Maharashtra 400020", "0.361 0.161 0.161");

    drawText("F4", 7.5, 224, 360, "DINING HOURS", "0.612 0.125 0.125");
    drawText("F3", 8.5, 224, 346, "Tue-Thu: 5:00 PM - 10:30 PM", "0.169 0.051 0.051");
    drawText("F3", 8.5, 224, 333, "Fri-Sun: 12:30 PM - 11:30 PM", "0.361 0.161 0.161");

    drawText("F4", 7.5, 390, 360, "CONCIERGE", "0.612 0.125 0.125");
    drawText("F3", 8.5, 390, 346, "+91 22 5550 1428", "0.169 0.051 0.051");
    drawText("F3", 8.5, 390, 333, "reservations@vaiavanti.example", "0.361 0.161 0.161");

    // Terms & Conditions at bottom
    cmds.push("0.612 0.125 0.125 RG 0.8 w 44 294 m 551 294 l S");
    drawText("F4", 9.5, 44, 276, "TERMS & CONDITIONS", "0.612 0.125 0.125");

    const terms = [
      "1. Table Hold: Reserved tables are held for 15 minutes past the booking time. Kindly call our concierge if delayed.",
      "2. Modifications & Cancellations: Please inform us at least 4 hours prior (24 hours for Private Alcove & Blue Lobster pre-orders).",
      "3. Rare Delicacies: Wild Blue Lobster (Linguine all'astice) and tasting pre-orders remain subject to daily coastal catch availability.",
      "4. Operating Schedule: Vai Avanti is open Tuesday through Sunday and remains closed on Mondays.",
      "5. Dress Code & Seating: Smart Elegant attire is requested. Requested table locations are honoured wherever operationally possible.",
      "6. Valet & Arrival: Complimentary valet parking is provided at the Marine Drive entrance; please present this pass upon arrival.",
    ];

    let cursorY = 256;
    terms.forEach((clause) => {
      const wrapped = wrapPlainLines(clause, 102);
      wrapped.forEach((line) => {
        drawText("F3", 8.4, 44, cursorY, line, "0.26 0.11 0.11");
        cursorY -= 11.5;
      });
      cursorY -= 5;
    });

    // Page footer
    cmds.push("0.612 0.125 0.125 RG 0.5 w 44 52 m 551 52 l S");
    drawText(
      "F1",
      11,
      44,
      36,
      "Vai Avanti  -  Marine Drive, South Mumbai  -  We look forward to welcoming you.",
      "0.612 0.125 0.125"
    );

    const stream = cmds.join("\n");
    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R /F4 7 0 R >> >> /Contents 8 0 R >>\nendobj\n",
      "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-BoldItalic /Encoding /WinAnsiEncoding >>\nendobj\n",
      "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
      "6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
      "7 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
      `8 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
    ];

    let pdf = "%PDF-1.4\n";
    const offsets = [0];
    objects.forEach((obj) => {
      offsets.push(pdf.length);
      pdf += obj;
    });

    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += "0000000000 65535 f \n";
    for (let i = 1; i <= objects.length; i += 1) {
      pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return new Blob([pdf], { type: "application/pdf" });
  };

  const downloadReservationPdf = (booking) => {
    const blob = buildReservationPdfBlob(booking);
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Vai-Avanti-${booking.reference}.pdf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  downloadPdfBtn?.addEventListener("click", () => {
    if (lastBookedPayload) {
      downloadReservationPdf(lastBookedPayload);
    }
  });

  const renderBookingSummary = (dlEl, booking) => {
    if (!dlEl) return;
    dlEl.textContent = "";
    const rows = [
      ["Guest", booking.name],
      ["Seating", `${idLabel(booking.tableId)} (${booking.zone})`],
      ["Date & Time", `${booking.date} at ${booking.time}`],
      ["Party Size", `${booking.guests} ${booking.guests === 1 ? "Guest" : "Guests"}`],
      ["Contact", booking.contact],
    ];
    if (booking.notes) rows.push(["Notes", booking.notes]);

    rows.forEach(([label, value]) => {
      const wrapper = document.createElement("div");
      const dt = document.createElement("dt");
      const dd = document.createElement("dd");
      dt.textContent = label;
      dd.textContent = value;
      wrapper.append(dt, dd);
      dlEl.appendChild(wrapper);
    });
  };

  const normalizeLookupRef = (raw) => {
    const cleaned = String(raw || "")
      .trim()
      .toUpperCase()
      .replace(/^REF:\s*/i, "")
      .replace(/\s+/g, "");
    const year = new Date().getFullYear();
    if (/^\d{4}$/.test(cleaned)) return `VA-${year}-${cleaned}`;
    if (/^VA\d{8}$/.test(cleaned)) return `VA-${cleaned.slice(2, 6)}-${cleaned.slice(-4)}`;
    return cleaned;
  };

  const findLocalRecord = (rawQuery) => {
    syncFromStorage();
    const rawTrim = String(rawQuery || "").trim();
    if (!rawTrim) return null;

    const normalizedRef = normalizeLookupRef(rawTrim);
    if (bookingRecords[normalizedRef]) {
      return bookingRecords[normalizedRef];
    }

    const lower = rawTrim.toLowerCase();
    const digitsOnly = rawTrim.replace(/\D/g, "");
    const allRecords = Object.values(bookingRecords).reverse();
    return (
      allRecords.find((rec) => {
        const nameMatch = String(rec?.name || "").toLowerCase().includes(lower);
        const contactMatch = String(rec?.contact || "").toLowerCase().includes(lower);
        const phoneDigitsMatch =
          digitsOnly.length >= 6 && String(rec?.contact || "").replace(/\D/g, "").includes(digitsOnly);
        return nameMatch || contactMatch || phoneDigitsMatch;
      }) || null
    );
  };

  // Manage Booking Drawer logic
  const renderRecentRefs = () => {
    if (!recentRefsWrap || !recentRefsList) return;
    syncFromStorage();
    const refs = Object.keys(bookingRecords).reverse().slice(0, 6);
    recentRefsList.textContent = "";
    recentRefsWrap.hidden = refs.length === 0;

    refs.forEach((ref) => {
      const rec = bookingRecords[ref];
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "ref-chip";
      chip.textContent = rec?.status === "Cancelled" ? `${ref} (Cancelled)` : ref;
      chip.addEventListener("click", () => {
        if (manageRefInput) manageRefInput.value = ref;
        lookupBooking(ref);
      });
      recentRefsList.appendChild(chip);
    });
  };

  const showManagedRecord = (record) => {
    activeManagedRef = record.reference;
    if (manageFeedback) manageFeedback.hidden = true;
    if (manageResult) manageResult.hidden = false;
    if (manageResultRef) manageResultRef.textContent = record.reference;
    if (manageStatusPill) {
      manageStatusPill.textContent = record.status || "Confirmed";
    }
    if (manageCancelBtn) {
      manageCancelBtn.hidden = record.status === "Cancelled";
    }
    if (manageDownloadPdfBtn) {
      manageDownloadPdfBtn.hidden = record.status === "Cancelled";
    }
    renderBookingSummary(manageSummary, record);
  };

  const lookupBooking = async (rawQuery) => {
    const query = String(rawQuery || "").trim();
    if (!manageFeedback || !manageResult) return;
    if (!query) {
      manageResult.hidden = true;
      manageFeedback.hidden = false;
      manageFeedback.textContent = "Please enter your booking reference, name, or phone number.";
      return;
    }

    let record = findLocalRecord(query);

    // If not found locally, query server (/api/reserve?ref=...) in case KV/D1 persistence is active
    if (!record) {
      const normalizedRef = normalizeLookupRef(query);
      manageFeedback.hidden = false;
      manageFeedback.textContent = "Searching reservation...";
      manageResult.hidden = true;
      try {
        const resp = await fetch(`/api/reserve?ref=${encodeURIComponent(normalizedRef)}`);
        if (resp.ok) {
          const data = await resp.json();
          if (data?.found && data?.booking) {
            record = data.booking;
            bookingRecords[record.reference] = record;
            writeJsonStorage(RECORDS_KEY, bookingRecords);
            renderRecentRefs();
          }
        }
      } catch {
        // Offline or plain static host
      }
    }

    if (!record) {
      activeManagedRef = "";
      manageResult.hidden = true;
      manageFeedback.hidden = false;
      manageFeedback.textContent = `No reservation found for "${query}". Double-check your VA-2026-XXXX code or name.`;
      return;
    }

    showManagedRecord(record);
  };

  const syncRemoteSlotOccupancy = async () => {
    const dateVal = dateInput ? dateInput.value : "";
    const slot = timeSelect ? timeSelect.value : "7:00 PM";
    if (!dateVal || !slot) return;
    try {
      const resp = await fetch(
        `/api/reserve?date=${encodeURIComponent(dateVal)}&time=${encodeURIComponent(slot)}`
      );
      if (!resp.ok) return;
      const data = await resp.json();
      if (data?.persisted && Array.isArray(data.taken)) {
        remoteSlotCache.set(`${dateVal}|${slot}`, data.taken);
        renderFloorPlan();
      }
    } catch {
      // Plain static host without Functions
    }
  };

  const openManageDrawer = () => {
    if (!manageDrawer) return;
    drawerTrigger = document.activeElement;
    renderRecentRefs();
    if (lastBookedPayload && manageRefInput && activeManagedRef !== lastBookedPayload.reference) {
      manageRefInput.value = lastBookedPayload.reference;
      lookupBooking(lastBookedPayload.reference);
    }
    openAnimatedOverlay(manageDrawer);
    closeManageBtn?.focus();
  };

  const closeManageDrawer = () => {
    if (!manageDrawer) return;
    closeAnimatedOverlay(manageDrawer, () => {
      if (drawerTrigger instanceof HTMLElement) {
        drawerTrigger.focus();
      }
    });
  };

  openManageBtns.forEach((btn) => btn.addEventListener("click", openManageDrawer));
  closeManageBtn?.addEventListener("click", closeManageDrawer);
  manageDrawer?.addEventListener("click", (event) => {
    if (event.target === manageDrawer) closeManageDrawer();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && manageDrawer && !manageDrawer.hidden) {
      closeManageDrawer();
    }
  });

  manageForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    lookupBooking(manageRefInput?.value || "");
  });

  manageDownloadPdfBtn?.addEventListener("click", () => {
    const rec = bookingRecords[activeManagedRef];
    if (rec) downloadReservationPdf(rec);
  });

  manageCancelBtn?.addEventListener("click", async () => {
    const rec = bookingRecords[activeManagedRef];
    if (!rec || rec.status === "Cancelled") return;
    try {
      await fetch(`/api/reserve?ref=${encodeURIComponent(activeManagedRef)}`, { method: "DELETE" });
    } catch {
      // Static fallback
    }
    releaseTableBooking(rec);
    renderFloorPlan();
    renderRecentRefs();
    lookupBooking(activeManagedRef);
    if (manageFeedback) {
      manageFeedback.hidden = false;
      manageFeedback.textContent = `Reservation ${activeManagedRef} cancelled and ${idLabel(rec.tableId)} is now available again.`;
    }
  });

  if (window.location.hash === "#manage") {
    openManageDrawer();
  }
  syncRemoteSlotOccupancy();

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const node = getSelectedNode();
    const dateVal = dateInput?.value || "";
    if (!node || !isValidIsoDate(dateVal) || isPastDate(dateVal) || isMonday(dateVal)) {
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

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = "Confirming Table...";
    }

    let refCode = `VA-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    let deliveredByApi = false;

    try {
      const resp = await fetch("/api/reserve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: guestName,
          contact: contactVal,
          date: dateVal,
          time: slot,
          guests: partySize,
          tableId: selectedTableId,
          zone,
          notes: notesVal,
        }),
      });
      if (resp.ok) {
        const data = await resp.json();
        if (data?.reference) refCode = data.reference;
        deliveredByApi = Boolean(data?.emailSent);
      } else if (resp.status === 400 || resp.status === 409) {
        const errData = await resp.json().catch(() => ({}));
        if (resp.status === 409) {
          syncRemoteSlotOccupancy();
        }
        if (warningEl) {
          warningEl.hidden = false;
          warningEl.textContent = errData?.error || "Please check your reservation details.";
        }
        return;
      }
    } catch {
      // Static hosting without Cloudflare Function falls back seamlessly to local persistence + mailto
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = "Confirm Table Booking";
      }
    }

    lastBookedPayload = {
      reference: refCode,
      name: guestName,
      contact: contactVal,
      date: dateVal,
      time: slot,
      guests: partySize,
      tableId: selectedTableId,
      zone,
      notes: notesVal,
    };

    persistTableBooking(lastBookedPayload);

    if (refCodeEl) refCodeEl.textContent = refCode;
    if (statusEyebrowEl) {
      statusEyebrowEl.textContent = deliveredByApi
        ? "Confirmed & Sent to Concierge"
        : "Reservation Confirmed";
    }
    if (bookedNoteEl) {
      bookedNoteEl.textContent = deliveredByApi
        ? "Your table reservation has been logged with our Marine Drive concierge desk. Download your one-page PDF pass below."
        : "Your table selection is saved in this browser for your selected date and time. Download your one-page PDF confirmation or email a copy to our concierge.";
    }

    renderBookingSummary(summaryEl, lastBookedPayload);

    if (mailtoEl) {
      const subject = encodeURIComponent(`Vai Avanti Table Reservation (${refCode})`);
      const body = encodeURIComponent(
        `Reservation Reference: ${refCode}\n` +
          `Guest: ${guestName}\n` +
          `Contact: ${contactVal}\n` +
          `Date: ${dateVal}\n` +
          `Time: ${slot}\n` +
          `Party Size: ${partySize}\n` +
          `Preferred Seating: ${idLabel(selectedTableId)} (${zone})\n` +
          (notesVal ? `Notes: ${notesVal}\n` : "")
      );
      mailtoEl.href = `mailto:reservations@vaiavanti.example?subject=${subject}&body=${body}`;
    }

    formView.hidden = true;
    confirmedView.hidden = false;
    confirmedView.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  bookAnotherBtn?.addEventListener("click", () => {
    formView.hidden = false;
    confirmedView.hidden = true;
    renderFloorPlan();
    formView.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}
