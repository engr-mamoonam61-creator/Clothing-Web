/**
 * MAMOONA — Home Page Controller
 */

document.addEventListener('DOMContentLoaded', async () => {
  await loadHomeProducts();
});

async function loadHomeProducts() {
  const featuredContainer = document.getElementById('home-featured-grid');
  const newArrivalsContainer = document.getElementById('home-new-arrivals-grid');
  const bestSellersContainer = document.getElementById('home-best-sellers-grid');

  const products = window.EMBEDDED_PRODUCTS || (await VT_API.getProducts());

  if (featuredContainer) {
    const featured = products.filter(p => p.isFeatured).slice(0, 4);
    featuredContainer.innerHTML = featured.map(p => window.renderProductCardHtml(p)).join('');
  }

  if (newArrivalsContainer) {
    const newArrivals = products.filter(p => p.isNew).slice(0, 4);
    newArrivalsContainer.innerHTML = newArrivals.map(p => window.renderProductCardHtml(p)).join('');
  }

  if (bestSellersContainer) {
    const bestSellers = products.filter(p => p.isBestSeller).slice(0, 4);
    bestSellersContainer.innerHTML = bestSellers.map(p => window.renderProductCardHtml(p)).join('');
  }
}

window.renderCurrentPage = loadHomeProducts;
