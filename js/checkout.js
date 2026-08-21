/**
 * MAMOONA — Checkout Page Controller
 */

let selectedPayment = 'Cash on Delivery';

document.addEventListener('DOMContentLoaded', () => {
  renderCheckoutSummary();
  initPaymentSelection();
  initCheckoutForm();
});

function renderCheckoutSummary() {
  const summaryEl = document.getElementById('checkout-items-summary');
  const totalsEl = document.getElementById('checkout-totals-summary');
  if (!summaryEl) return;

  const cart = vtStore.getCart();
  const totals = vtStore.getCartTotals();

  if (cart.length === 0) {
    window.location.href = 'cart.html';
    return;
  }

  summaryEl.innerHTML = cart.map(item => `
    <div style="display:flex; gap:14px; padding-bottom:12px; margin-bottom:12px; border-bottom:1px solid var(--color-border-subtle); align-items:center;">
      <div style="position:relative;">
        <img src="${item.product.image}" alt="${item.product.name}" style="width:50px; height:65px; object-fit:cover; border-radius:2px;">
        <span style="position:absolute; top:-6px; right:-6px; background:var(--color-bg-dark); color:#fff; font-size:10px; width:18px; height:18px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700;">${item.quantity}</span>
      </div>
      <div style="flex:1;">
        <h5 style="font-size:13.5px; font-weight:700; margin:0 0 2px; font-family:var(--font-serif);">${item.product.name}</h5>
        <div style="font-size:11px; color:var(--color-text-muted);">Size: <strong>${item.selectedSize}</strong> | Color: <strong>${item.selectedColor}</strong></div>
      </div>
      <div style="font-size:13px; font-weight:700;">${vtStore.formatPrice(item.product.price * item.quantity)}</div>
    </div>
  `).join('');

  if (totalsEl) {
    totalsEl.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:10px; font-size:13.5px;">
        <div style="display:flex; justify-content:space-between;">
          <span style="color:var(--color-text-muted);">Subtotal</span>
          <span>${vtStore.formatPrice(totals.subtotal)}</span>
        </div>
        ${totals.appliedPromo ? `
          <div style="display:flex; justify-content:space-between; color:var(--color-success); font-weight:600;">
            <span>VIP Promo (${totals.appliedPromo.code})</span>
            <span>-${vtStore.formatPrice(totals.discount)}</span>
          </div>
        ` : ''}
        <div style="display:flex; justify-content:space-between;">
          <span style="color:var(--color-text-muted);">Worldwide Express Shipping</span>
          <span>${totals.shippingFee === 0 ? '<strong style="color:var(--color-success)">Free</strong>' : vtStore.formatPrice(totals.shippingFee)}</span>
        </div>
        <div style="border-top:1px solid var(--color-border); padding-top:12px; display:flex; justify-content:space-between; font-size:17px; font-weight:700;">
          <span style="font-family:var(--font-serif);">Grand Total</span>
          <span style="color:var(--color-gold);">${vtStore.formatPrice(totals.total)}</span>
        </div>
      </div>
    `;
  }
}

function initPaymentSelection() {
  const options = document.querySelectorAll('[data-payment-method]');
  options.forEach(opt => {
    opt.addEventListener('click', () => {
      options.forEach(o => {
        o.classList.remove('active');
        o.style.borderColor = 'var(--color-border)';
        o.style.background = '#fff';
      });
      opt.classList.add('active');
      opt.style.borderColor = 'var(--color-gold)';
      opt.style.background = 'var(--color-gold-light)';
      selectedPayment = opt.getAttribute('data-payment-method');

      // Toggle Card Inputs if Card is selected
      const cardInputs = document.getElementById('card-fields-container');
      if (cardInputs) {
        cardInputs.style.display = selectedPayment === 'Credit / Debit Card' ? 'block' : 'none';
      }
    });
  });
}

function initCheckoutForm() {
  const form = document.getElementById('checkout-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fullName = document.getElementById('chk-fullname').value.trim();
    const email = document.getElementById('chk-email').value.trim();
    const phone = document.getElementById('chk-phone').value.trim();
    const address = document.getElementById('chk-address').value.trim();
    const city = document.getElementById('chk-city').value.trim();
    const postalCode = document.getElementById('chk-postal').value.trim();
    const country = document.getElementById('chk-country').value.trim();
    const notes = document.getElementById('chk-notes') ? document.getElementById('chk-notes').value.trim() : '';

    if (!fullName || !email || !phone || !address || !city) {
      showToast('Please fill in all required shipping fields.', 'error');
      return;
    }

    const submitBtn = document.getElementById('place-order-btn');
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="spinner-border spinner-border-sm me-2"></span> Confirming Haute Couture Order...`;
    }

    const cart = vtStore.getCart();
    const totals = vtStore.getCartTotals();

    const payload = {
      customer: {
        fullName,
        email,
        phone,
        address,
        city,
        postalCode,
        country
      },
      items: cart,
      subtotal: totals.subtotal,
      discount: totals.discount,
      shippingFee: totals.shippingFee,
      totalAmount: totals.total,
      currency: vtStore.getCurrency(),
      paymentMethod: selectedPayment,
      orderNotes: notes
    };

    try {
      const res = await VT_API.createOrder(payload);
      if (res.success) {
        // Save order details to sessionStorage for immediate receipt rendering
        const completedOrder = {
          orderId: res.orderId,
          ...payload,
          createdAt: new Date().toISOString()
        };
        sessionStorage.setItem('vt_last_order', JSON.stringify(completedOrder));
        vtStore.addOrder(completedOrder);

        // Clear cart
        vtStore.clearCart();

        // Redirect to confirmation page
        window.location.href = `order-confirmation.html?id=${res.orderId}`;
      } else {
        showToast(res.message || 'Order creation failed', 'error');
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = `Place Order`;
        }
      }
    } catch (err) {
      showToast('Error communicating with order server. Please try again.', 'error');
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `Place Order`;
      }
    }
  });
}
