/**
 * MAMOONA — Universal API Client
 * Seamlessly interfaces with Node.js Express REST API, PHP/MySQL, or embedded fallback
 */

const VT_API = {
  // Determine best API endpoint base
  async getActiveBaseUrl() {
    try {
      const res = await fetch(`${CONFIG.NODE_API_BASE}/health`, { signal: AbortSignal.timeout(1000) });
      if (res.ok) return { type: 'node', base: CONFIG.NODE_API_BASE };
    } catch (e) {}

    try {
      const res = await fetch(`${CONFIG.PHP_API_BASE}/index.php`, { signal: AbortSignal.timeout(1000) });
      if (res.ok) return { type: 'php', base: CONFIG.PHP_API_BASE };
    } catch (e) {}

    return { type: 'local', base: '' };
  },

  // 1. Fetch Products with Filters
  async getProducts(params = {}) {
    const active = await this.getActiveBaseUrl();
    const query = new URLSearchParams();
    Object.keys(params).forEach(k => {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
        query.append(k, params[k]);
      }
    });

    if (active.type === 'node') {
      try {
        const res = await fetch(`${active.base}/products?${query.toString()}`);
        if (res.ok) {
          const json = await res.json();
          return json.data || [];
        }
      } catch (err) {}
    } else if (active.type === 'php') {
      try {
        const res = await fetch(`${active.base}/products.php?${query.toString()}`);
        if (res.ok) {
          const json = await res.json();
          return json.data || [];
        }
      } catch (err) {}
    }

    // Local embedded dataset fallback
    let list = window.EMBEDDED_PRODUCTS || [];
    if (params.gender && params.gender !== 'all') {
      list = list.filter(p => p.gender.toLowerCase() === params.gender.toLowerCase());
    }
    if (params.category && params.category !== 'All') {
      list = list.filter(p => p.category.toLowerCase() === params.category.toLowerCase());
    }
    if (params.minPrice) list = list.filter(p => p.price >= Number(params.minPrice));
    if (params.maxPrice) list = list.filter(p => p.price <= Number(params.maxPrice));
    if (params.isFeatured) list = list.filter(p => p.isFeatured);
    if (params.isNew) list = list.filter(p => p.isNew);
    if (params.isBestSeller) list = list.filter(p => p.isBestSeller);
    if (params.size && params.size !== 'All') {
      list = list.filter(p => p.sizes && p.sizes.includes(params.size));
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) || 
        p.category.toLowerCase().includes(q) ||
        (p.fabric && p.fabric.toLowerCase().includes(q)) ||
        (p.embroidery && p.embroidery.toLowerCase().includes(q))
      );
    }
    if (params.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (params.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (params.sort === 'rating') list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    else if (params.sort === 'newest') list.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

    if (params.limit) list = list.slice(0, Number(params.limit));

    return list;
  },

  // 2. Fetch Single Product
  async getProductById(id) {
    const active = await this.getActiveBaseUrl();

    if (active.type === 'node') {
      try {
        const res = await fetch(`${active.base}/products/${id}`);
        if (res.ok) {
          const json = await res.json();
          return json.data;
        }
      } catch (err) {}
    } else if (active.type === 'php') {
      try {
        const res = await fetch(`${active.base}/product-detail.php?id=${id}`);
        if (res.ok) {
          const json = await res.json();
          return json.data;
        }
      } catch (err) {}
    }

    const list = window.EMBEDDED_PRODUCTS || [];
    return list.find(p => p.id === id) || null;
  },

  // 3. Create Order
  async createOrder(payload) {
    const active = await this.getActiveBaseUrl();

    if (active.type === 'node') {
      try {
        const res = await fetch(`${active.base}/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err) {}
    } else if (active.type === 'php') {
      try {
        const res = await fetch(`${active.base}/orders.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err) {}
    }

    // Local simulated order
    const orderId = 'VT-' + Date.now().toString().slice(-6) + '-' + Math.floor(100 + Math.random() * 900);
    const localOrder = {
      order_id: orderId,
      ...payload,
      orderStatus: 'Confirmed',
      createdAt: new Date().toISOString()
    };
    return {
      success: true,
      message: 'Thank you! Your haute couture order has been placed.',
      orderId,
      data: localOrder
    };
  },

  // 4. Newsletter Subscribe
  async subscribeNewsletter(email) {
    const active = await this.getActiveBaseUrl();

    if (active.type === 'node') {
      try {
        const res = await fetch(`${active.base}/newsletter`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        return await res.json();
      } catch (err) {}
    } else if (active.type === 'php') {
      try {
        const res = await fetch(`${active.base}/newsletter.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        return await res.json();
      } catch (err) {}
    }

    return {
      success: true,
      message: 'Welcome to the Mamoona VIP Atelier! Promo code VELVET10 active.',
      promoCode: 'VELVET10'
    };
  },

  // 5. Contact Form
  async submitContact(payload) {
    const active = await this.getActiveBaseUrl();

    if (active.type === 'node') {
      try {
        const res = await fetch(`${active.base}/contact`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err) {}
    } else if (active.type === 'php') {
      try {
        const res = await fetch(`${active.base}/contact.php`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        return await res.json();
      } catch (err) {}
    }

    return {
      success: true,
      message: 'Thank you! Your concierge inquiry has been registered.'
    };
  },

  // 6. Return / Exchange Request — Real Backend Persistence
  async submitReturnRequest(formDataOrPayload) {
    const active = await this.getActiveBaseUrl();
    const isFormData = formDataOrPayload instanceof FormData;

    if (active.type === 'node') {
      try {
        const fetchOptions = {
          method: 'POST',
          body: isFormData ? formDataOrPayload : JSON.stringify(formDataOrPayload)
        };
        if (!isFormData) {
          fetchOptions.headers = { 'Content-Type': 'application/json' };
        }

        const res = await fetch(`${active.base}/orders/returns`, fetchOptions);
        const json = await res.json();
        return json;
      } catch (err) {
        return {
          success: false,
          message: 'Unable to connect to the atelier server. Please verify your connection and try again.'
        };
      }
    } else if (active.type === 'php') {
      try {
        const fetchOptions = {
          method: 'POST',
          body: isFormData ? formDataOrPayload : JSON.stringify(formDataOrPayload)
        };
        if (!isFormData) {
          fetchOptions.headers = { 'Content-Type': 'application/json' };
        }

        const res = await fetch(`${active.base}/returns.php`, fetchOptions);
        const json = await res.json();
        return json;
      } catch (err) {
        return {
          success: false,
          message: 'Unable to connect to the atelier server. Please verify your connection and try again.'
        };
      }
    }

    // If no backend is active, report error honestly (DO NOT fake success via localStorage)
    return {
      success: false,
      message: 'The atelier server is currently offline. Please ensure the backend API server is running.'
    };
  },


  async getReturnRequests(query) {
    const active = await this.getActiveBaseUrl();

    if (active.type === 'node') {
      try {
        const res = await fetch(`${active.base}/orders/returns?query=${encodeURIComponent(query)}`);
        if (res.ok) {
          const json = await res.json();
          return json.data || [];
        }
      } catch (err) {}
    }

    const localList = vtStore.getReturnRequests();
    if (!query) return localList;
    return localList.filter(r => 
      (r.orderId && r.orderId.toLowerCase().includes(query.toLowerCase())) ||
      (r.referenceId && r.referenceId.toLowerCase().includes(query.toLowerCase())) ||
      (r.id && r.id.toLowerCase().includes(query.toLowerCase())) ||
      (r.customerName && r.customerName.toLowerCase().includes(query.toLowerCase()))
    );
  },

  // 7. Legacy Customer Exchange Request
  async submitExchange(payload) {
    return this.submitReturnRequest(payload);
  },

  async getOrderExchanges(orderId) {
    return this.getReturnRequests(orderId);
  }
};

