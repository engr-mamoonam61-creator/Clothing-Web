/**
 * MAMOONA — Product Detail Controller
 */

let currentProduct = null;
let selectedSize = 'M';
let selectedColor = 'Standard';
let selectedQuantity = 1;

document.addEventListener('DOMContentLoaded', async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = urlParams.get('id') || 'w001';

  await loadProductDetails(productId);
});

async function loadProductDetails(id) {
  const container = document.getElementById('product-detail-wrapper');
  if (!container) return;

  container.innerHTML = `<div style="text-align:center; padding:100px 0;"><div class="spinner-border text-warning" role="status"></div><p style="margin-top:16px;">Loading bespoke details...</p></div>`;

  currentProduct = await VT_API.getProductById(id);

  if (!currentProduct) {
    container.innerHTML = `
      <div style="text-align:center; padding:100px 0;">
        <h2 style="font-size:28px; margin-bottom:12px;">Design Not Found</h2>
        <p style="color:var(--color-text-muted); margin-bottom:24px;">The haute couture creation you requested is currently unavailable.</p>
        <a href="womens.html" class="btn-gold">Browse Collections</a>
      </div>
    `;
    return;
  }

  // Set defaults
  selectedSize = currentProduct.sizes && currentProduct.sizes.length > 0 ? currentProduct.sizes[0] : 'M';
  selectedColor = currentProduct.colors && currentProduct.colors.length > 0 ? currentProduct.colors[0].name : 'Standard';
  selectedQuantity = 1;

  renderProductView();
  loadRelatedProducts();
}

function renderProductView() {
  const container = document.getElementById('product-detail-wrapper');
  if (!container || !currentProduct) return;

  const p = currentProduct;
  const isWish = vtStore.isInWishlist(p.id);
  const origPriceHtml = p.originalPrice ? `<span class="price-original" style="font-size:20px;">${vtStore.formatPrice(p.originalPrice)}</span>` : '';

  // Breadcrumbs
  const breadcrumbGender = p.gender === 'womens' ? "Women's Collection" : "Men's Collection";
  const breadcrumbGenderLink = p.gender === 'womens' ? "womens.html" : "mens.html";

  // Reviews HTML
  const reviewsList = p.reviews && p.reviews.length > 0 ? p.reviews : [
    { author: 'Saira Bano', rating: 5, date: '2026-06-15', comment: 'Exquisite hand embroidery and fabric drape. Wore this to a festive gala and received endless compliments!' },
    { author: 'Faiza Tariq', rating: 5, date: '2026-05-28', comment: 'The quality of silk and zardozi detailing is unmatched. Luxury stitching and prompt international delivery.' }
  ];

  container.innerHTML = `
    <!-- Breadcrumb -->
    <nav style="font-size:12px; color:var(--color-text-muted); margin-bottom:32px; display:flex; gap:8px; align-items:center;">
      <a href="index.html" style="color:inherit;">Home</a>
      <span>/</span>
      <a href="${breadcrumbGenderLink}" style="color:inherit;">${breadcrumbGender}</a>
      <span>/</span>
      <span style="color:var(--color-text-main); font-weight:600;">${p.name}</span>
    </nav>

    <!-- Product Grid -->
    <div class="product-detail-grid" style="display:grid; grid-template-columns: 1.1fr 1fr; gap:60px; margin-bottom:80px;">
      
      <!-- Gallery Column -->
      <div>
        <div style="aspect-ratio:3/4; border-radius:4px; overflow:hidden; background:#f2ede4; box-shadow:var(--shadow-md); margin-bottom:16px;">
          <img id="main-product-img" src="${p.image}" alt="${p.name}" style="width:100%; height:100%; object-fit:cover;">
        </div>
      </div>

      <!-- Info & Ordering Column -->
      <div style="display:flex; flex-direction:column;">
        <span class="product-category-text" style="font-size:12px; margin-bottom:6px;">${p.category} (${p.gender === 'womens' ? "Women's" : "Men's"})</span>
        <h1 style="font-size:36px; line-height:1.2; margin-bottom:12px; font-family:var(--font-serif);">${p.name}</h1>
        
        <!-- Ratings & Stock -->
        <div style="display:flex; align-items:center; gap:16px; margin-bottom:20px; font-size:13px;">
          <div style="display:flex; align-items:center; gap:4px; color:var(--color-gold);">
            <i class="bi bi-star-fill"></i>
            <span style="font-weight:700; color:var(--color-text-main);">${p.rating || 5.0}</span>
            <span style="color:var(--color-text-muted);">(${p.reviewCount || reviewsList.length} reviews)</span>
          </div>
          <span style="color:var(--color-border);">|</span>
          <span style="color:var(--color-text-muted);">SKU: <strong>${p.sku}</strong></span>
          <span style="color:var(--color-border);">|</span>
          <span style="color:var(--color-success); font-weight:600;"><i class="bi bi-check2"></i> In Stock (${p.stock || 12} units available)</span>
        </div>

        <!-- Price -->
        <div style="display:flex; align-items:baseline; gap:16px; margin-bottom:24px;">
          <span class="price-current" style="font-size:30px; color:var(--color-text-main);">${vtStore.formatPrice(p.price)}</span>
          ${origPriceHtml}
        </div>

        <!-- Description -->
        <p style="font-size:15px; color:var(--color-text-muted); line-height:1.8; margin-bottom:28px;">
          ${p.description}
        </p>

        <!-- Size Selector -->
        <div style="margin-bottom:24px;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <label style="font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase;">Select Size</label>
            <button onclick="openSizeGuideModal()" style="border:none; background:none; color:var(--color-gold); font-size:12px; font-weight:700; cursor:pointer; display:inline-flex; align-items:center; gap:4px;">
              <i class="bi bi-rulers"></i> Size Guide
            </button>
          </div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;" id="detail-size-pills">
            ${(p.sizes || ['S','M','L','XL']).map(s => `
              <button class="size-pill-btn ${s === selectedSize ? 'active' : ''}" onclick="handleSizeSelect('${s}')" style="padding:10px 18px; border:1px solid ${s === selectedSize ? 'var(--color-gold)' : 'var(--color-border)'}; background:${s === selectedSize ? 'var(--color-gold-light)' : '#fff'}; font-weight:700; font-size:13px; cursor:pointer; border-radius:2px; color:${s === selectedSize ? 'var(--color-gold-hover)' : 'inherit'};">
                ${s}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Color Selector -->
        <div style="margin-bottom:32px;">
          <label style="font-size:12px; font-weight:700; letter-spacing:1px; text-transform:uppercase; display:block; margin-bottom:10px;">
            Color Variation: <strong id="detail-selected-color-name">${selectedColor}</strong>
          </label>
          <div style="display:flex; gap:12px;" id="detail-color-swatches">
            ${(p.colors || [{ name: 'Royal Gold', hex: '#c5993a' }]).map(c => `
              <button title="${c.name}" onclick="handleColorSelect('${c.name}')" style="width:32px; height:32px; border-radius:50%; background:${c.hex}; border:2px solid ${c.name === selectedColor ? 'var(--color-gold)' : '#fff'}; box-shadow:0 0 0 1px var(--color-border); cursor:pointer; display:flex; align-items:center; justify-content:center;">
                ${c.name === selectedColor ? '<i class="bi bi-check text-white"></i>' : ''}
              </button>
            `).join('')}
          </div>
        </div>

        <!-- Quantity & Add to Cart -->
        <div style="display:flex; gap:16px; margin-bottom:32px;">
          <div style="display:flex; align-items:center; border:1px solid var(--color-border); border-radius:2px;">
            <button onclick="handleQtyChange(-1)" style="width:44px; height:50px; border:none; background:#fff; font-size:18px; cursor:pointer;">-</button>
            <span id="detail-qty-display" style="padding:0 16px; font-weight:700; font-size:15px;">${selectedQuantity}</span>
            <button onclick="handleQtyChange(1)" style="width:44px; height:50px; border:none; background:#fff; font-size:18px; cursor:pointer;">+</button>
          </div>

          <button onclick="handleDetailAddToCart()" class="btn-gold" style="flex:1; height:50px; font-size:13px;">
            <i class="bi bi-bag-plus"></i> Add to Shopping Bag
          </button>

          <button id="detail-wishlist-btn" onclick="handleDetailWishlistToggle()" class="icon-btn" style="width:50px; height:50px; border:1px solid var(--color-border); border-radius:2px; color:${isWish ? 'var(--color-rose)' : 'inherit'}; font-size:20px;" title="Wishlist">
            <i class="bi ${isWish ? 'bi-heart-fill' : 'bi-heart'}"></i>
          </button>
        </div>

        <!-- Value Badges -->
        <div style="border-top:1px solid var(--color-border); padding-top:24px; display:grid; grid-template-columns: repeat(3, 1fr); gap:16px; font-size:12px; color:var(--color-text-muted);">
          <div style="display:flex; align-items:center; gap:8px;"><i class="bi bi-truck" style="color:var(--color-gold); font-size:18px;"></i><span>Complimentary Global Delivery</span></div>
          <div style="display:flex; align-items:center; gap:8px;"><i class="bi bi-shield-check" style="color:var(--color-gold); font-size:18px;"></i><span>100% Pure Silk & Velvet</span></div>
          <div style="display:flex; align-items:center; gap:8px;"><i class="bi bi-arrow-counterclockwise" style="color:var(--color-gold); font-size:18px;"></i><span>14-Day Bespoke Exchange</span></div>
        </div>

      </div>
    </div>

    <!-- Craftsmanship & Reviews Tabs -->
    <div style="margin-bottom:80px;">
      <div style="display:flex; gap:32px; border-bottom:1px solid var(--color-border); margin-bottom:32px;">
        <button id="tab-btn-craft" onclick="switchDetailTab('craft')" style="padding:14px 0; border:none; background:none; font-family:var(--font-serif); font-size:18px; font-weight:700; cursor:pointer; color:var(--color-gold); border-bottom:2px solid var(--color-gold);">
          Craftsmanship & Fabric Specifications
        </button>
        <button id="tab-btn-reviews" onclick="switchDetailTab('reviews')" style="padding:14px 0; border:none; background:none; font-family:var(--font-serif); font-size:18px; font-weight:700; cursor:pointer; color:var(--color-text-muted); border-bottom:2px solid transparent;">
          Patron Reviews (${reviewsList.length})
        </button>
      </div>

      <!-- Craft Content -->
      <div id="tab-content-craft">
        <div style="background:var(--color-bg-secondary); padding:32px; border-radius:4px; border:1px solid var(--color-border); display:grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap:24px;">
          <div>
            <h4 style="font-size:14px; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px; color:var(--color-gold);">Fabric Composition</h4>
            <p style="font-size:14px; color:var(--color-text-main); margin:0;">${p.fabric || 'Pure Organza, Mulberry Silk & Raw Silk'}</p>
          </div>
          <div>
            <h4 style="font-size:14px; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px; color:var(--color-gold);">Embroidery Technique</h4>
            <p style="font-size:14px; color:var(--color-text-main); margin:0;">${p.embroidery || 'Master Handworked Zardozi, Tilla Metallic Wire, Crystal Dabka'}</p>
          </div>
          <div>
            <h4 style="font-size:14px; text-transform:uppercase; letter-spacing:1px; margin-bottom:8px; color:var(--color-gold);">Care Instructions</h4>
            <p style="font-size:14px; color:var(--color-text-main); margin:0;">Dry clean only. Store in protective velvet garment bag provided.</p>
          </div>
        </div>
      </div>

      <!-- Reviews Content -->
      <div id="tab-content-reviews" style="display:none;">
        <div style="display:flex; flex-direction:column; gap:20px;">
          ${reviewsList.map(r => `
            <div style="padding:20px; background:#fff; border:1px solid var(--color-border); border-radius:4px;">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <div style="font-weight:700; font-size:15px; font-family:var(--font-serif);">${r.author} <span style="font-size:11px; color:var(--color-success); font-weight:600; margin-left:6px;"><i class="bi bi-patch-check-fill"></i> Verified Patron</span></div>
                <div style="color:var(--color-gold); font-size:13px;">${'★'.repeat(r.rating || 5)}</div>
              </div>
              <p style="font-size:14px; color:var(--color-text-muted); margin:0 0 6px;">"${r.comment}"</p>
              <div style="font-size:11px; color:var(--color-text-light);">${r.date || 'June 2026'}</div>
            </div>
          `).join('')}
        </div>
      </div>
    </div>

    <!-- Related Products -->
    <div>
      <div style="margin-bottom:32px;">
        <span class="section-tag">Curated Recommendations</span>
        <h2 class="section-title">Complementary Couture Pieces</h2>
      </div>
      <div class="row g-4" id="related-products-grid"></div>
    </div>
  `;
}

async function loadRelatedProducts() {
  const container = document.getElementById('related-products-grid');
  if (!container || !currentProduct) return;

  const all = window.EMBEDDED_PRODUCTS || (await VT_API.getProducts());
  const related = all
    .filter(p => p.gender === currentProduct.gender && p.id !== currentProduct.id)
    .slice(0, 4);

  container.innerHTML = related.map(p => `
    <div class="col-6 col-lg-3">
      ${window.renderProductCardHtml(p)}
    </div>
  `).join('');
}

window.handleSizeSelect = function(sz) {
  selectedSize = sz;
  renderProductView();
};

window.handleColorSelect = function(cName) {
  selectedColor = cName;
  renderProductView();
};

window.handleQtyChange = function(delta) {
  selectedQuantity = Math.max(1, selectedQuantity + delta);
  const display = document.getElementById('detail-qty-display');
  if (display) display.innerText = selectedQuantity;
};

window.handleDetailAddToCart = function() {
  if (!currentProduct) return;
  vtStore.addToCart(currentProduct, selectedSize, selectedColor, selectedQuantity);
  showToast(`Added ${selectedQuantity}x "${currentProduct.name}" to shopping bag!`, 'success');
  window.openCartDrawer();
};

window.handleDetailWishlistToggle = function() {
  if (!currentProduct) return;
  const added = vtStore.toggleWishlist(currentProduct.id);
  const btn = document.getElementById('detail-wishlist-btn');
  if (btn) {
    btn.style.color = added ? 'var(--color-rose)' : 'inherit';
    btn.innerHTML = `<i class="bi ${added ? 'bi-heart-fill' : 'bi-heart'}"></i>`;
  }
};

window.switchDetailTab = function(tab) {
  const craftBtn = document.getElementById('tab-btn-craft');
  const revBtn = document.getElementById('tab-btn-reviews');
  const craftContent = document.getElementById('tab-content-craft');
  const revContent = document.getElementById('tab-content-reviews');

  if (tab === 'craft') {
    craftBtn.style.color = 'var(--color-gold)';
    craftBtn.style.borderBottomColor = 'var(--color-gold)';
    revBtn.style.color = 'var(--color-text-muted)';
    revBtn.style.borderBottomColor = 'transparent';
    craftContent.style.display = 'block';
    revContent.style.display = 'none';
  } else {
    revBtn.style.color = 'var(--color-gold)';
    revBtn.style.borderBottomColor = 'var(--color-gold)';
    craftBtn.style.color = 'var(--color-text-muted)';
    craftBtn.style.borderBottomColor = 'transparent';
    revContent.style.display = 'block';
    craftContent.style.display = 'none';
  }
};

window.renderProductDetailPage = renderProductView;

// Size Guide Modal Helper
window.openSizeGuideModal = function() {
  const modalEl = document.getElementById('size-guide-modal');
  if (modalEl) {
    const modal = new bootstrap.Modal(modalEl);
    modal.show();
  }
};
