/**
 * MAMOONA — Cart Page Controller
 */

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
  initCartPromoForm();
});

function renderCartPage() {
  const container = document.getElementById('cart-page-content');
  if (!container) return;

  const cart = vtStore.getCart();
  const totals = vtStore.getCartTotals();

  if (cart.length === 0) {
    container.innerHTML = `
      <div style="text-align:center; padding: 80px 20px; background:var(--color-bg-secondary); border-radius:4px;">
        <i class="bi bi-bag" style="font-size: 56px; color:var(--color-gold); display:block; margin-bottom:16px;"></i>
        <h2 style="font-size:28px; margin-bottom:12px; font-family:var(--font-serif);">Your Shopping Bag is Empty</h2>
        <p style="color:var(--color-text-muted); font-size:15px; margin-bottom:32px; max-width:480px; margin-left:auto; margin-right:auto;">
          Explore our handcrafted South Asian couture collections and discover timeless regal silhouettes.
        </p>
        <div style="display:flex; gap:16px; justify-content:center;">
          <a href="womens.html" class="btn-gold">Shop Women's</a>
          <a href="mens.html" class="btn-dark">Shop Men's</a>
        </div>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <div class="row g-5">
      <!-- Items List (Left Column) -->
      <div class="col-lg-8">
        <div style="border:1px solid var(--color-border); border-radius:4px; overflow:hidden; background:#fff;">
          <div class="cart-table-wrap">
            <table class="table align-middle mb-0" style="font-size:14px;">
              <thead style="background:var(--color-bg-secondary); border-bottom:1px solid var(--color-border); font-family:var(--font-nav); font-size:11px; text-transform:uppercase; letter-spacing:1px;">
                <tr>
                  <th style="padding:16px 20px;">Design</th>
                  <th style="padding:16px 12px;">Price</th>
                  <th style="padding:16px 12px; text-align:center;">Quantity</th>
                  <th style="padding:16px 12px; text-align:right;">Subtotal</th>
                  <th style="padding:16px 16px;"></th>
                </tr>
              </thead>
              <tbody>
                ${cart.map((item, idx) => `
                  <tr style="border-bottom:1px solid var(--color-border-subtle);">
                    <td style="padding:20px;">
                      <div style="display:flex; gap:16px; align-items:center;">
                        <a href="product-detail.html?id=${item.product.id}">
                          <img src="${item.product.image}" alt="${item.product.name}" style="width:65px; height:85px; object-fit:cover; border-radius:2px;">
                        </a>
                        <div>
                          <div style="font-size:10px; color:var(--color-gold); font-weight:700; text-transform:uppercase;">${item.product.category}</div>
                          <h5 style="font-size:15px; font-weight:700; margin:2px 0 6px; font-family:var(--font-serif);">
                            <a href="product-detail.html?id=${item.product.id}">${item.product.name}</a>
                          </h5>
                          <div style="font-size:12px; color:var(--color-text-muted);">
                            Size: <strong>${item.selectedSize}</strong> | Color: <strong>${item.selectedColor}</strong>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style="padding:20px 12px; font-weight:600;">
                      ${vtStore.formatPrice(item.product.price)}
                    </td>
                    <td style="padding:20px 12px; text-align:center;">
                      <div style="display:inline-flex; align-items:center; border:1px solid var(--color-border); border-radius:2px; background:#fff;">
                        <button onclick="vtStore.updateCartQuantity(${idx}, ${item.quantity - 1})" style="width:30px; height:32px; border:none; background:#fff; cursor:pointer;">-</button>
                        <span style="padding:0 10px; font-weight:700; font-size:13px;">${item.quantity}</span>
                        <button onclick="vtStore.updateCartQuantity(${idx}, ${item.quantity + 1})" style="width:30px; height:32px; border:none; background:#fff; cursor:pointer;">+</button>
                      </div>
                    </td>
                    <td style="padding:20px 12px; text-align:right; font-weight:700;">
                      ${vtStore.formatPrice(item.product.price * item.quantity)}
                    </td>
                    <td style="padding:20px 16px; text-align:right;">
                      <button onclick="vtStore.removeFromCart(${idx})" style="border:none; background:none; color:var(--color-danger); cursor:pointer; font-size:16px;" title="Remove from bag">
                        <i class="bi bi-trash"></i>
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div style="padding:16px 20px; background:var(--color-bg-secondary); display:flex; justify-content:space-between; align-items:center;">
            <a href="womens.html" style="font-size:13px; font-weight:700; text-transform:uppercase; letter-spacing:1px; color:var(--color-text-main); display:inline-flex; align-items:center; gap:6px;">
              <i class="bi bi-arrow-left"></i> Continue Shopping
            </a>
            <button onclick="vtStore.clearCart()" style="border:none; background:none; color:var(--color-text-muted); font-size:12px; cursor:pointer; text-decoration:underline;">
              Clear Bag
            </button>
          </div>
        </div>
      </div>

      <!-- Order Summary (Right Column) -->
      <div class="col-lg-4">
        <div style="border:1px solid var(--color-border); border-radius:4px; padding:28px; background:var(--color-bg-secondary);">
          <h3 style="font-size:20px; font-family:var(--font-serif); margin-bottom:20px; border-bottom:1px solid var(--color-border); padding-bottom:12px;">
            Order Summary
          </h3>

          <div style="display:flex; flex-direction:column; gap:14px; font-size:14px; margin-bottom:24px;">
            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--color-text-muted);">Bag Subtotal</span>
              <span style="font-weight:600;">${vtStore.formatPrice(totals.subtotal)}</span>
            </div>

            ${totals.appliedPromo ? `
              <div style="display:flex; justify-content:space-between; color:var(--color-success); font-weight:600;">
                <span>Promo (${totals.appliedPromo.code} - ${totals.appliedPromo.discountPercent}%)</span>
                <span>-${vtStore.formatPrice(totals.discount)}</span>
              </div>
            ` : ''}

            <div style="display:flex; justify-content:space-between;">
              <span style="color:var(--color-text-muted);">Estimated Delivery</span>
              <span style="font-weight:600;">${totals.shippingFee === 0 ? '<span style="color:var(--color-success)">Free Worldwide</span>' : vtStore.formatPrice(totals.shippingFee)}</span>
            </div>

            <div style="border-top:1px solid var(--color-border); padding-top:14px; display:flex; justify-content:space-between; font-size:18px; font-weight:700;">
              <span style="font-family:var(--font-serif);">Total Amount</span>
              <span style="color:var(--color-gold);">${vtStore.formatPrice(totals.total)}</span>
            </div>
          </div>

          <!-- Promo Code Input -->
          <div style="margin-bottom:24px; border-top:1px solid var(--color-border); padding-top:20px;">
            <label style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:1px; display:block; margin-bottom:8px;">
              Have a VIP Promo Code?
            </label>
            ${totals.appliedPromo ? `
              <div style="display:flex; justify-content:space-between; align-items:center; background:#e8f5e9; padding:10px 14px; border-radius:2px; font-size:12px; color:#2e7d32;">
                <span><strong>${totals.appliedPromo.code}</strong> applied (${totals.appliedPromo.discountPercent}% off)</span>
                <button onclick="vtStore.removePromo()" style="border:none; background:none; color:var(--color-danger); cursor:pointer; font-weight:700;">Remove</button>
              </div>
            ` : `
              <form id="cart-promo-form" style="display:flex; gap:8px;">
                <input type="text" id="cart-promo-input" placeholder="e.g. VELVET10" style="flex:1; padding:10px 14px; border:1px solid var(--color-border); border-radius:2px; font-size:13px; text-transform:uppercase; outline:none;">
                <button type="submit" class="btn-dark" style="padding:10px 18px; font-size:11px;">Apply</button>
              </form>
            `}
          </div>

          <!-- Checkout CTA -->
          <a href="checkout.html" class="btn-gold" style="width:100%; text-align:center; padding:16px;">
            <i class="bi bi-shield-lock"></i> Proceed to Haute Checkout
          </a>

          <div style="text-align:center; font-size:11px; color:var(--color-text-muted); margin-top:16px; display:flex; justify-content:center; align-items:center; gap:8px;">
            <i class="bi bi-lock-fill"></i> 256-Bit Encrypted Secure Checkout
          </div>
        </div>
      </div>
    </div>
  `;

  // Re-bind promo form
  const promoForm = document.getElementById('cart-promo-form');
  if (promoForm) {
    promoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('cart-promo-input');
      const res = vtStore.applyPromo(input.value);
      if (res.success) {
        showToast(`Promo code "${res.promo.code}" applied successfully!`, 'success');
      } else {
        showToast(res.message, 'error');
      }
    });
  }
}

function initCartPromoForm() {
  // handled in renderCartPage
}

window.renderCartPage = renderCartPage;
