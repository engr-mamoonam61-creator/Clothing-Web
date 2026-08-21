/**
 * MAMOONA — Reactive State Store (LocalStorage-backed)
 */

class Store {
  constructor() {
    this.currency = localStorage.getItem('vt_currency') || CONFIG.DEFAULT_CURRENCY;
    this.cart = JSON.parse(localStorage.getItem('vt_cart') || '[]');
    this.wishlist = JSON.parse(localStorage.getItem('vt_wishlist') || '[]');
    this.appliedPromo = JSON.parse(localStorage.getItem('vt_promo') || 'null');
    this.listeners = [];
  }

  subscribe(callback) {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notify(event, payload) {
    this.listeners.forEach(cb => cb(event, payload));
  }

  // Currency
  setCurrency(currCode) {
    if (CONFIG.CURRENCIES[currCode]) {
      this.currency = currCode;
      localStorage.setItem('vt_currency', currCode);
      this.notify('currency_change', currCode);
    }
  }

  getCurrency() {
    return this.currency;
  }

  formatPrice(amountPKR) {
    const num = Number(amountPKR) || 0;
    const config = CONFIG.CURRENCIES[this.currency] || CONFIG.CURRENCIES.PKR;
    const converted = num * config.rate;

    if (this.currency === 'PKR') {
      return config.prefix + Math.round(converted).toLocaleString();
    } else if (this.currency === 'AED') {
      return config.prefix + Math.round(converted).toLocaleString();
    } else {
      return config.prefix + converted.toFixed(2);
    }
  }

  // Wishlist
  toggleWishlist(productId) {
    const idx = this.wishlist.indexOf(productId);
    let added = false;
    if (idx > -1) {
      this.wishlist.splice(idx, 1);
    } else {
      this.wishlist.push(productId);
      added = true;
    }
    localStorage.setItem('vt_wishlist', JSON.stringify(this.wishlist));
    this.notify('wishlist_change', { wishlist: this.wishlist, productId, added });
    return added;
  }

  isInWishlist(productId) {
    return this.wishlist.includes(productId);
  }

  getWishlist() {
    return this.wishlist;
  }

  // Cart
  addToCart(product, size = 'M', color = 'Standard', quantity = 1) {
    const existingIndex = this.cart.findIndex(
      item => item.product.id === product.id && item.selectedSize === size && item.selectedColor === color
    );

    if (existingIndex > -1) {
      this.cart[existingIndex].quantity += Number(quantity);
    } else {
      this.cart.push({
        product,
        selectedSize: size,
        selectedColor: color,
        quantity: Number(quantity)
      });
    }

    this.saveCart();
    this.notify('cart_change', { cart: this.cart, action: 'add', item: product });
  }

  updateCartQuantity(index, quantity) {
    if (this.cart[index]) {
      if (quantity <= 0) {
        this.cart.splice(index, 1);
      } else {
        this.cart[index].quantity = Number(quantity);
      }
      this.saveCart();
      this.notify('cart_change', { cart: this.cart, action: 'update' });
    }
  }

  removeFromCart(index) {
    if (this.cart[index]) {
      const removed = this.cart.splice(index, 1);
      this.saveCart();
      this.notify('cart_change', { cart: this.cart, action: 'remove', item: removed });
    }
  }

  clearCart() {
    this.cart = [];
    this.appliedPromo = null;
    this.saveCart();
    localStorage.removeItem('vt_promo');
    this.notify('cart_change', { cart: this.cart, action: 'clear' });
  }

  saveCart() {
    localStorage.setItem('vt_cart', JSON.stringify(this.cart));
  }

  getCart() {
    return this.cart;
  }

  getCartCount() {
    return this.cart.reduce((total, item) => total + (item.quantity || 1), 0);
  }

  getCartSubtotal() {
    return this.cart.reduce((sum, item) => sum + (item.product.price * item.quantity), 0);
  }

  // Promo Code
  applyPromo(code) {
    const trimmed = (code || '').toUpperCase().trim();
    if (CONFIG.PROMO_CODES[trimmed]) {
      this.appliedPromo = {
        code: trimmed,
        ...CONFIG.PROMO_CODES[trimmed]
      };
      localStorage.setItem('vt_promo', JSON.stringify(this.appliedPromo));
      this.notify('promo_applied', this.appliedPromo);
      return { success: true, promo: this.appliedPromo };
    }
    return { success: false, message: 'Invalid promo code. Try VELVET10' };
  }

  removePromo() {
    this.appliedPromo = null;
    localStorage.removeItem('vt_promo');
    this.notify('promo_removed', null);
  }

  getAppliedPromo() {
    return this.appliedPromo;
  }

  getCartTotals() {
    const subtotal = this.getCartSubtotal();
    let discount = 0;

    if (this.appliedPromo) {
      discount = (subtotal * this.appliedPromo.discountPercent) / 100;
    }

    const afterDiscount = subtotal - discount;
    const shippingFee = (afterDiscount >= CONFIG.FREE_SHIPPING_THRESHOLD_PKR || subtotal === 0) 
      ? 0 
      : CONFIG.STANDARD_SHIPPING_FEE_PKR;
      
    const total = afterDiscount + shippingFee;

    return {
      subtotal,
      discount,
      shippingFee,
      total,
      appliedPromo: this.appliedPromo
    };
  }

  // Orders & Exchanges Persistence
  getOrders() {
    return JSON.parse(localStorage.getItem('vt_orders') || '[]');
  }

  addOrder(order) {
    const orders = this.getOrders();
    orders.unshift(order);
    localStorage.setItem('vt_orders', JSON.stringify(orders));
    this.notify('order_added', order);
  }

  getExchanges() {
    return JSON.parse(localStorage.getItem('vt_exchanges') || '[]');
  }

  getReturnRequests() {
    const list = JSON.parse(localStorage.getItem('vt_returns') || '[]');
    const legacyExchanges = this.getExchanges();
    return [...list, ...legacyExchanges];
  }

  saveReturnRequest(payload) {
    const list = JSON.parse(localStorage.getItem('vt_returns') || '[]');
    const refId = payload.referenceId || payload.id || ('VT-RET-' + Date.now().toString().slice(-6));
    
    const newReq = {
      ...payload,
      id: refId,
      referenceId: refId,
      status: payload.status || 'Under Review',
      createdAt: payload.createdAt || new Date().toISOString()
    };

    list.unshift(newReq);
    localStorage.setItem('vt_returns', JSON.stringify(list));
    this.notify('return_created', newReq);

    return {
      success: true,
      message: 'Your return/exchange request has been submitted successfully. Our team will review your request and contact you shortly.',
      referenceId: refId,
      data: newReq
    };
  }

  getExchangeForOrderItem(orderId, productId) {
    const exchanges = this.getReturnRequests();
    return exchanges.find(ex => ex.orderId === orderId && (ex.productId === productId || !productId));
  }

  createExchangeRequest(orderId, productId, reason, comments = '') {
    return this.saveReturnRequest({
      orderId,
      productId,
      reason,
      preferredAction: 'Exchange with same item',
      comments
    });
  }
}

// Global Store Instance
window.vtStore = new Store();

