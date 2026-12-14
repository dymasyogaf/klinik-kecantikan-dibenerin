
    // =========================================================================
    // 1. MASTER CONFIGURATION & TREATMENT CATALOG DATA (Injected from src/data)
    // =========================================================================
    const CLINIC_CFG = window.CLINIC_CONFIG || {};
    const CLINIC_WA_NUMBER = CLINIC_CFG.clinicWaNumber || '';
    const TREATMENTS = Array.isArray(window.CLINIC_TREATMENTS) ? window.CLINIC_TREATMENTS : [];
    const DEFAULT_DOCTOR = (Array.isArray(window.CLINIC_DOCTORS) && window.CLINIC_DOCTORS[0]) || '';
    const STORAGE_KEY = `${(CLINIC_CFG.brandShort || 'clinic').toLowerCase().replace(/[^a-z0-9]+/g, '_')}_booking_state_v1`;

    const PACKAGE_TIERS = {
      1: { sessions: 1, discount: 0, label: '1x Sesi (Satuan)', shortLabel: '1x Satuan' },
      3: { sessions: 3, discount: 0.15, label: 'Paket 3x Sesi (Hemat 15%)', shortLabel: 'Paket 3x (-15%)' },
      5: { sessions: 5, discount: 0.22, label: 'Paket 5x Sesi (Hemat 22%)', shortLabel: 'Paket 5x (-22%)' }
    };

    // =========================================================================
    // 2. SHARED CROSS-PAGE APPLICATION STATE
    // =========================================================================
    const storedBooking = (() => {
      try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      } catch {
        return {};
      }
    })();

    const defaultTreatmentId = TREATMENTS[0] ? TREATMENTS[0].id : 'pico-laser';
    const bookingPrefix = CLINIC_CFG.bookingCodePrefix || 'AUR-2026';

    const appState = {
      currentPage: 'beranda',
      homeConcernTab: 'acne',
      catalogCategory: 'all',
      catalogPackageTier: 3,
      patientStatus: storedBooking.patientStatus === 'returning' ? 'returning' : 'new',
      selectedTreatments: (storedBooking.selectedTreatments && typeof storedBooking.selectedTreatments === 'object')
        ? storedBooking.selectedTreatments
        : { [defaultTreatmentId]: 3 },
      selectedDoctor: storedBooking.selectedDoctor || DEFAULT_DOCTOR,
      selectedTimeSlot: storedBooking.selectedTimeSlot || '13:30',
      bookingCode: storedBooking.bookingCode || `${bookingPrefix}-${Math.floor(100 + Math.random() * 900)}`
    };

    function saveBookingState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          selectedTreatments: appState.selectedTreatments,
          patientStatus: appState.patientStatus,
          selectedDoctor: appState.selectedDoctor,
          selectedTimeSlot: appState.selectedTimeSlot,
          bookingCode: appState.bookingCode
        }));
      } catch {
        /* storage can be unavailable in private browsing */
      }
    }

    function formatRupiah(amount) {
      return 'Rp ' + Math.round(amount).toLocaleString('id-ID');
    }

    function computeItemCost(singlePrice, tier) {
      const cfg = PACKAGE_TIERS[tier] || PACKAGE_TIERS[1];
      const normalTotal = singlePrice * cfg.sessions;
      const finalTotal = Math.round((normalTotal * (1 - cfg.discount)) / 1000) * 1000;
      const savings = normalTotal - finalTotal;
      const perVisit = Math.round(finalTotal / cfg.sessions);
      return { normalTotal, finalTotal, savings, perVisit, sessions: cfg.sessions, discount: cfg.discount };
    }

    // =========================================================================
    // 3. MULTI-PAGE NAVIGATION & DRAWER
    // =========================================================================
    function navigateTo(pageId) {
      const routes = { beranda: '/', layanan: '/layanan', estimasi: '/estimasi', dokter: '/dokter', reservasi: '/reservasi' };
      const target = routes[pageId] || '/';
      saveBookingState();
      if (location.pathname !== target) location.href = target;
      else { appState.currentPage = pageId; refreshAllViews(); }
    }

    function toggleMobileMenu() {
      const drawer = document.getElementById('mobile-nav-drawer');
      if (drawer) drawer.classList.toggle('hidden');
    }

    function closeMobileMenu() {
      const drawer = document.getElementById('mobile-nav-drawer');
      if (drawer) drawer.classList.add('hidden');
    }

    // =========================================================================
    // 4. TREATMENT SELECTION ACTIONS (CROSS-PAGE SYNC)
    // =========================================================================
    function toggleTreatmentSelection(treatmentId, preferredTier) {
      if (appState.selectedTreatments[treatmentId]) {
        delete appState.selectedTreatments[treatmentId];
      } else {
        appState.selectedTreatments[treatmentId] = preferredTier || appState.catalogPackageTier || 3;
      }
      refreshAllViews();
    }

    function setTreatmentTierInEstimator(treatmentId, tier) {
      appState.selectedTreatments[treatmentId] = Number(tier);
      refreshAllViews();
    }

    function quickBookTreatment(treatmentId, preferredTier) {
      if (!appState.selectedTreatments[treatmentId]) {
        appState.selectedTreatments[treatmentId] = preferredTier || appState.catalogPackageTier || 3;
      }
      navigateTo('reservasi');
    }

    function bookWithDoctor(doctorName) { location.href = '/reservasi?doctor=' + encodeURIComponent(doctorName); }

    function navigateToCatalogWithFilter(category, tier) { location.href = '/layanan?cat=' + encodeURIComponent(category || 'all') + '&tier=' + encodeURIComponent(tier || 3); }

    function getSelectedSummary() {
      const entries = Object.entries(appState.selectedTreatments);
      let normalTotal = 0;
      let finalTotal = 0;
      let totalSavings = 0;
      let totalDuration = 0;
      const items = [];

      entries.forEach(([id, tier]) => {
        const treatment = TREATMENTS.find((t) => t.id === id);
        if (!treatment) return;
        const cost = computeItemCost(treatment.singlePrice, tier);
        const mins = parseInt(treatment.duration, 10) || 45;
        normalTotal += cost.normalTotal;
        finalTotal += cost.finalTotal;
        totalSavings += cost.savings;
        totalDuration += mins;
        items.push({ treatment, tier, cost });
      });

      return { items, count: items.length, normalTotal, finalTotal, totalSavings, totalDuration };
    }

    function refreshAllViews() {
      saveBookingState();
      window.dispatchEvent(new CustomEvent('aurelia:state-change', { detail: appState }));
      renderHomeConcernGrid();
      renderCatalogGrid();
      renderEstimatorPage();
      renderReservationPage();
      syncGlobalCountersAndFloatBar();
    }

    function syncGlobalCountersAndFloatBar() {
      const summary = getSelectedSummary();
      const navCountEl = document.getElementById('nav-est-count');
      if (navCountEl) navCountEl.textContent = String(summary.count);

      const floatBar = document.getElementById('floating-est-bar');
      const floatCount = document.getElementById('float-bar-count');
      const floatSavings = document.getElementById('float-bar-savings');
      const floatTotal = document.getElementById('float-bar-total');

      if (!floatBar) return;

      const hideOnCurrentPage = appState.currentPage === 'estimasi' || appState.currentPage === 'reservasi';
      if (summary.count > 0 && !hideOnCurrentPage) {
        floatBar.classList.remove('hidden');
        if (floatCount) floatCount.textContent = `${summary.count} Treatment`;
        if (floatTotal) floatTotal.textContent = formatRupiah(summary.finalTotal);
        if (floatSavings) {
          if (summary.totalSavings > 0) {
            floatSavings.textContent = `Hemat ${formatRupiah(summary.totalSavings)}`;
            floatSavings.classList.remove('hidden');
          } else {
            floatSavings.classList.add('hidden');
          }
        }
      } else {
        floatBar.classList.add('hidden');
      }
    }

    // =========================================================================
    // 5. PAGE 1: BERANDA — SKIN CONCERN SWITCHER
    // =========================================================================
    function setHomeConcernTab(tabKey) {
      appState.homeConcernTab = tabKey;

      document.querySelectorAll('.home-concern-btn').forEach((btn) => {
        const isActive = btn.dataset.homeTab === tabKey;
        if (isActive) {
          btn.classList.add('bg-espresso', 'text-white', 'border-espresso', 'shadow-soft');
          btn.classList.remove('bg-white', 'text-espresso', 'border-hairline', 'hover:border-gold');
        } else {
          btn.classList.remove('bg-espresso', 'text-white', 'border-espresso', 'shadow-soft');
          btn.classList.add('bg-white', 'text-espresso', 'border-hairline', 'hover:border-gold');
        }
      });

      renderHomeConcernGrid();
    }

    function renderHomeConcernGrid() {
      const grid = document.getElementById('home-concern-grid');
      if (!grid) return;

      const filtered = TREATMENTS.filter((t) => t.homeConcerns.includes(appState.homeConcernTab)).slice(0, 3);

      grid.innerHTML = filtered.map((t) => {
        const pkg3 = computeItemCost(t.singlePrice, 3);
        const isSelected = Boolean(appState.selectedTreatments[t.id]);

        return `
          <article class="luxury-card bg-white rounded-2xl overflow-hidden border ${isSelected ? 'border-gold ring-2 ring-gold/25' : 'border-hairline'} flex flex-col justify-between">
            <div>
              <div class="relative aspect-[16/10] bg-champagne overflow-hidden">
                <img data-fallback="/image-fallback.svg"
                  src="${t.image}"
                  alt="${t.name}"
                  loading="lazy"
                  class="card-img w-full h-full object-cover object-center"
                />
                <div class="absolute inset-0 bg-gradient-to-t from-[#1E1815]/55 via-transparent to-transparent"></div>
                <span class="absolute top-3.5 left-3.5 text-[10px] font-bold uppercase tracking-wider text-white bg-[#1E1815]/75 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">${t.categoryLabel}</span>
                <span class="absolute bottom-3 left-3.5 text-[11px] font-medium text-white/95 bg-black/35 backdrop-blur-sm px-2.5 py-0.5 rounded-full">${t.duration} • ${t.downtime}</span>
              </div>

              <div class="p-6 pb-4 space-y-2.5">
                <h3 class="font-serif text-xl font-bold text-espresso leading-snug">${t.name}</h3>
                <p class="text-xs sm:text-sm text-cocoa leading-relaxed">${t.indication}</p>
              </div>
            </div>

            <div class="px-6 pb-6 pt-3 space-y-4">
              <div class="bg-ivory rounded-2xl p-3.5 border border-hairline flex items-end justify-between gap-2">
                <div>
                  <span class="text-[10.5px] text-cocoa block">1x Sesi Satuan</span>
                  <span class="text-sm font-bold text-espresso">${formatRupiah(t.singlePrice)}</span>
                </div>
                <div class="text-right">
                  <span class="text-[10px] font-bold text-emerald-800 bg-emerald-100/90 px-2 py-0.5 rounded-full">Paket 3x Hemat 15%</span>
                  <span class="text-base font-bold text-gold-dark block mt-0.5">${formatRupiah(pkg3.perVisit)}<span class="text-[11px] font-normal text-cocoa">/sesi</span></span>
                </div>
              </div>

              <div class="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onclick="openProcedureModal('${t.id}')"
                  class="px-3 py-2.5 rounded-full border border-hairline text-xs font-semibold text-espresso hover:bg-champagne transition"
                >
                  Detail
                </button>
                <button
                  type="button"
                  onclick="toggleTreatmentSelection('${t.id}', 3)"
                  class="btn-luxury px-3 py-2.5 rounded-full text-xs font-semibold ${isSelected ? 'bg-gold text-white hover:bg-gold-dark' : 'bg-[#1E1815] text-white hover:bg-gold-dark'}"
                >
                  ${isSelected ? '✓ Di Estimasi' : '+ Pilih Paket'}
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    // =========================================================================
    // 6. PAGE 2: LAYANAN & PAKET — CATALOG ENGINE
    // =========================================================================
    const skinMatcherState = {
      open: false,
      concern: 'all',
      downtime: 'any'
    };

    function matchesDowntimePref(treatment, pref) {
      if (pref === 'any') return true;
      const isZero = treatment.downtime.toLowerCase().includes('zero');
      return pref === 'zero' ? isZero : !isZero;
    }

    function matchesSkinMatcher(treatment) {
      const concernOk = skinMatcherState.concern === 'all' ||
        treatment.category === skinMatcherState.concern ||
        (treatment.homeConcerns && treatment.homeConcerns.includes(skinMatcherState.concern));
      const downtimeOk = matchesDowntimePref(treatment, skinMatcherState.downtime);
      return concernOk && downtimeOk;
    }

    function syncSkinMatcherButtons() {
      document.querySelectorAll('.matcher-concern-btn').forEach((btn) => {
        const active = btn.dataset.matchConcern === skinMatcherState.concern;
        btn.classList.toggle('bg-[#1E1815]', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('border-[#1E1815]', active);
        btn.classList.toggle('bg-ivory', !active);
        btn.classList.toggle('text-espresso', !active);
        btn.classList.toggle('border-hairline', !active);
      });
      document.querySelectorAll('.matcher-downtime-btn').forEach((btn) => {
        const active = btn.dataset.matchDowntime === skinMatcherState.downtime;
        btn.classList.toggle('bg-[#1E1815]', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('border-[#1E1815]', active);
        btn.classList.toggle('bg-ivory', !active);
        btn.classList.toggle('text-espresso', !active);
        btn.classList.toggle('border-hairline', !active);
      });
    }

    function toggleSkinMatcher() {
      const panel = document.getElementById('skin-matcher-panel');
      const btn = document.getElementById('skin-matcher-toggle-btn');
      if (!panel) return;
      skinMatcherState.open = !skinMatcherState.open;
      panel.classList.toggle('hidden', !skinMatcherState.open);
      if (btn) btn.setAttribute('aria-expanded', skinMatcherState.open ? 'true' : 'false');
      syncSkinMatcherButtons();
    }

    function setSkinMatcherConcern(concern) {
      skinMatcherState.concern = concern || 'all';
      syncSkinMatcherButtons();
      renderCatalogGrid(true);
    }

    function setSkinMatcherDowntime(downtime) {
      skinMatcherState.downtime = downtime || 'any';
      syncSkinMatcherButtons();
      renderCatalogGrid(true);
    }

    function resetSkinMatcher() {
      skinMatcherState.concern = 'all';
      skinMatcherState.downtime = 'any';
      syncSkinMatcherButtons();
      renderCatalogGrid(true);
    }

    function handleCatalogSearchInput() {
      const input = document.getElementById('catalog-search-input');
      const clearBtn = document.getElementById('catalog-search-clear');
      if (clearBtn && input) {
        const hasVal = input.value.trim().length > 0;
        clearBtn.classList.toggle('hidden', !hasVal);
        clearBtn.classList.toggle('flex', hasVal);
      }
      renderCatalogGrid(true);
    }

    function clearCatalogSearch() {
      const input = document.getElementById('catalog-search-input');
      if (input) input.value = '';
      handleCatalogSearchInput();
    }

    function focusCatalogSearch() {
      const input = document.getElementById('catalog-search-input');
      if (!input) return;
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => input.focus(), 260);
    }

    function animatePriceValue(el, fromVal, toVal, duration = 300) {
      if (!el) return;
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduceMotion || fromVal === toVal || !fromVal) {
        el.textContent = formatRupiah(toVal);
        el.dataset.numericPrice = String(toVal);
        return;
      }
      if (el._priceRaf) cancelAnimationFrame(el._priceRaf);
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        const current = Math.round(fromVal + (toVal - fromVal) * eased);
        el.textContent = formatRupiah(current);
        if (t < 1) {
          el._priceRaf = requestAnimationFrame(step);
        } else {
          el.textContent = formatRupiah(toVal);
          el.dataset.numericPrice = String(toVal);
          el._priceRaf = null;
        }
      };
      el._priceRaf = requestAnimationFrame(step);
    }

    function setCatalogPackageTier(tier) {
      appState.catalogPackageTier = Number(tier);

      const descEl = document.getElementById('catalog-pkg-desc');
      if (descEl) {
        if (appState.catalogPackageTier === 1) {
          descEl.textContent = 'Menampilkan tarif 1x Sesi Satuan — Cocok untuk percobaan perawatan pertama Anda.';
        } else if (appState.catalogPackageTier === 3) {
          descEl.textContent = 'Menampilkan Paket 3x Sesi (Hemat 15%) — Ideal untuk hasil progresif & penguncian harga promo.';
        } else {
          descEl.textContent = 'Menampilkan Paket 5x Sesi (Hemat 22%) — Nilai terbaik untuk transformasi kulit jangka panjang.';
        }
      }

      const tierIndex = appState.catalogPackageTier === 1 ? 0 : appState.catalogPackageTier === 3 ? 1 : 2;
      ['catalog-pkg-pill', 'catalog-sticky-pill'].forEach((pillId) => {
        const pill = document.getElementById(pillId);
        if (pill) {
          pill.style.transform = `translateX(${tierIndex * 100}%)`;
        }
      });

      document.querySelectorAll('.catalog-pkg-btn').forEach((btn) => {
        const btnTier = Number(btn.dataset.catalogPkg);
        const isActive = btnTier === appState.catalogPackageTier;
        btn.classList.toggle('text-white', isActive);
        btn.classList.toggle('text-espresso', !isActive);

        const sub = btn.querySelector('.pkg-sub');
        if (sub) {
          sub.classList.remove('text-gold-dark', 'text-emerald-700', 'text-[#DFC9A6]', 'text-emerald-300');
          if (btnTier === 3) {
            sub.classList.add(isActive ? 'text-[#DFC9A6]' : 'text-gold-dark');
          } else if (btnTier === 5) {
            sub.classList.add(isActive ? 'text-emerald-300' : 'text-emerald-700');
          }
        }
      });

      renderCatalogGrid(false, true);
    }

    function setCatalogCategory(catKey) {
      appState.catalogCategory = catKey;

      document.querySelectorAll('.catalog-cat-btn').forEach((btn) => {
        const isActive = btn.dataset.cat === catKey;
        if (isActive) {
          btn.classList.add('bg-[#1E1815]', 'text-white', 'border-[#1E1815]');
          btn.classList.remove('bg-white', 'text-espresso', 'border-hairline', 'hover:border-gold');
        } else {
          btn.classList.remove('bg-[#1E1815]', 'text-white', 'border-[#1E1815]');
          btn.classList.add('bg-white', 'text-espresso', 'border-hairline', 'hover:border-gold');
        }
      });

      renderCatalogGrid(true);
    }

    function updateCatalogCardsInPlace(filtered, tier, animatePrices) {
      const grid = document.getElementById('catalog-treatments-grid');
      if (!grid) return;

      filtered.forEach((t) => {
        const card = grid.querySelector(`[data-catalog-card="${t.id}"]`);
        if (!card) return;
        const cost = computeItemCost(t.singlePrice, tier);
        const isSelected = Boolean(appState.selectedTreatments[t.id]);
        const selectedTier = appState.selectedTreatments[t.id];

        card.classList.toggle('border-gold', isSelected);
        card.classList.toggle('ring-2', isSelected);
        card.classList.toggle('ring-gold/25', isSelected);
        card.classList.toggle('border-hairline', !isSelected);

        const tierLabelEl = card.querySelector('[data-price-tier-label]');
        if (tierLabelEl) tierLabelEl.textContent = PACKAGE_TIERS[tier].label;

        const totalEl = card.querySelector('[data-price-total]');
        if (totalEl) {
          const prevVal = Number(totalEl.dataset.numericPrice || cost.finalTotal);
          if (animatePrices) {
            animatePriceValue(totalEl, prevVal, cost.finalTotal);
          } else {
            totalEl.textContent = formatRupiah(cost.finalTotal);
            totalEl.dataset.numericPrice = String(cost.finalTotal);
          }
        }

        const normalEl = card.querySelector('[data-price-normal]');
        if (normalEl) {
          if (cost.savings > 0) {
            normalEl.textContent = formatRupiah(cost.normalTotal);
            normalEl.classList.remove('hidden');
          } else {
            normalEl.classList.add('hidden');
          }
        }

        const badgeWrap = card.querySelector('[data-price-badge-wrap]');
        if (badgeWrap) {
          badgeWrap.innerHTML = cost.savings > 0
            ? `<span class="inline-block text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-full ${animatePrices ? 'badge-pop' : ''}">Hemat ${formatRupiah(cost.savings)}</span>
               <p class="text-[11px] text-gold-dark font-semibold mt-0.5">${formatRupiah(cost.perVisit)} / sesi</p>`
            : `<span class="inline-block text-[11px] font-medium text-cocoa bg-champagne px-2.5 py-0.5 rounded-full">Harga Normal</span>`;
        }

        const selectBtn = card.querySelector('[data-select-btn]');
        if (selectBtn) {
          selectBtn.onclick = () => toggleTreatmentSelection(t.id, tier);
          selectBtn.textContent = isSelected ? `✓ Terpilih (${PACKAGE_TIERS[selectedTier].shortLabel})` : '+ Masuk Estimasi';
          selectBtn.className = `min-h-11 px-3 py-2.5 rounded-full text-xs font-semibold transition cursor-pointer ${isSelected ? 'bg-gold text-white hover:bg-gold-dark' : 'bg-champagne text-espresso hover:bg-gold-light/60'}`;
        }

        const bookBtn = card.querySelector('[data-book-btn]');
        if (bookBtn) {
          bookBtn.onclick = () => quickBookTreatment(t.id, tier);
        }
      });
    }

    function renderCatalogGrid(forceRebuild = false, animatePrices = false) {
      const grid = document.getElementById('catalog-treatments-grid');
      if (!grid) return;

      const searchEl = document.getElementById('catalog-search-input');
      const query = searchEl ? searchEl.value.trim().toLowerCase() : '';
      const tier = appState.catalogPackageTier;
      const matcherActive = skinMatcherState.concern !== 'all' || skinMatcherState.downtime !== 'any';

      const filtered = TREATMENTS.filter((t) => {
        const matchCat = appState.catalogCategory === 'all' || t.category === appState.catalogCategory;
        const matchQuery = !query ||
          t.name.toLowerCase().includes(query) ||
          t.indication.toLowerCase().includes(query) ||
          t.categoryLabel.toLowerCase().includes(query);
        const matchQuiz = !matcherActive || matchesSkinMatcher(t);
        return matchCat && matchQuery && matchQuiz;
      });

      const countEl = document.getElementById('catalog-result-count');
      if (countEl) {
        countEl.textContent = `Menampilkan ${filtered.length} dari ${TREATMENTS.length} layanan`;
      }

      if (filtered.length === 0) {
        grid.dataset.renderedIds = '';
        grid.innerHTML = `
          <div class="md:col-span-2 bg-white rounded-2xl p-8 sm:p-10 border border-hairline text-center space-y-3 catalog-card-enter">
            <p class="font-serif text-xl font-bold text-espresso">Layanan tidak ditemukan</p>
            <p class="text-xs sm:text-sm text-cocoa">Coba ubah kata kunci pencarian, kategori, atau reset filter Bantu Pilih Treatment.</p>
            <button type="button" onclick="clearCatalogSearch(); resetSkinMatcher(); setCatalogCategory('all');" class="px-5 py-2.5 rounded-full bg-champagne hover:bg-gold/25 text-xs font-semibold text-espresso transition cursor-pointer">
              Tampilkan Semua Layanan
            </button>
          </div>
        `;
        return;
      }

      const nextIdsKey = `${filtered.map((t) => t.id).join(',')}|${matcherActive ? 'm1' : 'm0'}`;
      if (!forceRebuild && grid.dataset.renderedIds === nextIdsKey) {
        updateCatalogCardsInPlace(filtered, tier, animatePrices);
        return;
      }

      grid.dataset.renderedIds = nextIdsKey;
      grid.innerHTML = filtered.map((t, idx) => {
        const cost = computeItemCost(t.singlePrice, tier);
        const isSelected = Boolean(appState.selectedTreatments[t.id]);
        const selectedTier = appState.selectedTreatments[t.id];

        return `
          <article
            data-catalog-card="${t.id}"
            style="animation-delay: ${Math.min(idx * 45, 270)}ms;"
            class="catalog-card-enter luxury-card bg-white rounded-2xl overflow-hidden border ${isSelected ? 'border-gold ring-2 ring-gold/25' : 'border-hairline'} flex flex-col justify-between"
          >
            <div>
              <!-- Compact horizontal media header on mobile, full 16:9 card header on tablet/desktop -->
              <div class="flex sm:block items-start gap-3.5 p-4 pb-2 sm:p-0">
                <button
                  type="button"
                  onclick="openProcedureModal('${t.id}')"
                  aria-label="Lihat detail ${t.name}"
                  class="relative w-24 h-24 sm:w-full sm:h-auto sm:aspect-[16/9] rounded-xl sm:rounded-none bg-champagne overflow-hidden shrink-0 cursor-pointer block text-left"
                >
                  <img data-fallback="/image-fallback.svg"
                    src="${t.image}"
                    alt="${t.name}"
                    loading="lazy"
                    class="card-img w-full h-full object-cover object-center"
                  />
                  <div class="hidden sm:block absolute inset-0 bg-gradient-to-t from-[#1E1815]/55 via-transparent to-transparent"></div>
                  <span class="hidden sm:inline-block absolute top-3.5 left-3.5 text-[10.5px] font-bold uppercase tracking-wider text-white bg-[#1E1815]/75 backdrop-blur-md px-3 py-1 rounded-full border border-white/15">${t.categoryLabel}</span>
                  ${matcherActive ? `<span class="hidden sm:inline-block absolute top-3.5 right-3.5 text-[10.5px] font-bold text-[#1E1815] bg-[#DFC9A6] px-2.5 py-1 rounded-full shadow-sm">✦ Paling Cocok</span>` : ''}
                  <div class="hidden sm:flex absolute bottom-3 left-3.5 items-center gap-2 text-[11px] font-medium text-white/95 bg-black/35 backdrop-blur-sm px-2.5 py-0.5 rounded-full">
                    <span>${t.duration}</span>
                    <span>•</span>
                    <span>${t.downtime}</span>
                  </div>
                </button>

                <div class="min-w-0 flex-1 sm:p-6 sm:pb-3 space-y-1.5 sm:space-y-2">
                  <div class="flex sm:hidden flex-wrap items-center gap-1.5">
                    <span class="text-[10px] font-bold uppercase tracking-wider text-gold-dark bg-gold-soft px-2 py-0.5 rounded-full">${t.categoryLabel}</span>
                    ${matcherActive ? `<span class="text-[10px] font-bold text-[#1E1815] bg-[#DFC9A6] px-2 py-0.5 rounded-full">✦ Cocok</span>` : ''}
                  </div>
                  <h3 onclick="openProcedureModal('${t.id}')" class="font-serif text-lg sm:text-2xl font-bold text-espresso leading-snug cursor-pointer hover:text-gold-dark transition">${t.name}</h3>
                  <p class="sm:hidden text-[11px] text-cocoa font-medium">${t.duration} • ${t.downtime}</p>
                  <p class="hidden sm:block text-xs sm:text-sm text-cocoa leading-relaxed">${t.indication}</p>
                </div>
              </div>

              <div class="px-4 pb-3 sm:hidden space-y-1.5">
                <p class="text-xs text-cocoa leading-relaxed line-clamp-2">${t.indication}</p>
              </div>
            </div>

            <div class="px-4 pb-4 sm:px-6 sm:pb-6 pt-1 space-y-3">
              <!-- Compact 1-Row Price Summary -->
              <div class="bg-ivory rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-hairline flex items-center justify-between gap-2">
                <div class="min-w-0">
                  <span data-price-tier-label class="text-[10.5px] sm:text-[11px] font-semibold text-cocoa block">${PACKAGE_TIERS[tier].label}</span>
                  <div class="flex items-baseline gap-1.5 sm:gap-2 mt-0.5 flex-wrap">
                    <span data-price-total data-numeric-price="${cost.finalTotal}" class="text-base sm:text-xl font-bold text-espresso">${formatRupiah(cost.finalTotal)}</span>
                    <span data-price-normal class="text-[11px] sm:text-xs text-cocoa/70 line-through ${cost.savings > 0 ? '' : 'hidden'}">${formatRupiah(cost.normalTotal)}</span>
                  </div>
                </div>
                <div data-price-badge-wrap class="text-right shrink-0">
                  ${cost.savings > 0
                    ? `<span class="inline-block text-[10.5px] sm:text-[11px] font-bold text-emerald-800 bg-emerald-100 px-2 sm:px-2.5 py-0.5 rounded-full">Hemat ${formatRupiah(cost.savings)}</span>
                       <p class="text-[10.5px] sm:text-[11px] text-gold-dark font-semibold mt-0.5">${formatRupiah(cost.perVisit)} / sesi</p>`
                    : `<span class="inline-block text-[10.5px] sm:text-[11px] font-medium text-cocoa bg-champagne px-2 sm:px-2.5 py-0.5 rounded-full">Harga Normal</span>`
                  }
                </div>
              </div>

              <div class="flex items-center justify-between px-0.5">
                <button
                  type="button"
                  onclick="openProcedureModal('${t.id}')"
                  class="text-xs font-semibold text-cocoa hover:text-gold-dark underline decoration-gold/60 underline-offset-4 transition cursor-pointer"
                >
                  Lihat Detail Prosedur →
                </button>
              </div>

              <!-- Balanced 2-Column Action Buttons -->
              <div class="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-select-btn
                  onclick="toggleTreatmentSelection('${t.id}', ${tier})"
                  class="min-h-11 px-3 py-2.5 rounded-full text-xs font-semibold transition cursor-pointer ${isSelected ? 'bg-gold text-white hover:bg-gold-dark' : 'bg-champagne text-espresso hover:bg-gold-light/60'}"
                >
                  ${isSelected ? `✓ Terpilih (${PACKAGE_TIERS[selectedTier].shortLabel})` : '+ Masuk Estimasi'}
                </button>
                <button
                  type="button"
                  data-book-btn
                  onclick="quickBookTreatment('${t.id}', ${tier})"
                  class="btn-luxury min-h-11 px-3 py-2.5 rounded-full bg-[#1E1815] hover:bg-gold-dark text-white text-xs font-semibold cursor-pointer"
                >
                  Booking WA →
                </button>
              </div>
            </div>
          </article>
        `;
      }).join('');
    }

    function initCatalogStickyBar() {
      const sentinel = document.getElementById('catalog-pkg-sentinel');
      const stickyBar = document.getElementById('catalog-sticky-bar');
      if (!sentinel || !stickyBar || !('IntersectionObserver' in window)) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const passed = !entry.isIntersecting && entry.boundingClientRect.top < 80;
          stickyBar.classList.toggle('is-visible', passed);
        });
      }, { threshold: 0, rootMargin: '-80px 0px 0px 0px' });

      observer.observe(sentinel);
    }

    // =========================================================================
    // 7. PAGE 3: ESTIMASI BIAYA — SIMULATOR ENGINE
    // =========================================================================
    let activeEstCategory = 'all';
    let estReceiptVisible = false;

    function setEstimatorCategory(catKey) {
      activeEstCategory = catKey || 'all';
      document.querySelectorAll('.est-cat-btn').forEach((btn) => {
        const active = btn.dataset.estCat === activeEstCategory;
        btn.classList.toggle('bg-[#1E1815]', active);
        btn.classList.toggle('text-white', active);
        btn.classList.toggle('border-[#1E1815]', active);
        btn.classList.toggle('bg-ivory', !active);
        btn.classList.toggle('text-espresso', !active);
        btn.classList.toggle('border-hairline', !active);
      });
      renderEstimatorPage();
    }

    function clearAllEstimatorSelections() {
      appState.selectedTreatments = {};
      refreshAllViews();
    }

    function scrollToEstimatorReceipt() {
      const receipt = document.getElementById('est-receipt-card');
      if (receipt) {
        receipt.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function syncEstimatorMobileBar(summary) {
      const bar = document.getElementById('est-mobile-sticky-bar');
      if (!bar) return;
      const countEl = document.getElementById('est-mobile-count');
      const savingsEl = document.getElementById('est-mobile-savings');
      const totalEl = document.getElementById('est-mobile-total');

      if (countEl) countEl.textContent = `${summary.count} Treatment`;
      if (savingsEl) {
        if (summary.totalSavings > 0) {
          savingsEl.textContent = `Hemat ${formatRupiah(summary.totalSavings)}`;
          savingsEl.classList.remove('hidden');
        } else {
          savingsEl.classList.add('hidden');
        }
      }
      if (totalEl) {
        const prev = Number(totalEl.dataset.numericPrice || 0);
        animatePriceValue(totalEl, prev, summary.finalTotal, 280);
      }

      const shouldShow = summary.count > 0 && !estReceiptVisible;
      bar.classList.toggle('is-visible', shouldShow);
    }

    function initEstimatorStickyBar() {
      const receiptCard = document.getElementById('est-receipt-card');
      if (!receiptCard || !('IntersectionObserver' in window)) return;

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          estReceiptVisible = entry.isIntersecting;
          syncEstimatorMobileBar(getSelectedSummary());
        });
      }, { threshold: 0.12 });

      observer.observe(receiptCard);
    }

    function setPatientStatus(status) {
      appState.patientStatus = status === 'returning' ? 'returning' : 'new';

      const newBtn = document.getElementById('status-new-btn');
      const retBtn = document.getElementById('status-returning-btn');
      const benefitEl = document.getElementById('est-patient-benefit');

      if (newBtn && retBtn) {
        if (appState.patientStatus === 'new') {
          newBtn.classList.add('border-gold', 'bg-gold-soft/60', 'ring-1', 'ring-gold/30');
          newBtn.classList.remove('border-hairline', 'bg-white', 'hover:border-gold/50');
          retBtn.classList.remove('border-gold', 'bg-gold-soft/60', 'ring-1', 'ring-gold/30');
          retBtn.classList.add('border-hairline', 'bg-white', 'hover:border-gold/50');
        } else {
          retBtn.classList.add('border-gold', 'bg-gold-soft/60', 'ring-1', 'ring-gold/30');
          retBtn.classList.remove('border-hairline', 'bg-white', 'hover:border-gold/50');
          newBtn.classList.remove('border-gold', 'bg-gold-soft/60', 'ring-1', 'ring-gold/30');
          newBtn.classList.add('border-hairline', 'bg-white', 'hover:border-gold/50');
        }
      }

      if (benefitEl) {
        benefitEl.textContent = appState.patientStatus === 'new'
          ? '✓ Termasuk Gratis 3D Skin Analyzer & Konsultasi Awal Dokter'
          : '✓ Termasuk Gratis Evaluasi Progres & Penyesuaian Dosis Lanjutan';
      }

      saveBookingState();
      updateBookingPreview();
    }

    function renderEstimatorPage() {
      const builderEl = document.getElementById('estimator-builder-list');
      const receiptEl = document.getElementById('est-receipt-items');
      const normalEl = document.getElementById('est-subtotal-normal');
      const savingsEl = document.getElementById('est-total-savings');
      const durationEl = document.getElementById('est-total-duration');
      const grandTotalEl = document.getElementById('est-grand-total');
      const selectedBadgeEl = document.getElementById('est-selected-badge');
      const clearAllBtn = document.getElementById('est-clear-all-btn');
      const savingsPctBadge = document.getElementById('est-savings-pct-badge');

      const summary = getSelectedSummary();

      if (selectedBadgeEl) {
        selectedBadgeEl.textContent = `${summary.count} Dipilih`;
      }
      if (clearAllBtn) {
        clearAllBtn.classList.toggle('hidden', summary.count === 0);
      }

      if (builderEl) {
        const list = TREATMENTS.filter((t) => activeEstCategory === 'all' || t.category === activeEstCategory);
        builderEl.innerHTML = list.map((t) => {
          const selectedTier = appState.selectedTreatments[t.id];
          const isSelected = Boolean(selectedTier);
          const activeTier = selectedTier || 3;
          const cost = computeItemCost(t.singlePrice, activeTier);

          return `
            <div class="rounded-2xl p-3.5 sm:p-4 border transition ${isSelected ? 'border-gold bg-gold-soft/35 ring-1 ring-gold/25' : 'border-hairline bg-ivory/60 hover:border-gold/50'}">
              <div class="flex items-start justify-between gap-2.5 sm:gap-3">
                <button
                  type="button"
                  onclick="toggleTreatmentSelection('${t.id}', ${activeTier})"
                  class="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                >
                  <span class="w-6 h-6 mt-0.5 rounded-lg border flex items-center justify-center shrink-0 text-xs font-bold transition ${isSelected ? 'bg-[#1E1815] border-[#1E1815] text-white badge-pop' : 'bg-white border-cocoa/35 text-transparent'}">
                    ✓
                  </span>
                  <div class="min-w-0">
                    <p class="font-serif font-bold text-sm sm:text-base text-espresso leading-snug">${t.name}</p>
                    <p class="text-[11px] text-cocoa mt-0.5">${t.categoryLabel} • ${t.duration}</p>
                    <p class="text-[11px] text-cocoa/80 mt-0.5">Satuan ${formatRupiah(t.singlePrice)}</p>
                  </div>
                </button>
                <div class="text-right shrink-0">
                  <p class="text-sm sm:text-base font-bold ${isSelected ? 'text-gold-dark' : 'text-espresso'}">${formatRupiah(isSelected ? cost.finalTotal : t.singlePrice)}</p>
                  ${isSelected && cost.savings > 0 ? `<span class="inline-block text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full mt-0.5">Hemat ${formatRupiah(cost.savings)}</span>` : ''}
                </div>
              </div>

              ${isSelected ? `
                <div class="est-tier-enter mt-3 pt-3 border-t border-hairline/80 space-y-2">
                  <div class="flex items-center justify-between text-[11px]">
                    <span class="font-semibold text-cocoa">Pilih Paket Sesi:</span>
                    <span class="font-semibold text-gold-dark">${formatRupiah(cost.perVisit)} / kunjungan</span>
                  </div>
                  <div class="grid grid-cols-3 gap-1.5">
                    ${[1, 3, 5].map((tierOpt) => {
                      const activeBtn = selectedTier === tierOpt;
                      const label = tierOpt === 1 ? '1x Sesi' : tierOpt === 3 ? '3x (-15%)' : '5x (-22%)';
                      return `
                        <button
                          type="button"
                          onclick="setTreatmentTierInEstimator('${t.id}', ${tierOpt})"
                          class="min-h-10 px-2 py-1.5 rounded-xl text-[11px] font-semibold border transition cursor-pointer ${activeBtn ? 'bg-[#1E1815] text-white border-[#1E1815] shadow-sm' : 'bg-white text-espresso border-hairline hover:border-gold'}"
                        >
                          ${label}
                        </button>
                      `;
                    }).join('')}
                  </div>
                </div>
              ` : ''}
            </div>
          `;
        }).join('');
      }

      if (receiptEl) {
        if (summary.count === 0) {
          receiptEl.innerHTML = `
            <div class="text-center py-6 px-4 bg-ivory rounded-2xl border border-dashed border-hairline">
              <p class="text-xs font-semibold text-espresso">Belum ada treatment terpilih</p>
              <p class="text-[11px] text-cocoa mt-1">Centang minimal 1 layanan di atas untuk melihat simulasi harga.</p>
            </div>
          `;
        } else {
          receiptEl.innerHTML = summary.items.map(({ treatment, tier, cost }) => `
            <div class="flex items-start justify-between gap-2.5 pb-2.5 border-b border-hairline/70 last:border-b-0 last:pb-0">
              <div class="min-w-0 flex-1">
                <p class="text-xs font-bold text-espresso leading-snug">${treatment.name}</p>
                <p class="text-[11px] text-cocoa mt-0.5">${PACKAGE_TIERS[tier].label}</p>
              </div>
              <div class="text-right shrink-0">
                <p class="text-xs font-bold text-espresso">${formatRupiah(cost.finalTotal)}</p>
                ${cost.savings > 0 ? `<p class="text-[10px] text-emerald-700 font-semibold">-${formatRupiah(cost.savings)}</p>` : ''}
              </div>
              <button
                type="button"
                onclick="toggleTreatmentSelection('${treatment.id}', ${tier})"
                aria-label="Hapus ${treatment.name}"
                class="w-6 h-6 rounded-full bg-ivory hover:bg-champagne text-cocoa hover:text-espresso text-[11px] flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                ✕
              </button>
            </div>
          `).join('');
        }
      }

      if (savingsPctBadge) {
        if (summary.normalTotal > 0 && summary.totalSavings > 0) {
          const pct = Math.round((summary.totalSavings / summary.normalTotal) * 100);
          savingsPctBadge.textContent = `Hemat ${pct}%`;
          savingsPctBadge.classList.remove('hidden');
        } else {
          savingsPctBadge.classList.add('hidden');
        }
      }

      if (normalEl) normalEl.textContent = formatRupiah(summary.normalTotal);
      if (savingsEl) savingsEl.textContent = `- ${formatRupiah(summary.totalSavings)}`;
      if (durationEl) durationEl.textContent = `${summary.totalDuration} Menit`;
      if (grandTotalEl) {
        const prevGrand = Number(grandTotalEl.dataset.numericPrice || 0);
        animatePriceValue(grandTotalEl, prevGrand, summary.finalTotal, 280);
      }

      syncEstimatorMobileBar(summary);
    }

    // =========================================================================
    // 8. PAGE 4: TIM DOKTER — FAQ ACCORDION
    // =========================================================================
    function toggleFaq(index) {
      const items = document.querySelectorAll('#faq-accordion .faq-item');
      items.forEach((item, i) => {
        const btn = item.querySelector('button');
        if (i === index) {
          const willOpen = !item.classList.contains('is-open');
          item.classList.toggle('is-open', willOpen);
          item.classList.toggle('border-gold/45', willOpen);
          item.classList.toggle('border-hairline', !willOpen);
          if (btn) btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
        } else {
          item.classList.remove('is-open', 'border-gold/45');
          item.classList.add('border-hairline');
          if (btn) btn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // =========================================================================
    // 9. PAGE 5: RESERVASI & WHATSAPP BOOKING ENGINE
    // =========================================================================
    function selectBookingDoctor(doctorName) {
      appState.selectedDoctor = doctorName;
      saveBookingState();
      renderReservationPage();
    }

    function selectTimeSlot(slot) {
      appState.selectedTimeSlot = slot;
      saveBookingState();
      renderReservationPage();
    }

    function renderReservationPage() {
      const itemsContainer = document.getElementById('booking-selected-items');
      const summary = getSelectedSummary();

      if (itemsContainer) {
        if (summary.count === 0) {
          itemsContainer.innerHTML = `
            <div class="p-3.5 rounded-2xl bg-ivory border border-dashed border-hairline flex items-center justify-between gap-3">
              <div>
                <p class="text-xs font-bold text-espresso">Konsultasi Dokter Estetika &amp; 3D Skin Analyzer</p>
                <p class="text-[11px] text-cocoa">Belum memilih paket treatment spesifik (bisa diputuskan saat konsultasi)</p>
              </div>
              <button type="button" onclick="navigateTo('layanan')" class="text-xs font-semibold text-gold-dark hover:underline shrink-0">Pilih</button>
            </div>
          `;
        } else {
          itemsContainer.innerHTML = summary.items.map(({ treatment, tier, cost }) => `
            <div class="p-3.5 rounded-2xl bg-ivory border border-hairline flex items-center justify-between gap-3">
              <div class="min-w-0">
                <p class="text-xs font-bold text-espresso truncate">${treatment.name}</p>
                <p class="text-[11px] text-cocoa mt-0.5">${PACKAGE_TIERS[tier].label} • <strong class="text-gold-dark">${formatRupiah(cost.finalTotal)}</strong></p>
              </div>
              <button
                type="button"
                onclick="toggleTreatmentSelection('${treatment.id}')"
                title="Hapus treatment ini"
                class="w-7 h-7 rounded-full bg-white border border-hairline text-cocoa hover:text-red-600 hover:border-red-200 flex items-center justify-center text-xs shrink-0 transition"
              >
                ✕
              </button>
            </div>
          `).join('');
        }
      }

      // Highlight Doctor selector buttons
      document.querySelectorAll('.book-doc-btn').forEach((btn) => {
        const isActive = btn.dataset.bookDoc === appState.selectedDoctor;
        if (isActive) {
          btn.classList.add('border-gold', 'bg-gold-soft/60', 'ring-1', 'ring-gold/30');
          btn.classList.remove('border-hairline', 'bg-white', 'hover:border-gold/50');
        } else {
          btn.classList.remove('border-gold', 'bg-gold-soft/60', 'ring-1', 'ring-gold/30');
          btn.classList.add('border-hairline', 'bg-white', 'hover:border-gold/50');
        }
      });

      // Highlight Time Slot buttons
      document.querySelectorAll('.slot-btn').forEach((btn) => {
        const isActive = btn.dataset.slot === appState.selectedTimeSlot;
        if (isActive) {
          btn.classList.add('border-espresso', 'bg-espresso', 'text-white');
          btn.classList.remove('border-hairline', 'bg-white', 'text-espresso', 'hover:border-gold');
        } else {
          btn.classList.remove('border-espresso', 'bg-espresso', 'text-white');
          btn.classList.add('border-hairline', 'bg-white', 'text-espresso', 'hover:border-gold');
        }
      });

      saveBookingState();
      updateBookingPreview();
    }

    function buildWhatsAppBookingText() {
      const summary = getSelectedSummary();
      const nameInput = document.getElementById('res-patient-name');
      const waInput = document.getElementById('res-patient-wa');
      const dateInput = document.getElementById('res-date-input');
      const notesInput = document.getElementById('res-patient-notes');

      const patientName = nameInput && nameInput.value.trim() ? nameInput.value.trim() : '[Nama Pasien]';
      const patientWa = waInput && waInput.value.trim() ? waInput.value.trim() : '-';
      const notes = notesInput && notesInput.value.trim() ? notesInput.value.trim() : '-';

      let formattedDate = 'Besok';
      if (dateInput && dateInput.value) {
        try {
          const parsed = new Date(dateInput.value + 'T00:00:00');
          formattedDate = parsed.toLocaleDateString('id-ID', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric'
          });
        } catch (err) {
          formattedDate = dateInput.value;
        }
      }

      const treatmentLines = summary.count > 0
        ? summary.items.map(({ treatment, tier, cost }) =>
            `• ${treatment.name} (${PACKAGE_TIERS[tier].shortLabel}) — ${formatRupiah(cost.finalTotal)}`
          ).join('\n')
        : '• Konsultasi Dokter Estetika & 3D Skin Analyzer';

      const statusText = appState.patientStatus === 'new'
        ? 'Pasien Baru (Gratis 3D Skin Analyzer)'
        : 'Pasien Lama (Kontrol)';

      const totalBlock = summary.count > 0
        ? `Estimasi Total: ${formatRupiah(summary.finalTotal)}${summary.totalSavings > 0 ? ` (Hemat ${formatRupiah(summary.totalSavings)})` : ''}`
        : 'Estimasi Total: Sesuai rekomendasi dokter';

      const brandTitle = CLINIC_CFG.brandName || 'Klinik Estetika';
      return `Halo Admin ${brandTitle}, saya ingin konfirmasi reservasi:

*Kode Antrean:* ${appState.bookingCode}
*Nama Pasien:* ${patientName}
*Status:* ${statusText}
*No. WhatsApp:* ${patientWa}

*Rencana Perawatan:*
${treatmentLines}
${totalBlock}

*Dokter Pilihan:* ${appState.selectedDoctor}
*Jadwal Kunjungan:* ${formattedDate}, pukul ${appState.selectedTimeSlot} WIB
*Catatan Keluhan:* ${notes}

Mohon konfirmasi ketersediaan slotnya ya Admin. Terima kasih.`;
    }

    let resPreviewVisible = false;

    function scrollToReservationPreview() {
      const card = document.getElementById('res-preview-card');
      if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    function syncReservationMobileBar() {
      const bar = document.getElementById('res-mobile-sticky-bar');
      if (!bar) return;
      const codeEl = document.getElementById('res-mobile-code');
      const slotEl = document.getElementById('res-mobile-slot');
      const nameInput = document.getElementById('res-patient-name');
      const hasName = Boolean(nameInput && nameInput.value.trim());

      if (codeEl) codeEl.textContent = appState.bookingCode;
      if (slotEl) slotEl.textContent = `${appState.selectedTimeSlot} WIB • ${hasName ? 'Siap Kirim' : 'Isi Nama Pasien'}`;

      bar.classList.toggle('is-visible', !resPreviewVisible);
    }

    function initReservationStickyBar() {
      const card = document.getElementById('res-preview-card');
      if (!card || !('IntersectionObserver' in window)) return;
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          resPreviewVisible = entry.isIntersecting;
          syncReservationMobileBar();
        });
      }, { threshold: 0.12 });
      observer.observe(card);
    }

    function updateBookingPreview() {
      const codeEl = document.getElementById('res-booking-code');
      const previewEl = document.getElementById('res-wa-preview');
      const alertEl = document.getElementById('res-validation-alert');
      const nameInput = document.getElementById('res-patient-name');

      if (codeEl) codeEl.textContent = appState.bookingCode;
      if (previewEl) previewEl.textContent = buildWhatsAppBookingText();
      if (nameInput && nameInput.value.trim()) {
        if (alertEl) alertEl.classList.add('hidden');
        nameInput.classList.remove('border-red-400', 'ring-2', 'ring-red-200');
      }
      syncReservationMobileBar();
    }

    function sendWhatsAppReservation() {
      const nameInput = document.getElementById('res-patient-name');
      const alertEl = document.getElementById('res-validation-alert');

      if (!nameInput || !nameInput.value.trim()) {
        if (alertEl) alertEl.classList.remove('hidden');
        if (nameInput) {
          nameInput.classList.add('border-red-400', 'ring-2', 'ring-red-200');
          nameInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
          setTimeout(() => nameInput.focus(), 220);
        }
        return;
      }

      if (alertEl) alertEl.classList.add('hidden');
      nameInput.classList.remove('border-red-400', 'ring-2', 'ring-red-200');
      const message = buildWhatsAppBookingText();
      const waUrl = `https://wa.me/${CLINIC_WA_NUMBER}?text=${encodeURIComponent(message)}`;
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    }

    function copyBookingFormat() {
      const message = buildWhatsAppBookingText();
      const feedbackEl = document.getElementById('res-copy-feedback');
      navigator.clipboard.writeText(message).then(() => {
        if (feedbackEl) {
          feedbackEl.classList.remove('hidden');
          setTimeout(() => feedbackEl.classList.add('hidden'), 3200);
        }
      }).catch(() => {});
    }

    // =========================================================================
    // 10. PROCEDURE DETAIL MODAL
    // =========================================================================
    function openProcedureModal(treatmentId) {
      const t = TREATMENTS.find((item) => item.id === treatmentId);
      if (!t) return;

      const backdrop = document.getElementById('procedure-modal-backdrop');
      const catEl = document.getElementById('modal-proc-cat');
      const titleEl = document.getElementById('modal-proc-title');
      const durEl = document.getElementById('modal-proc-duration');
      const downEl = document.getElementById('modal-proc-downtime');
      const indEl = document.getElementById('modal-proc-indication');
      const stepsEl = document.getElementById('modal-proc-steps');
      const afterEl = document.getElementById('modal-proc-aftercare');
      const addBtn = document.getElementById('modal-add-est-btn');
      const bookBtn = document.getElementById('modal-book-now-btn');

      if (catEl) catEl.textContent = t.categoryLabel;
      if (titleEl) titleEl.textContent = t.name;
      if (durEl) durEl.textContent = t.duration;
      if (downEl) downEl.textContent = t.downtime;
      if (indEl) indEl.textContent = t.indication;
      if (stepsEl) stepsEl.textContent = t.steps;
      if (afterEl) afterEl.textContent = t.aftercare;

      const isSelected = Boolean(appState.selectedTreatments[t.id]);
      if (addBtn) {
        addBtn.textContent = isSelected ? '✓ Hapus dari Estimasi' : '+ Masuk Estimasi';
        addBtn.onclick = () => {
          toggleTreatmentSelection(t.id, appState.catalogPackageTier || 3);
          closeProcedureModal();
        };
      }

      if (bookBtn) {
        bookBtn.onclick = () => {
          closeProcedureModal();
          quickBookTreatment(t.id, appState.catalogPackageTier || 3);
        };
      }

      if (backdrop) {
        if (backdrop._closeTimer) {
          clearTimeout(backdrop._closeTimer);
          backdrop._closeTimer = null;
        }
        backdrop.classList.remove('hidden');
        backdrop.classList.add('flex');
        requestAnimationFrame(() => {
          backdrop.classList.add('is-open');
        });
      }
    }

    function closeProcedureModal() {
      const backdrop = document.getElementById('procedure-modal-backdrop');
      if (backdrop) {
        backdrop.classList.remove('is-open');
        if (backdrop._closeTimer) clearTimeout(backdrop._closeTimer);
        backdrop._closeTimer = setTimeout(() => {
          backdrop._closeTimer = null;
          if (!backdrop.classList.contains('is-open')) {
            backdrop.classList.add('hidden');
            backdrop.classList.remove('flex');
          }
        }, 250);
      }
    }

    // =========================================================================
    // 11. INTERACTIVE BEFORE/AFTER SLIDER & SCROLL REVEAL ENGINE
    // =========================================================================
    const baPresetList = Array.isArray(window.CLINIC_BA_PRESETS) ? window.CLINIC_BA_PRESETS : [];
    const BA_ORDER = baPresetList.map((p) => p.id);
    let activeBaKey = BA_ORDER[0] || 'melasma';
    let activeBaSlot = 2;
    let baSnapTimer = null;

    const BA_PRESETS = baPresetList.reduce((acc, item, idx) => {
      acc[item.id] = { ...item, realSlot: idx + 2 };
      return acc;
    }, {});

    function resetBaCardSplit(card) {
      if (!card) return;
      const beforeClip = card.querySelector('[data-ba-before]');
      const divider = card.querySelector('[data-ba-divider]');
      const knob = card.querySelector('[data-ba-knob]');
      if (beforeClip) beforeClip.style.clipPath = 'inset(0 50% 0 0)';
      if (divider) divider.style.left = '50%';
      if (knob) knob.style.left = '50%';
    }

    function syncBaSlotActiveState(targetSlot) {
      const track = document.getElementById('ba-carousel-track');
      if (!track) return;
      Array.from(track.children).forEach((card, idx) => {
        card.dataset.baActive = idx === targetSlot ? 'true' : 'false';
      });
    }

    function positionBaTrack(targetSlot, animate) {
      const vp = document.getElementById('ba-carousel-viewport');
      const track = document.getElementById('ba-carousel-track');
      if (!vp || !track) return;
      const card = track.children[targetSlot];
      if (!card) return;

      const shift = vp.clientWidth / 2 - (card.offsetLeft + card.offsetWidth / 2);
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!animate || reduceMotion) {
        track.classList.add('is-snapping');
        track.style.transform = `translate3d(${shift}px, 0, 0)`;
        void track.offsetWidth;
        track.classList.remove('is-snapping');
      } else {
        track.classList.remove('is-snapping');
        track.style.transform = `translate3d(${shift}px, 0, 0)`;
      }
    }

    function flushPendingBaSnap() {
      if (baSnapTimer) {
        clearTimeout(baSnapTimer);
        baSnapTimer = null;
      }
      const track = document.getElementById('ba-carousel-track');
      if (!track) return;
      if (activeBaSlot < 2 || activeBaSlot > 4) {
        const currentCard = track.children[activeBaSlot];
        const realSlot = currentCard ? Number(currentCard.dataset.baRealSlot || 2) : 2;
        resetBaCardSplit(track.children[realSlot]);
        activeBaSlot = realSlot;
        syncBaSlotActiveState(realSlot);
        positionBaTrack(realSlot, false);
      }
    }

    function updateBaReadout(key) {
      const preset = BA_PRESETS[key] || BA_PRESETS.melasma;
      const idx = BA_ORDER.indexOf(key);
      const descEl = document.getElementById('ba-story-desc');
      const titleEl = document.getElementById('ba-active-title');
      const countEl = document.getElementById('ba-active-count');
      const m1 = document.getElementById('ba-metric-1-val');
      const m2 = document.getElementById('ba-metric-2-val');
      const m3 = document.getElementById('ba-metric-3-val');
      const ctaBtn = document.getElementById('ba-cta-btn');

      if (descEl) descEl.textContent = preset.desc;
      if (titleEl) titleEl.textContent = preset.title;
      if (countEl) countEl.textContent = `${idx + 1} / ${BA_ORDER.length}`;
      if (m1) m1.textContent = preset.m1;
      if (m2) m2.textContent = preset.m2;
      if (m3) m3.textContent = preset.m3;
      if (ctaBtn) {
        ctaBtn.onclick = () => quickBookTreatment(preset.treatmentId, 3);
      }

      document.querySelectorAll('.ba-dot-btn').forEach((btn) => {
        const active = btn.dataset.baPreset === key;
        const pill = btn.querySelector('.ba-dot-pill');
        if (!pill) return;
        pill.classList.toggle('w-6', active);
        pill.classList.toggle('bg-[#1E1815]', active);
        pill.classList.toggle('w-2', !active);
        pill.classList.toggle('bg-hairline', !active);
      });
    }

    function goToBaTrackSlot(targetSlot, animate = true) {
      const track = document.getElementById('ba-carousel-track');
      if (!track) {
        updateBaReadout(activeBaKey);
        return;
      }
      const clampedSlot = Math.max(0, Math.min(track.children.length - 1, targetSlot));
      const targetCard = track.children[clampedSlot];
      if (!targetCard) return;

      const key = targetCard.dataset.baPreset || 'melasma';
      activeBaKey = key;
      activeBaSlot = clampedSlot;

      resetBaCardSplit(targetCard);
      syncBaSlotActiveState(clampedSlot);
      positionBaTrack(clampedSlot, animate);
      updateBaReadout(key);

      if (clampedSlot < 2 || clampedSlot > 4) {
        const realSlot = Number(targetCard.dataset.baRealSlot || 2);
        const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const delay = animate && !reduceMotion ? 490 : 0;
        baSnapTimer = setTimeout(() => {
          baSnapTimer = null;
          if (activeBaSlot !== clampedSlot) return;
          resetBaCardSplit(track.children[realSlot]);
          activeBaSlot = realSlot;
          syncBaSlotActiveState(realSlot);
          positionBaTrack(realSlot, false);
        }, delay);
      }
    }

    function stepBaPreset(delta) {
      flushPendingBaSnap();
      goToBaTrackSlot(activeBaSlot + delta, true);
    }

    function handleBaCardClick(slotIndex) {
      if (slotIndex === activeBaSlot) return;
      if (slotIndex < activeBaSlot) {
        stepBaPreset(-1);
      } else {
        stepBaPreset(1);
      }
    }

    function setBaPreset(key, animate = true) {
      const safeKey = BA_PRESETS[key] ? key : 'melasma';
      flushPendingBaSnap();
      const targetSlot = BA_PRESETS[safeKey].realSlot;
      const shouldAnimate = animate && targetSlot !== activeBaSlot;
      goToBaTrackSlot(targetSlot, shouldAnimate);
    }

    function initBeforeAfterSlider() {
      const track = document.getElementById('ba-carousel-track');
      if (!track) return;

      let activeBox = null;
      let activeBefore = null;
      let activeDivider = null;
      let activeKnob = null;

      const updateSliderPosition = (clientX) => {
        if (!activeBox) return;
        const rect = activeBox.getBoundingClientRect();
        if (!rect.width) return;
        let pct = ((clientX - rect.left) / rect.width) * 100;
        pct = Math.max(8, Math.min(92, pct));
        if (activeBefore) activeBefore.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
        if (activeDivider) activeDivider.style.left = `${pct}%`;
        if (activeKnob) activeKnob.style.left = `${pct}%`;
      };

      const startDrag = (target, clientX) => {
        const card = target instanceof Element ? target.closest('.ba-slide-card[data-ba-active="true"]') : null;
        if (!card) return false;
        const box = target.closest('[data-ba-box]');
        if (!box) return false;
        activeBox = box;
        activeBefore = card.querySelector('[data-ba-before]');
        activeDivider = card.querySelector('[data-ba-divider]');
        activeKnob = card.querySelector('[data-ba-knob]');
        updateSliderPosition(clientX);
        return true;
      };

      const stopDrag = () => {
        activeBox = null;
        activeBefore = null;
        activeDivider = null;
        activeKnob = null;
      };

      track.addEventListener('mousedown', (e) => {
        startDrag(e.target, e.clientX);
      });
      window.addEventListener('mousemove', (e) => {
        if (!activeBox) return;
        updateSliderPosition(e.clientX);
      });
      window.addEventListener('mouseup', stopDrag);

      track.addEventListener('touchstart', (e) => {
        if (e.touches && e.touches[0]) {
          startDrag(e.target, e.touches[0].clientX);
        }
      }, { passive: true });
      track.addEventListener('touchmove', (e) => {
        if (!activeBox || !e.touches || !e.touches[0]) return;
        updateSliderPosition(e.touches[0].clientX);
      }, { passive: true });
      window.addEventListener('touchend', stopDrag);

      window.addEventListener('resize', () => {
        positionBaTrack(activeBaSlot, false);
      });
    }

    // =========================================================================
    // 11B. TESTIMONIAL CAROUSEL ENGINE
    // =========================================================================
    let activeReviewIndex = 0;

    function getReviewMaxIndex() {
      const track = document.getElementById('review-track');
      if (!track) return 0;
      const total = track.children.length;
      const visible = window.innerWidth >= 1024 ? 3 : window.innerWidth >= 768 ? 2 : 1;
      return Math.max(0, total - visible);
    }

    function setReviewSlide(index) {
      const track = document.getElementById('review-track');
      if (!track || !track.children.length) return;
      const maxIdx = getReviewMaxIndex();
      activeReviewIndex = Math.max(0, Math.min(maxIdx, index));
      const slide = track.children[activeReviewIndex];
      const offsetX = slide ? slide.offsetLeft : 0;
      track.style.transform = `translate3d(-${offsetX}px, 0, 0)`;

      document.querySelectorAll('.review-dot-btn').forEach((btn) => {
        const dotIdx = Number(btn.dataset.reviewDot || 0);
        btn.classList.toggle('hidden', dotIdx > maxIdx);
        const pill = btn.querySelector('.review-dot-pill');
        if (!pill) return;
        const active = dotIdx === activeReviewIndex;
        pill.classList.toggle('w-6', active);
        pill.classList.toggle('bg-[#1E1815]', active);
        pill.classList.toggle('w-2', !active);
        pill.classList.toggle('bg-hairline', !active);
      });
    }

    function stepReviewSlide(delta) {
      const maxIdx = getReviewMaxIndex();
      const count = maxIdx + 1;
      const nextIdx = (activeReviewIndex + delta + count) % count;
      setReviewSlide(nextIdx);
    }

    function initReviewCarousel() {
      const viewport = document.getElementById('review-viewport');
      if (!viewport) return;

      let startX = 0;
      let startY = 0;
      let tracking = false;

      viewport.addEventListener('touchstart', (e) => {
        if (!e.touches || !e.touches[0]) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        tracking = true;
      }, { passive: true });

      viewport.addEventListener('touchend', (e) => {
        if (!tracking || !e.changedTouches || !e.changedTouches[0]) return;
        tracking = false;
        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) {
          stepReviewSlide(dx < 0 ? 1 : -1);
        }
      }, { passive: true });

      window.addEventListener('resize', () => {
        setReviewSlide(activeReviewIndex);
      });

      setReviewSlide(0);
    }

    let revealObserver = null;
    function observeScrollReveals() {
      const activePage = document.querySelector('.page-view.active');
      if (!activePage) return;
      const targets = activePage.querySelectorAll('.reveal-up');
      if (!targets.length) return;

      if (!('IntersectionObserver' in window)) {
        targets.forEach((el) => el.classList.add('is-visible'));
        return;
      }

      if (revealObserver) revealObserver.disconnect();
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

      targets.forEach((el) => revealObserver.observe(el));

      setTimeout(() => {
        targets.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < window.innerHeight * 0.95) {
            el.classList.add('is-visible');
          }
        });
      }, 150);
    }

    // =========================================================================
    // 12. INITIALIZATION & HASH LISTENERS
    // =========================================================================
    document.addEventListener('error', (event) => { const image = event.target; if (image instanceof HTMLImageElement && image.dataset.fallback) { const fallback = image.dataset.fallback; image.removeAttribute('data-fallback'); image.src = fallback; } }, true);
    document.addEventListener('click', (event) => { if (event.target instanceof Element && event.target.closest('[data-stop-propagation]')) event.stopPropagation(); });
    function initApp() {
      try {
        const dateInput = document.getElementById('res-date-input');
        if (dateInput) {
          const today = new Date();
          const tomorrow = new Date(today);
          tomorrow.setDate(today.getDate() + 1);
          dateInput.min = today.toISOString().split('T')[0];
          dateInput.value = tomorrow.toISOString().split('T')[0];
        }

        setHomeConcernTab(appState.homeConcernTab);
        setCatalogPackageTier(appState.catalogPackageTier);
        setCatalogCategory(appState.catalogCategory);
        setPatientStatus(appState.patientStatus);
        setEstimatorCategory('all');
        initEstimatorStickyBar();
        initReservationStickyBar();
        setBaPreset('melasma', false);
        initBeforeAfterSlider();
        initReviewCarousel();
        initCatalogStickyBar();
        syncSkinMatcherButtons();

        appState.currentPage = document.body.dataset.page || 'beranda';
        document.querySelectorAll('.nav-link').forEach((link) => { const active = link.dataset.nav === appState.currentPage; link.classList.toggle('bg-[#231B16]', active); link.classList.toggle('text-[#FAF7F2]', active); link.classList.toggle('text-[#6A5B53]', !active); });
        document.querySelectorAll('.mobile-nav-link').forEach((link) => { const active = link.dataset.mobileNav === appState.currentPage; link.classList.toggle('bg-[#231B16]', active); link.classList.toggle('text-[#FAF7F2]', active); });
        const params = new URLSearchParams(location.search);
        if (params.has('cat')) setCatalogCategory(params.get('cat'));
        if (params.has('tier')) setCatalogPackageTier(Number(params.get('tier')));
        const doctorFromUrl = params.get('doctor');
        if (doctorFromUrl) appState.selectedDoctor = doctorFromUrl;
        refreshAllViews();
        observeScrollReveals();

        document.addEventListener('keydown', (event) => {
          if (event.key === 'Escape') {
            closeProcedureModal();
            closeMobileMenu();
          }
        });
      } catch (err) {
        console.error('Aurelia init error:', err);
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initApp);
    } else {
      initApp();
    }
  
