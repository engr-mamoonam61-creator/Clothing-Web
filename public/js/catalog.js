/**
 * MAMOONA — Catalog & Collection Controller (Women's, Men's, New Arrivals, Kids, Shoes)
 */

let activeGender = 'all';
let isNewArrivalsOnly = false;

const currentFilters = {
  category: 'All',
  size: 'All',
  maxPrice: 100000,
  sortBy: 'featured',
  searchQuery: ''
};

document.addEventListener('DOMContentLoaded', async () => {
  const pageMeta = document.body.getAttribute('data-page-category') || 'all';
  activeGender = pageMeta;
  isNewArrivalsOnly = document.body.getAttribute('data-page-type') === 'new-arrivals';

  // Read URL query params
  const urlParams = new URLSearchParams(window.location.search);
  const catParam = urlParams.get('cat') || urlParams.get('category');
  const searchParam = urlParams.get('search') || urlParams.get('q');
  
  if (catParam) {
    currentFilters.category = catParam;
    // If filtering for Kids or Shoes across general catalog, broaden gender filter
    if (catParam.toLowerCase() === 'kids' || catParam.toLowerCase() === 'shoes') {
      activeGender = 'all';
    }

    // Dynamic title update if filtered by special category
    const titleEl = document.querySelector('.section-title, h1');
    if (titleEl && (catParam.toLowerCase() === 'kids' || catParam.toLowerCase() === 'shoes')) {
      titleEl.innerText = catParam.toLowerCase() === 'kids' ? 'Junior & Kids Haute Couture' : 'Artisanal Footwear & Traditional Shoes';
    }
  }

  if (searchParam) {
    currentFilters.searchQuery = searchParam;
    const searchInput = document.getElementById('catalog-search-input');
    if (searchInput) searchInput.value = searchParam;
  }

  initFilterControls();
  await applyFiltersAndRender();
});

function initFilterControls() {
  // Category Pills
  const catPills = document.querySelectorAll('[data-filter-category]');
  catPills.forEach(pill => {
    const catVal = pill.getAttribute('data-filter-category');
    if (currentFilters.category && currentFilters.category.toLowerCase() === catVal.toLowerCase()) {
      catPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
    }

    pill.addEventListener('click', (e) => {
      e.preventDefault();
      catPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentFilters.category = pill.getAttribute('data-filter-category');
      applyFiltersAndRender();
    });
  });

  // Size Pills
  const sizePills = document.querySelectorAll('[data-filter-size]');
  sizePills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      e.preventDefault();
      sizePills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentFilters.size = pill.getAttribute('data-filter-size');
      applyFiltersAndRender();
    });
  });

  // Price Slider
  const priceSlider = document.getElementById('price-range-slider');
  const priceDisplay = document.getElementById('price-range-display');
  if (priceSlider && priceDisplay) {
    priceSlider.addEventListener('input', (e) => {
      currentFilters.maxPrice = Number(e.target.value);
      priceDisplay.innerText = vtStore.formatPrice(currentFilters.maxPrice);
    });
    priceSlider.addEventListener('change', () => {
      applyFiltersAndRender();
    });
  }

  // Sort By
  const sortSelect = document.getElementById('catalog-sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      currentFilters.sortBy = e.target.value;
      applyFiltersAndRender();
    });
  }

  // Search in page
  const searchInput = document.getElementById('catalog-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      currentFilters.searchQuery = e.target.value.trim();
      applyFiltersAndRender();
    });
  }

  // Reset Button
  const resetBtn = document.getElementById('catalog-reset-filters');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      currentFilters.category = 'All';
      currentFilters.size = 'All';
      currentFilters.maxPrice = 100000;
      currentFilters.sortBy = 'featured';
      currentFilters.searchQuery = '';

      if (priceSlider) priceSlider.value = 100000;
      if (priceDisplay) priceDisplay.innerText = vtStore.formatPrice(100000);
      if (sortSelect) sortSelect.value = 'featured';
      if (searchInput) searchInput.value = '';

      catPills.forEach((p, idx) => idx === 0 ? p.classList.add('active') : p.classList.remove('active'));
      sizePills.forEach((p, idx) => idx === 0 ? p.classList.add('active') : p.classList.remove('active'));

      applyFiltersAndRender();
    });
  }
}

async function applyFiltersAndRender() {
  const grid = document.getElementById('catalog-products-grid');
  const countEl = document.getElementById('catalog-results-count');
  if (!grid) return;

  grid.innerHTML = `<div style="grid-column: 1 / -1; text-align:center; padding:60px 0;"><div class="spinner-border text-warning" role="status"></div><p style="margin-top:12px; color:var(--color-text-muted);">Curating haute couture designs...</p></div>`;

  const params = {
    gender: activeGender,
    category: currentFilters.category,
    size: currentFilters.size,
    maxPrice: currentFilters.maxPrice,
    sort: currentFilters.sortBy,
    search: currentFilters.searchQuery,
    isNew: isNewArrivalsOnly ? 'true' : undefined
  };

  const products = await VT_API.getProducts(params);

  if (countEl) countEl.innerText = `${products.length} Designs`;

  if (products.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; text-align:center; padding:80px 20px; background:var(--color-bg-secondary); border-radius:4px;">
        <i class="bi bi-search" style="font-size:40px; color:var(--color-gold); margin-bottom:16px; display:block;"></i>
        <h3 style="font-size:22px; margin-bottom:8px;">No Bespoke Designs Found</h3>
        <p style="color:var(--color-text-muted); margin-bottom:24px; font-size:14px;">Try relaxing your filter criteria or broadening your price range.</p>
        <button id="empty-reset-btn" class="btn-gold" style="padding:10px 24px; font-size:11px;">Reset All Filters</button>
      </div>
    `;
    const emptyReset = document.getElementById('empty-reset-btn');
    if (emptyReset) emptyReset.addEventListener('click', () => {
      const resetBtn = document.getElementById('catalog-reset-filters');
      if (resetBtn) resetBtn.click();
    });
    return;
  }

  grid.innerHTML = products.map(p => window.renderProductCardHtml(p)).join('');
}

window.renderCurrentPage = applyFiltersAndRender;
