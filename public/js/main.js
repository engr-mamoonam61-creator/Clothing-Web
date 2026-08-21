/**
 * MAMOONA — Global UI & Interaction Manager
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeaderInteractions();
  initSideNavDrawer();
  initDrawers();
  initSearchModal();
  initQuickViewModal();
  initFooterNewsletter();
  updateBadgeCounts();
  subscribeToStoreEvents();
  initWhatsAppFloatButton();
});

// 1. Toast Notifications
function showToast(message, type = 'gold') {
  let container = document.querySelector('.toast-container-custom');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container-custom';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'custom-toast';
  if (type === 'success') toast.style.borderLeftColor = 'var(--color-success)';
  if (type === 'error') toast.style.borderLeftColor = 'var(--color-danger)';
  
  toast.innerHTML = `
    <i class="bi ${type === 'error' ? 'bi-exclamation-triangle' : 'bi-check2-circle'}" style="color:var(--color-gold); font-size:18px;"></i>
    <span>${message}</span>
  `;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = '0.4s';
    setTimeout(() => toast.remove(), 400);
  }, 3500);
}

window.showToast = showToast;

// 2. Header & Currency Selector
function initHeaderInteractions() {
  const currencySelects = document.querySelectorAll('.currency-select');
  currencySelects.forEach(select => {
    select.value = vtStore.getCurrency();
    select.addEventListener('change', (e) => {
      vtStore.setCurrency(e.target.value);
      showToast(`Currency switched to ${e.target.value}`);
      // Refresh prices on current page
      if (window.renderCurrentPage) window.renderCurrentPage();
    });
  });
}

// 3. Functional Hamburger / Three-Line Side Navigation Drawer
function initSideNavDrawer() {
  // Ensure Side Drawer exists in DOM
  let navDrawer = document.getElementById('side-nav-drawer');
  let backdrop = document.getElementById('side-nav-backdrop');

  if (!navDrawer) {
    backdrop = document.createElement('div');
    backdrop.className = 'drawer-backdrop';
    backdrop.id = 'side-nav-backdrop';
    document.body.appendChild(backdrop);

    navDrawer = document.createElement('div');
    navDrawer.className = 'drawer-panel drawer-panel-left';
    navDrawer.id = 'side-nav-drawer';
    navDrawer.innerHTML = `
      <div class="drawer-header">
        <a href="index.html" class="brand-logo" style="text-align: left; align-items: flex-start; text-decoration: none;">
          <span class="brand-logo-text" style="font-size: 19px; letter-spacing: 1.5px;">VELVET &amp; THREAD</span>
          <span class="brand-tagline" style="font-size: 8px;">HAUTE COUTURE</span>
        </a>
        <button class="icon-btn" id="side-nav-close" aria-label="Close navigation"><i class="bi bi-x-lg"></i></button>
      </div>
      <div class="drawer-body" style="padding: 16px 0;">
        <div style="padding: 0 24px 10px; font-size: 10.5px; color: var(--color-gold); font-weight: 700; text-transform: uppercase; letter-spacing: 2px;">
          Curated Collections
        </div>
        <ul class="nav-drawer-menu" style="list-style: none; padding: 0; margin: 0;">
          <li>
            <a href="womens.html" class="nav-drawer-link" data-category="womens">
              <span class="nav-link-inner"><i class="bi bi-gem nav-cat-icon"></i> Women</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
          <li>
            <a href="mens.html" class="nav-drawer-link" data-category="mens">
              <span class="nav-link-inner"><i class="bi bi-person nav-cat-icon"></i> Men</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
          <li>
            <a href="womens.html?cat=Kids" class="nav-drawer-link" data-category="kids">
              <span class="nav-link-inner"><i class="bi bi-stars nav-cat-icon"></i> Kids</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
          <li>
            <a href="new-arrivals.html" class="nav-drawer-link" data-category="new-arrivals">
              <span class="nav-link-inner"><i class="bi bi-sparkles nav-cat-icon"></i> New Arrivals</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
          <li>
            <a href="womens.html?cat=Embroidered+Collection" class="nav-drawer-link" data-category="embroidered">
              <span class="nav-link-inner"><i class="bi bi-flower1 nav-cat-icon"></i> Embroidered Collection</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
          <li>
            <a href="womens.html?cat=Sarees" class="nav-drawer-link" data-category="sarees">
              <span class="nav-link-inner"><i class="bi bi-palette nav-cat-icon"></i> Sarees</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
          <li>
            <a href="mens.html?cat=Shoes" class="nav-drawer-link" data-category="shoes">
              <span class="nav-link-inner"><i class="bi bi-bag-check nav-cat-icon"></i> Shoes</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
          <li>
            <a href="returns.html" class="nav-drawer-link" data-category="returns">
              <span class="nav-link-inner"><i class="bi bi-arrow-left-right nav-cat-icon"></i> Return / Exchange</span>
              <i class="bi bi-chevron-right nav-arrow"></i>
            </a>
          </li>
        </ul>

        <div style="margin: 24px 20px 0; padding-top: 20px; border-top: 1px solid var(--color-border-subtle);">
          <div style="font-size: 10.5px; color: var(--color-text-light); font-weight: 700; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 12px;">
            Atelier Concierge
          </div>
          <ul style="list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 10px; font-size: 13px;">
            <li><a href="about.html" style="color: var(--color-text-muted); display: flex; align-items: center; gap: 8px;"><i class="bi bi-building"></i> Our Atelier Story</a></li>
            <li><a href="contact.html" style="color: var(--color-text-muted); display: flex; align-items: center; gap: 8px;"><i class="bi bi-chat-heart"></i> Concierge Inquiries</a></li>
            <li><a href="size-guide.html" style="color: var(--color-text-muted); display: flex; align-items: center; gap: 8px;"><i class="bi bi-rulers"></i> Size &amp; Fit Guide</a></li>
            <li><a href="shipping-returns.html" style="color: var(--color-text-muted); display: flex; align-items: center; gap: 8px;"><i class="bi bi-shield-check"></i> Shipping &amp; Returns Policy</a></li>
          </ul>
        </div>
      </div>
      <div class="drawer-footer" style="padding: 16px 24px; font-size: 12px; color: var(--color-text-light); display: flex; justify-content: space-between; align-items: center;">
        <span>Flagship Atelier Lahore</span>
        <a href="https://wa.me/923171954797" target="_blank" rel="noopener noreferrer" style="color: var(--color-gold); font-weight: 700; text-decoration: none; display: flex; align-items: center; gap: 4px;">
          <i class="bi bi-whatsapp"></i> 0317-1954797
        </a>
      </div>
    `;
    document.body.appendChild(navDrawer);
  }

  function openSideNav() {
    navDrawer.classList.add('show');
    backdrop.classList.add('show');
    document.body.style.overflow = 'hidden';
    highlightActiveCategory();
  }

  function closeSideNav() {
    navDrawer.classList.remove('show');
    backdrop.classList.remove('show');
    document.body.style.overflow = '';
  }

  // Highlight active category in drawer
  function highlightActiveCategory() {
    const links = navDrawer.querySelectorAll('.nav-drawer-link');
    const path = window.location.pathname.toLowerCase();
    const urlParams = new URLSearchParams(window.location.search);
    const catParam = (urlParams.get('cat') || urlParams.get('category') || '').toLowerCase();

    links.forEach(link => {
      link.classList.remove('active');
      const cat = link.getAttribute('data-category');

      if (cat === 'kids' && (catParam === 'kids' || path.includes('kids'))) {
        link.classList.add('active');
      } else if (cat === 'shoes' && (catParam === 'shoes' || path.includes('shoes'))) {
        link.classList.add('active');
      } else if (cat === 'returns' && (path.includes('returns') || path.includes('exchange'))) {
        link.classList.add('active');
      } else if (cat === 'new-arrivals' && path.includes('new-arrivals') && !catParam) {
        link.classList.add('active');
      } else if (cat === 'mens' && path.includes('mens') && !catParam) {
        link.classList.add('active');
      } else if (cat === 'womens' && path.includes('womens') && !catParam) {
        link.classList.add('active');
      }
    });
  }

  // Attach triggers
  const hamburgerButtons = document.querySelectorAll('.mobile-menu-toggle, [data-open-nav-drawer], .hamburger-menu-toggle');
  hamburgerButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openSideNav();
    });
  });

  const closeBtn = document.getElementById('side-nav-close');
  if (closeBtn) closeBtn.addEventListener('click', closeSideNav);
  if (backdrop) backdrop.addEventListener('click', closeSideNav);

  // Close with Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navDrawer.classList.contains('show')) {
      closeSideNav();
    }
  });

  window.openSideNav = openSideNav;
  window.closeSideNav = closeSideNav;
}

// 4. Drawers (Cart & Wishlist)
function initDrawers() {
  const cartButtons = document.querySelectorAll('[data-open-cart]');
  const cartDrawer = document.getElementById('cart-drawer');
  const cartBackdrop = document.getElementById('cart-drawer-backdrop');
  const cartClose = document.querySelectorAll('[data-close-cart]');

  const wishlistButtons = document.querySelectorAll('[data-open-wishlist]');
  const wishlistDrawer = document.getElementById('wishlist-drawer');
  const wishlistBackdrop = document.getElementById('wishlist-drawer-backdrop');
  const wishlistClose = document.querySelectorAll('[data-close-wishlist]');

  function openCart() {
    renderCartDrawerContent();
    if (cartDrawer) cartDrawer.classList.add('show');
    if (cartBackdrop) cartBackdrop.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    if (cartDrawer) cartDrawer.classList.remove('show');
    if (cartBackdrop) cartBackdrop.classList.remove('show');
    document.body.style.overflow = '';
  }

  function openWishlist() {
    renderWishlistDrawerContent();
    if (wishlistDrawer) wishlistDrawer.classList.add('show');
    if (wishlistBackdrop) wishlistBackdrop.classList.add('show');
    document.body.style.overflow = 'hidden';
  }

  function closeWishlist() {
    if (wishlistDrawer) wishlistDrawer.classList.remove('show');
    if (wishlistBackdrop) wishlistBackdrop.classList.remove('show');
    document.body.style.overflow = '';
  }

  cartButtons.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); openCart(); }));
  cartClose.forEach(btn => btn.addEventListener('click', closeCart));
  if (cartBackdrop) cartBackdrop.addEventListener('click', closeCart);

  wishlistButtons.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); openWishlist(); }));
  wishlistClose.forEach(btn => btn.addEventListener('click', closeWishlist));
  if (wishlistBackdrop) wishlistBackdrop.addEventListener('click', closeWishlist);

  window.openCartDrawer = openCart;
  window.openWishlistDrawer = openWishlist;
}

// Render Cart Drawer Content
function renderCartDrawerContent() {
  const body = document.getElementById('cart-drawer-items');
  const footer = document.getElementById('cart-drawer-footer');
  if (!body) return;

  const cart = vtStore.getCart();
  const totals = vtStore.getCartTotals();

  if (cart.length === 0) {
    body.innerHTML = `
      <div style="text-align:center; padding: 50px 0; color:var(--color-text-muted);">
        <i class="bi bi-bag" style="font-size: 48px; color:var(--color-gold); display:block; margin-bottom:16px;"></i>
        <h4 style="font-size:18px; margin-bottom:8px;">Your Shopping Bag is Empty</h4>
        <p style="font-size:13px; margin-bottom:24px;">Explore our signature luxury collections.</p>
        <a href="womens.html" class="btn-outline-gold">Shop Women's</a>
      </div>
    `;
    if (footer) footer.style.display = 'none';
    return;
  }

  if (footer) footer.style.display = 'block';

  body.innerHTML = cart.map((item, index) => `
    <div style="display:flex; gap:16px; padding-bottom:16px; margin-bottom:16px; border-bottom:1px solid var(--color-border);">
      <img src="${item.product.image}" alt="${item.product.name}" style="width:70px; height:90px; object-fit:cover; border-radius:2px;">
      <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="font-size:10px; color:var(--color-gold); font-weight:700; text-transform:uppercase;">${item.product.category}</div>
          <h5 style="font-size:14px; font-weight:700; margin:2px 0 4px; font-family:var(--font-serif);">${item.product.name}</h5>
          <div style="font-size:11px; color:var(--color-text-muted);">Size: <strong>${item.selectedSize}</strong> | Color: <strong>${item.selectedColor}</strong></div>
        </div>
        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
          <div style="font-weight:700; font-size:13px;">${vtStore.formatPrice(item.product.price)}</div>
          <div style="display:flex; align-items:center; gap:8px;">
            <button onclick="vtStore.updateCartQuantity(${index}, ${item.quantity - 1})" style="width:24px; height:24px; border:1px solid var(--color-border); background:#fff; cursor:pointer;">-</button>
            <span style="font-size:12px; font-weight:700;">${item.quantity}</span>
            <button onclick="vtStore.updateCartQuantity(${index}, ${item.quantity + 1})" style="width:24px; height:24px; border:1px solid var(--color-border); background:#fff; cursor:pointer;">+</button>
            <button onclick="vtStore.removeFromCart(${index})" style="border:none; background:none; color:var(--color-danger); margin-left:8px; cursor:pointer;" title="Remove"><i class="bi bi-trash"></i></button>
          </div>
        </div>
      </div>
    </div>
  `).join('');

  const subtotalEl = document.getElementById('cart-drawer-subtotal');
  if (subtotalEl) subtotalEl.innerText = vtStore.formatPrice(totals.subtotal);
}

// Render Wishlist Drawer Content
async function renderWishlistDrawerContent() {
  const body = document.getElementById('wishlist-drawer-items');
  if (!body) return;

  const wishlist = vtStore.getWishlist();
  if (wishlist.length === 0) {
    body.innerHTML = `
      <div style="text-align:center; padding: 50px 0; color:var(--color-text-muted);">
        <i class="bi bi-heart" style="font-size: 48px; color:var(--color-rose); display:block; margin-bottom:16px;"></i>
        <h4 style="font-size:18px; margin-bottom:8px;">Your Wishlist is Empty</h4>
        <p style="font-size:13px; margin-bottom:24px;">Save your favorite bespoke designs while browsing.</p>
        <a href="womens.html" class="btn-outline-gold">Explore Designs</a>
      </div>
    `;
    return;
  }

  const allProducts = window.EMBEDDED_PRODUCTS || (await VT_API.getProducts());
  const wishlistProds = allProducts.filter(p => wishlist.includes(p.id));

  body.innerHTML = wishlistProds.map(p => `
    <div style="display:flex; gap:16px; padding-bottom:16px; margin-bottom:16px; border-bottom:1px solid var(--color-border);">
      <img src="${p.image}" alt="${p.name}" style="width:70px; height:90px; object-fit:cover; border-radius:2px;">
      <div style="flex:1; display:flex; flex-direction:column; justify-content:space-between;">
        <div>
          <div style="font-size:10px; color:var(--color-gold); font-weight:700; text-transform:uppercase;">${p.category}</div>
          <h5 style="font-size:14px; font-weight:700; margin:2px 0 4px; font-family:var(--font-serif);">${p.name}</h5>
          <div style="font-weight:700; font-size:13px;">${vtStore.formatPrice(p.price)}</div>
        </div>
        <div style="display:flex; gap:8px; margin-top:8px;">
          <button onclick="handleWishlistMoveToBag('${p.id}')" class="btn-gold" style="padding:6px 14px; font-size:10px; flex:1;">Add to Bag</button>
          <button onclick="vtStore.toggleWishlist('${p.id}')" style="border:1px solid var(--color-border); background:#fff; padding:6px 10px; cursor:pointer;" title="Remove"><i class="bi bi-trash"></i></button>
        </div>
      </div>
    </div>
  `).join('');
}

window.handleWishlistMoveToBag = async function(productId) {
  const prod = await VT_API.getProductById(productId);
  if (prod) {
    const size = prod.sizes && prod.sizes.length > 0 ? prod.sizes[0] : 'M';
    const color = prod.colors && prod.colors.length > 0 ? prod.colors[0].name : 'Standard';
    vtStore.addToCart(prod, size, color, 1);
    vtStore.toggleWishlist(productId);
    showToast(`Added "${prod.name}" to your shopping bag!`);
  }
};

// 5. Live Search Modal
function initSearchModal() {
  const searchButtons = document.querySelectorAll('[data-open-search]');
  const searchModal = document.getElementById('search-modal');
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  const searchClose = document.getElementById('search-close');

  function openSearch() {
    if (searchModal) {
      searchModal.classList.add('show');
      setTimeout(() => { if (searchInput) searchInput.focus(); }, 150);
    }
  }

  function closeSearch() {
    if (searchModal) searchModal.classList.remove('show');
  }

  searchButtons.forEach(btn => btn.addEventListener('click', (e) => { e.preventDefault(); openSearch(); }));
  if (searchClose) searchClose.addEventListener('click', closeSearch);
  if (searchModal) {
    searchModal.addEventListener('click', (e) => {
      if (e.target === searchModal) closeSearch();
    });
  }

  if (searchInput && searchResults) {
    searchInput.addEventListener('input', async (e) => {
      const q = e.target.value.trim();
      if (!q) {
        searchResults.innerHTML = '<div style="text-align:center; padding:30px; color:var(--color-text-muted);">Type above to search couture dresses, sherwanis, kurtas, and silk fabrics...</div>';
        return;
      }

      const results = await VT_API.getProducts({ search: q, limit: 6 });

      if (results.length === 0) {
        searchResults.innerHTML = `<div style="text-align:center; padding:30px; color:var(--color-text-muted);">No luxury designs found matching "${q}".</div>`;
        return;
      }

      searchResults.innerHTML = results.map(p => `
        <a href="product-detail.html?id=${p.id}" style="display:flex; align-items:center; gap:16px; padding:12px 16px; border-bottom:1px solid var(--color-border); text-decoration:none; transition:0.2s;" onmouseenter="this.style.background='var(--color-bg-secondary)'" onmouseleave="this.style.background='none'">
          <img src="${p.image}" alt="${p.name}" style="width:50px; height:65px; object-fit:cover; border-radius:2px;">
          <div style="flex:1;">
            <div style="font-size:10px; color:var(--color-gold); font-weight:700; text-transform:uppercase;">${p.category} (${p.gender === 'womens' ? "Women's" : "Men's"})</div>
            <h5 style="font-size:15px; font-weight:700; margin:2px 0; color:var(--color-text-main); font-family:var(--font-serif);">${p.name}</h5>
            <div style="font-size:13px; font-weight:700; color:var(--color-gold);">${vtStore.formatPrice(p.price)}</div>
          </div>
          <i class="bi bi-arrow-right" style="color:var(--color-text-muted);"></i>
        </a>
      `).join('');
    });
  }
}

// 6. Luxury Quick View Modal
function initQuickViewModal() {
  let qvModal = document.getElementById('quick-view-modal');
  if (!qvModal) {
    qvModal = document.createElement('div');
    qvModal.id = 'quick-view-modal';
    qvModal.className = 'search-modal-backdrop quick-view-modal-backdrop';
    qvModal.innerHTML = `
      <div class="search-dialog quick-view-dialog" style="max-width: 860px; max-height: 90vh; overflow-y: auto;">
        <div style="position: absolute; top: 16px; right: 16px; z-index: 10;">
          <button class="icon-btn" id="quick-view-close" aria-label="Close modal" style="background: rgba(255,255,255,0.9); border-radius: 50%; width: 34px; height: 34px; box-shadow: var(--shadow-sm);"><i class="bi bi-x-lg"></i></button>
        </div>
        <div id="quick-view-modal-body" style="padding: 24px;">
          <div class="text-center py-5"><div class="spinner-border text-warning" role="status"></div></div>
        </div>
      </div>
    `;
    document.body.appendChild(qvModal);

    const closeBtn = qvModal.querySelector('#quick-view-close');
    closeBtn.addEventListener('click', closeQuickView);
    qvModal.addEventListener('click', (e) => {
      if (e.target === qvModal) closeQuickView();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && qvModal.classList.contains('show')) {
        closeQuickView();
      }
    });
  }

  function closeQuickView() {
    const modal = document.getElementById('quick-view-modal');
    if (modal) {
      modal.classList.remove('show');
      document.body.style.overflow = '';
    }
  }

  window.closeQuickView = closeQuickView;
  window.openQuickView = async function(productId, e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const modal = document.getElementById('quick-view-modal');
    const modalBody = document.getElementById('quick-view-modal-body');
    if (!modal || !modalBody) return;

    modalBody.innerHTML = '<div class="text-center py-5"><div class="spinner-border text-warning" role="status"></div><p style="margin-top:12px; color:var(--color-text-muted);">Loading couture details...</p></div>';
    modal.classList.add('show');
    document.body.style.overflow = 'hidden';

    const prod = await VT_API.getProductById(productId);
    if (!prod) {
      modalBody.innerHTML = '<div class="text-center py-4">Product details could not be loaded.</div>';
      return;
    }

    let selectedSize = prod.sizes && prod.sizes.length > 0 ? prod.sizes[0] : 'M';
    let selectedColor = prod.colors && prod.colors.length > 0 ? prod.colors[0].name : 'Standard';
    let qty = 1;

    const sizesHtml = (prod.sizes || ['S', 'M', 'L']).map(s => `
      <button type="button" class="qv-size-btn ${s === selectedSize ? 'active' : ''}" data-size="${s}">${s}</button>
    `).join('');

    const colorsHtml = (prod.colors || []).map(c => `
      <button type="button" class="qv-color-btn ${c.name === selectedColor ? 'active' : ''}" data-color="${c.name}" title="${c.name}" style="background-color: ${c.hex || '#000'};"></button>
    `).join('');

    modalBody.innerHTML = `
      <div class="row g-4">
        <div class="col-md-5">
          <div style="aspect-ratio: 4/5; max-height: 420px; overflow: hidden; border-radius: 2px; background: #f2ede4;">
            <img src="${prod.image}" alt="${prod.name}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
        </div>
        <div class="col-md-7 d-flex flex-column justify-content-between">
          <div>
            <div style="font-size: 11px; color: var(--color-gold); font-weight: 700; text-transform: uppercase; letter-spacing: 1.5px;">${prod.category}</div>
            <h3 style="font-family: var(--font-serif); font-size: 22px; margin: 4px 0 10px;">${prod.name}</h3>
            <div style="font-size: 18px; font-weight: 700; color: var(--color-text-main); margin-bottom: 12px;">
              ${vtStore.formatPrice(prod.price)}
              ${prod.originalPrice ? `<span class="price-original ms-2">${vtStore.formatPrice(prod.originalPrice)}</span>` : ''}
            </div>
            <p style="font-size: 13.5px; color: var(--color-text-muted); line-height: 1.6; margin-bottom: 16px;">${prod.description}</p>
            
            ${prod.fabric ? `<div style="font-size: 12px; margin-bottom: 6px;"><strong>Fabric:</strong> <span style="color:var(--color-text-muted);">${prod.fabric}</span></div>` : ''}
            ${prod.embroidery ? `<div style="font-size: 12px; margin-bottom: 14px;"><strong>Craftsmanship:</strong> <span style="color:var(--color-text-muted);">${prod.embroidery}</span></div>` : ''}

            <!-- Size Selector -->
            <div style="margin-bottom: 14px;">
              <label style="font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 6px;">Select Size</label>
              <div class="d-flex flex-wrap gap-2" id="qv-sizes-container">
                ${sizesHtml}
              </div>
            </div>

            <!-- Color Selector if available -->
            ${colorsHtml ? `
            <div style="margin-bottom: 16px;">
              <label style="font-size: 11.5px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; display: block; margin-bottom: 6px;">Atelier Color: <span id="qv-selected-color-label" style="font-weight:400; color:var(--color-text-muted);">${selectedColor}</span></label>
              <div class="d-flex flex-wrap gap-2" id="qv-colors-container">
                ${colorsHtml}
              </div>
            </div>
            ` : ''}
          </div>

          <!-- Actions -->
          <div style="border-top: 1px solid var(--color-border-subtle); padding-top: 16px; margin-top: 12px;">
            <div class="d-flex gap-3 align-items-center mb-3">
              <div style="display: inline-flex; align-items: center; border: 1px solid var(--color-border); border-radius: 2px;">
                <button type="button" id="qv-qty-minus" style="padding: 6px 12px; border: none; background: #fff; cursor: pointer;">-</button>
                <span id="qv-qty-display" style="padding: 6px 12px; font-weight: 700; font-size: 13px;">1</span>
                <button type="button" id="qv-qty-plus" style="padding: 6px 12px; border: none; background: #fff; cursor: pointer;">+</button>
              </div>
              <button type="button" id="qv-add-to-bag-btn" class="btn-gold flex-fill" style="padding: 12px 20px; font-size: 11.5px;">
                <i class="bi bi-bag-plus me-1"></i> Add to Shopping Bag
              </button>
            </div>
            <div class="d-flex justify-content-between align-items-center">
              <a href="product-detail.html?id=${prod.id}" style="font-size: 12px; color: var(--color-gold); font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
                View Full Product Page <i class="bi bi-arrow-right"></i>
              </a>
              <button type="button" class="wishlist-heart-btn position-static ${vtStore.isInWishlist(prod.id) ? 'active' : ''}" onclick="vtStore.toggleWishlist('${prod.id}')" title="Save to Wishlist" style="width:34px; height:34px;">
                <i class="bi ${vtStore.isInWishlist(prod.id) ? 'bi-heart-fill' : 'bi-heart'}"></i>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    // Hook up size clicks
    modalBody.querySelectorAll('.qv-size-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modalBody.querySelectorAll('.qv-size-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedSize = btn.getAttribute('data-size');
      });
    });

    // Hook up color clicks
    modalBody.querySelectorAll('.qv-color-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        modalBody.querySelectorAll('.qv-color-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedColor = btn.getAttribute('data-color');
        const colorLabel = modalBody.querySelector('#qv-selected-color-label');
        if (colorLabel) colorLabel.innerText = selectedColor;
      });
    });

    // Quantity buttons
    const minusBtn = modalBody.querySelector('#qv-qty-minus');
    const plusBtn = modalBody.querySelector('#qv-qty-plus');
    const qtyDisplay = modalBody.querySelector('#qv-qty-display');

    if (minusBtn && plusBtn && qtyDisplay) {
      minusBtn.addEventListener('click', () => {
        if (qty > 1) {
          qty--;
          qtyDisplay.innerText = qty;
        }
      });
      plusBtn.addEventListener('click', () => {
        qty++;
        qtyDisplay.innerText = qty;
      });
    }

    // Add to bag button
    const addBtn = modalBody.querySelector('#qv-add-to-bag-btn');
    if (addBtn) {
      addBtn.addEventListener('click', () => {
        vtStore.addToCart(prod, selectedSize, selectedColor, qty);
        showToast(`Added ${qty}x "${prod.name}" (${selectedSize}) to your bag!`, 'success');
        closeQuickView();
        window.openCartDrawer();
      });
    }
  };
}

// 7. Footer Newsletter
function initFooterNewsletter() {
  const form = document.getElementById('footer-newsletter-form');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      const email = input ? input.value.trim() : '';

      if (!email) return;

      const res = await VT_API.subscribeNewsletter(email);
      if (res.success) {
        showToast(res.message, 'success');
        input.value = '';
      } else {
        showToast(res.message || 'Subscription failed', 'error');
      }
    });
  }
}

// 8. Update Badge Counts
function updateBadgeCounts() {
  const cartBadges = document.querySelectorAll('.cart-count-badge');
  const wishlistBadges = document.querySelectorAll('.wishlist-count-badge');

  const cCount = vtStore.getCartCount();
  const wCount = vtStore.getWishlist().length;

  cartBadges.forEach(b => {
    b.innerText = cCount;
    b.style.display = cCount > 0 ? 'flex' : 'none';
  });

  wishlistBadges.forEach(b => {
    b.innerText = wCount;
    b.style.display = wCount > 0 ? 'flex' : 'none';
  });
}

// 9. Store Events Subscriber
function subscribeToStoreEvents() {
  vtStore.subscribe((event, payload) => {
    updateBadgeCounts();
    if (event === 'cart_change') {
      renderCartDrawerContent();
      if (window.renderCartPage) window.renderCartPage();
    }
    if (event === 'wishlist_change') {
      renderWishlistDrawerContent();
      if (payload.added) {
        showToast('Saved to your Wishlist!');
      } else {
        showToast('Removed from Wishlist.');
      }
      // Update heart icon states across active catalog page
      const hearts = document.querySelectorAll(`[data-wishlist-id="${payload.productId}"]`);
      hearts.forEach(h => {
        if (payload.added) {
          h.classList.add('active');
          const icon = h.querySelector('i');
          if (icon) { icon.classList.remove('bi-heart'); icon.classList.add('bi-heart-fill'); }
        } else {
          h.classList.remove('active');
          const icon = h.querySelector('i');
          if (icon) { icon.classList.remove('bi-heart-fill'); icon.classList.add('bi-heart'); }
        }
      });
    }
    if (event === 'currency_change') {
      renderCartDrawerContent();
      renderWishlistDrawerContent();
      if (window.renderCartPage) window.renderCartPage();
      if (window.renderProductDetailPage) window.renderProductDetailPage();
    }
  });
}

// 10. Shared Product Card Template Generator (Refined & Subtle Quick-View Integration)
window.renderProductCardHtml = function(p) {
  const isWish = vtStore.isInWishlist(p.id);
  const origPriceHtml = p.originalPrice ? `<span class="price-original">${vtStore.formatPrice(p.originalPrice)}</span>` : '';
  const badgeHtml = p.isNew 
    ? `<span class="product-badge-corner badge-new">New Arrival</span>` 
    : (p.isFeatured ? `<span class="product-badge-corner badge-gold">Haute Couture</span>` : '');

  // Ensure WebP optimization
  const optimizedImg = p.image.includes('?') ? (p.image.includes('fm=webp') ? p.image : p.image + '&fm=webp') : (p.image + '?fm=webp');

  return `
    <div class="product-card" data-product-id="${p.id}">
      <div class="product-image-box">
        ${badgeHtml}
        <button class="wishlist-heart-btn ${isWish ? 'active' : ''}" data-wishlist-id="${p.id}" onclick="vtStore.toggleWishlist('${p.id}')" title="Wishlist" aria-label="Save to Wishlist">
          <i class="bi ${isWish ? 'bi-heart-fill' : 'bi-heart'}"></i>
        </button>
        <a href="product-detail.html?id=${p.id}" title="${p.name}">
          <img src="${optimizedImg}" alt="${p.name} - Handcrafted South Asian luxury couture by MAMOONA" loading="lazy">
        </a>
        <div class="quick-view-overlay">
          <button type="button" class="quick-view-btn" onclick="window.openQuickView('${p.id}', event)">
            <i class="bi bi-eye me-1"></i> Quick View
          </button>
        </div>
      </div>
      <div class="product-info-box">
        <span class="product-category-text">${p.category}</span>
        <h4 class="product-title-text"><a href="product-detail.html?id=${p.id}">${p.name}</a></h4>
        <div class="product-price-row">
          <span class="price-current">${vtStore.formatPrice(p.price)}</span>
          ${origPriceHtml}
        </div>
      </div>
    </div>
  `;
};

// Global WhatsApp Floating Button
function initWhatsAppFloatButton() {
  if (!document.querySelector('.whatsapp-float-btn')) {
    const btn = document.createElement('a');
    btn.href = 'https://wa.me/923171954797';
    btn.className = 'whatsapp-float-btn';
    btn.target = '_blank';
    btn.rel = 'noopener noreferrer';
    btn.setAttribute('aria-label', 'Contact us on WhatsApp 03171954797');
    btn.innerHTML = '<i class="bi bi-whatsapp"></i>';
    document.body.appendChild(btn);
  }
}
