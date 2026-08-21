const express = require('express');
const router = express.Router();
const { pool, getProductsFromJson } = require('../config/db');

// GET /api/products — Supports filtering, search, sorting & pagination
router.get('/', async (req, res) => {
  const { gender, category, minPrice, maxPrice, search, sort, isFeatured, isNew, isBestSeller, size, limit } = req.query;

  try {
    if (pool) {
      let sql = 'SELECT p.* FROM products p WHERE 1=1';
      const params = [];

      if (gender && gender !== 'all') {
        sql += ' AND LOWER(p.gender) = ?';
        params.push(gender.toLowerCase());
      }

      if (category && category !== 'All') {
        sql += ' AND LOWER(p.category_name) = ?';
        params.push(category.toLowerCase());
      }

      if (minPrice) {
        sql += ' AND p.price >= ?';
        params.push(Number(minPrice));
      }

      if (maxPrice) {
        sql += ' AND p.price <= ?';
        params.push(Number(maxPrice));
      }

      if (isFeatured === 'true') {
        sql += ' AND p.is_featured = 1';
      }

      if (isNew === 'true') {
        sql += ' AND p.is_new = 1';
      }

      if (isBestSeller === 'true') {
        sql += ' AND p.is_best_seller = 1';
      }

      if (search) {
        sql += ' AND (LOWER(p.name) LIKE ? OR LOWER(p.description) LIKE ? OR LOWER(p.category_name) LIKE ? OR LOWER(p.fabric) LIKE ? OR LOWER(p.embroidery) LIKE ?)';
        const q = `%${search.toLowerCase()}%`;
        params.push(q, q, q, q, q);
      }

      if (size && size !== 'All') {
        sql += ' AND p.id IN (SELECT product_id FROM product_sizes WHERE LOWER(size_name) = ?)';
        params.push(size.toLowerCase());
      }

      // Sorting
      if (sort === 'price-asc') sql += ' ORDER BY p.price ASC';
      else if (sort === 'price-desc') sql += ' ORDER BY p.price DESC';
      else if (sort === 'rating') sql += ' ORDER BY p.rating DESC, p.review_count DESC';
      else if (sort === 'newest') sql += ' ORDER BY p.is_new DESC, p.created_at DESC';
      else sql += ' ORDER BY p.is_featured DESC, p.is_best_seller DESC, p.id ASC';

      if (limit) {
        sql += ' LIMIT ?';
        params.push(Number(limit));
      }

      const [rows] = await pool.query(sql, params);

      if (rows && rows.length > 0) {
        // Fetch colors and sizes
        const productIds = rows.map(r => r.id);
        const [colors] = await pool.query('SELECT product_id, color_name as name, color_hex as hex FROM product_colors WHERE product_id IN (?)', [productIds]);
        const [sizes] = await pool.query('SELECT product_id, size_name FROM product_sizes WHERE product_id IN (?)', [productIds]);

        const result = rows.map(r => ({
          id: r.id,
          gender: r.gender,
          name: r.name,
          category: r.category_name,
          price: Number(r.price),
          originalPrice: r.original_price ? Number(r.original_price) : null,
          description: r.description,
          fabric: r.fabric,
          embroidery: r.embroidery,
          image: r.image,
          secondaryImage: r.secondary_image,
          isNew: Boolean(r.is_new),
          isFeatured: Boolean(r.is_featured),
          isBestSeller: Boolean(r.is_best_seller),
          rating: Number(r.rating),
          reviewCount: Number(r.review_count),
          sku: r.sku,
          stock: Number(r.stock),
          colors: colors.filter(c => c.product_id === r.id).map(c => ({ name: c.name, hex: c.hex })),
          sizes: sizes.filter(s => s.product_id === r.id).map(s => s.size_name)
        }));

        return res.json({ success: true, count: result.length, data: result, source: 'mysql' });
      }
    }
  } catch (err) {
    console.log('[Node MySQL Fallback]: Falling back to products.json dataset. Error:', err.message);
  }

  // Fallback to JSON
  let products = getProductsFromJson();

  if (gender && gender !== 'all') {
    products = products.filter(p => p.gender.toLowerCase() === gender.toLowerCase());
  }

  if (category && category !== 'All') {
    products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
  }

  if (minPrice) products = products.filter(p => p.price >= Number(minPrice));
  if (maxPrice) products = products.filter(p => p.price <= Number(maxPrice));
  if (isFeatured === 'true') products = products.filter(p => p.isFeatured);
  if (isNew === 'true') products = products.filter(p => p.isNew);
  if (isBestSeller === 'true') products = products.filter(p => p.isBestSeller);

  if (search) {
    const q = search.toLowerCase();
    products = products.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.fabric && p.fabric.toLowerCase().includes(q)) ||
      (p.embroidery && p.embroidery.toLowerCase().includes(q))
    );
  }

  if (size && size !== 'All') {
    products = products.filter(p => p.sizes && p.sizes.includes(size));
  }

  if (sort === 'price-asc') products.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') products.sort((a, b) => b.price - a.price);
  else if (sort === 'rating') products.sort((a, b) => (b.rating || 0) - (a.rating || 0));
  else if (sort === 'newest') products.sort((a, b) => (b.isNew ? 1 : 0) - (a.isNew ? 1 : 0));

  if (limit) products = products.slice(0, Number(limit));

  res.json({ success: true, count: products.length, data: products, source: 'json' });
});

// GET /api/products/:id — Single product
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    if (pool) {
      const [rows] = await pool.query('SELECT * FROM products WHERE id = ? LIMIT 1', [id]);
      if (rows && rows.length > 0) {
        const r = rows[0];
        const [colors] = await pool.query('SELECT color_name as name, color_hex as hex FROM product_colors WHERE product_id = ?', [id]);
        const [sizes] = await pool.query('SELECT size_name FROM product_sizes WHERE product_id = ?', [id]);
        const [reviews] = await pool.query('SELECT id, author, rating, comment, verified, review_date as date FROM product_reviews WHERE product_id = ? ORDER BY created_at DESC', [id]);

        return res.json({
          success: true,
          data: {
            id: r.id,
            gender: r.gender,
            name: r.name,
            category: r.category_name,
            price: Number(r.price),
            originalPrice: r.original_price ? Number(r.original_price) : null,
            description: r.description,
            fabric: r.fabric,
            embroidery: r.embroidery,
            image: r.image,
            secondaryImage: r.secondary_image,
            isNew: Boolean(r.is_new),
            isFeatured: Boolean(r.is_featured),
            isBestSeller: Boolean(r.is_best_seller),
            rating: Number(r.rating),
            reviewCount: Number(r.review_count),
            sku: r.sku,
            stock: Number(r.stock),
            colors: colors.map(c => ({ name: c.name, hex: c.hex })),
            sizes: sizes.map(s => s.size_name),
            reviews
          }
        });
      }
    }
  } catch (err) {
    // Fallback
  }

  const products = getProductsFromJson();
  const product = products.find(p => p.id === id);

  if (!product) {
    return res.status(404).json({ success: false, message: 'Product not found' });
  }

  res.json({ success: true, data: product });
});

module.exports = router;
