# ⚜️ MAMOONA — Full-Stack Haute Couture Platform

> 🌐 **Live Website:** [https://engr-mamoonam61-creator.github.io/Clothing-Web/](https://engr-mamoonam61-creator.github.io/Clothing-Web/)

A complete, production-grade full-stack fashion e-commerce platform for **MAMOONA** built with:
- **Live Deployment:** [https://engr-mamoonam61-creator.github.io/Clothing-Web/](https://engr-mamoonam61-creator.github.io/Clothing-Web/)
- **Frontend:** HTML5, CSS3, Bootstrap 5.3, Vanilla JavaScript, Google Fonts (`Playfair Display`, `Cormorant Garamond`, `DM Sans`), Bootstrap Icons & Lucide Icons.
- **Backend Service Layer:** Node.js + Express REST API (`/api/products`, `/api/orders`, `/api/newsletter`, `/api/contact`).
- **Database Engine:** PHP + MySQL (PDO with UTF-8 support and JSON fallback).
- **Product Catalog:** 60 Bespoke Luxury Products (30 Women's + 30 Men's) with full fabric, embroidery, sizes, color swatches, SKUs, and reviews.

---

## 1. Project Folder Structure

```
velvet-thread-fullstack/
├── database/
│   ├── schema.sql                   # Complete MySQL table schemas (8 tables with constraints & indexes)
│   ├── seed.sql                     # Seed data with all 60 products, sizes, colors, and reviews
│   └── products.json                # Standalone fallback product catalog
├── backend-php/
│   ├── config/
│   │   └── database.php             # PDO MySQL connection class with utf8mb4 & CORS headers
│   ├── api/
│   │   ├── products.php             # GET products with search, category, price, size, sort, and pagination
│   │   ├── product-detail.php       # GET single product by ID with full colors, sizes & reviews
│   │   ├── orders.php               # POST create order & GET order by ID (transaction-safe)
│   │   ├── newsletter.php           # POST subscribe email with duplicate check
│   │   ├── contact.php              # POST contact/concierge inquiry
│   │   └── seed.php                 # PHP script to auto-initialize & populate database from browser/CLI
│   └── index.php                    # PHP API router & health check
├── backend-node/
│   ├── package.json                 # Express, cors, dotenv, axios, mysql2
│   ├── server.js                    # Express REST API routing & static file server on port 5000
│   ├── config/
│   │   └── db.js                    # MySQL2 pool configuration & JSON fallback adapter
│   └── routes/
│       ├── products.js              # /api/products endpoints
│       ├── orders.js                # /api/orders endpoints
│       ├── newsletter.js            # /api/newsletter endpoints
│       └── contact.js               # /api/contact endpoints
├── public/
│   ├── css/
│   │   ├── style.css                # Mamoona bespoke couture design system & theme
│   │   └── responsive.css           # Mobile & tablet micro-refinements
│   ├── js/
│   │   ├── config.js                # Exchange rates (PKR, USD, GBP, AED), API base URLs, promo codes
│   │   ├── data-fallback.js         # Embedded 60-product dataset for offline & local execution
│   │   ├── store.js                 # Cart, Wishlist, Currency state management in LocalStorage
│   │   ├── api.js                   # Universal API client supporting Node.js, PHP, or local data
│   │   ├── main.js                  # Header, Drawers, Currency switcher, Search modal, Toasts
│   │   ├── home.js                  # Home page product injector
│   │   ├── catalog.js               # Women's, Men's, New Arrivals with dynamic filter & sort
│   │   ├── product-detail.js        # High-res gallery, swatches, size guide modal, reviews tabs
│   │   ├── cart.js                  # Shopping bag calculations & promo code `VELVET10`
│   │   └── checkout.js              # Checkout form validation, order submission, receipt generator
│   ├── index.html                   # Luxury Home Page
│   ├── womens.html                  # Women's Collection (30 items, filtering & sorting)
│   ├── mens.html                    # Men's Collection (30 items, filtering & sorting)
│   ├── new-arrivals.html            # New Arrivals Page
│   ├── product-detail.html          # Bespoke Product Detail Page
│   ├── cart.html                    # Shopping Bag Page
│   ├── checkout.html                # Multi-option Checkout (COD, Card, Wire)
│   ├── order-confirmation.html      # Order Success & Printable Invoice
│   ├── about.html                   # Atelier & Brand Story
│   ├── contact.html                 # Concierge & Boutique Locations
│   ├── faq.html                     # Frequently Asked Questions Accordion
│   ├── size-guide.html              # Measurement Charts (Inches & CM for Men/Women)
│   ├── shipping-returns.html        # Global Shipping & Returns Policy
│   ├── privacy-policy.html          # Privacy Policy
│   └── terms.html                   # Terms & Conditions
├── package.json                     # Root scripts for running frontend, Node backend & PHP server
└── README.md                        # Complete documentation & setup instructions
```

---

## 2. Complete MySQL Database Configuration

### Database Details:
- **Database Name:** `velvet_thread_db`
- **Default Host:** `127.0.0.1` (or `localhost`)
- **Default Port:** `3306`
- **Default Username:** `root`
- **Default Password:** *(empty/blank)*

### Setting up the Database (Choose ANY of the 3 Methods):

#### Method A: Using the Automatic PHP Browser/CLI Seeder (Easiest)
1. Start your local PHP server or Apache in XAMPP/WAMP.
2. In terminal run:
   ```bash
   php backend-php/api/seed.php
   ```
   *OR open in browser:* `http://localhost:8000/api/seed.php`
3. It will automatically create `velvet_thread_db`, execute `schema.sql`, and populate all 60 products!

#### Method B: Using MySQL Command Line
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p velvet_thread_db < database/seed.sql
```

#### Method C: Using phpMyAdmin
1. Open `http://localhost/phpmyadmin`
2. Create a new database named `velvet_thread_db` (Collation: `utf8mb4_unicode_ci`).
3. Click **Import**, choose `database/schema.sql`, and click **Go**.
4. Click **Import**, choose `database/seed.sql`, and click **Go**.

---

## 3. How to Run the Project Locally

### Step 1: Install Dependencies (Only needed once)
```bash
npm install
```

---

### Step 2: Start the Backend REST API Server (Node.js Express)
```bash
npm run server
```
> The Node.js Express server starts on: **`http://localhost:5000`**
> It also serves the entire frontend website directly at `http://localhost:5000`.

---

### Step 3: Start the PHP + MySQL Server (Optional / Secondary API)
```bash
npm run php
```
> The PHP API server starts on: **`http://localhost:8000`**

---

### Step 4: Access the Website in Your Browser
- **Via Node Server:** `http://localhost:5000`
- **Via Local File:** Open `public/index.html` directly in any web browser.

---

## 4. API Endpoints Documentation

All endpoints return standard **JSON** data and include standard CORS headers:

| Method | Node.js Endpoint | PHP Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/products` | `/api/products.php` | Get all products with filters (`gender`, `category`, `size`, `minPrice`, `maxPrice`, `sort`, `search`, `limit`) |
| **GET** | `/api/products/:id` | `/api/product-detail.php?id=:id` | Get single product by ID with full colors, sizes, and reviews |
| **POST** | `/api/orders` | `/api/orders.php` | Create a new order (saves into database & generates order reference) |
| **GET** | `/api/orders/:id` | `/api/orders.php?id=:id` | Retrieve placed order details and items invoice |
| **POST** | `/api/newsletter` | `/api/newsletter.php` | Subscribe email to VIP newsletter & receive `VELVET10` coupon |
| **POST** | `/api/contact` | `/api/contact.php` | Submit concierge / customer service inquiries |
| **GET** | `/api/health` | `/api/index.php` | API status and database connectivity check |
| **GET** | *N/A* | `/api/seed.php` | Auto-seed MySQL database with all 60 products |

---

## 5. Complete 60-Product Catalog Breakdown

### Women's Haute Couture (30 Products):
1. **Embroidered Collection (5 items):** Zardozi Gowns, Organza Cutwork, Mirror-work Lehengas, Tilla Threadwork Formals.
2. **Luxury Velvet Formals (5 items):** Royal Micro-Velvet Suits, Embossed Velvet Kurtas, Antique Zari Ensembles.
3. **Ready-to-Wear Pret (5 items):** Pure Raw Silk Kurtas, Scalloped Organza Tunics, Contemporary Pret Sets.
4. **Unstitched Silk Ensembles (5 items):** 3-Piece Mulberry Silk Suits, Digital Chiffon Dupatta Sets, Jacquard Weaves.
5. **Festive Bridal & Formals (5 items):** Benarsi Silk Anarkalis, Freshwater Pearl Dupatta Ensembles, Heavy Peshwas.
6. **Casual Lawn (5 items):** Supima Cotton Lawn, Schiffli Chikankari Tunics, Printed Summer Pret.

### Men's Royal Couture (30 Products):
1. **Royal Sherwanis (5 items):** Handcrafted Jamawar Sherwanis, Raw Silk Wedding Sherwanis, Ivory Zari Groom Sets.
2. **Luxury Kurtas (5 items):** Raw Silk Collar-Tilla Kurtas, Egyptian Cotton Kurtas, Textured Silk Pret.
3. **Shalwar Kameez Suits (5 items):** Classic 2-Piece Tropical Worsted Suits, High-Twist Pima Cotton Kameez.
4. **Formal Waistcoat Sets (5 items):** Banarasi Brocade Waistcoats, Embroidered Raw Silk Waistcoat Ensembles.
5. **Casual Pret (5 items):** Textured Cotton Casual Kurtas, Relaxed-Fit Pret, Summer Silk Blends.
6. **Linen & Festive (5 items):** Pure Irish Linen Suits, Festive Embroidered Short Kurtas, Ceremonial Sets.

---

## 6. Verification & Testing Checklist

- [x] **Frontend Stack:** Built strictly with HTML5, CSS3, Bootstrap 5.3, and Vanilla JavaScript (No React dependencies).
- [x] **Catalog Volume:** All 60 bespoke products (30 Women's + 30 Men's) with images, prices, descriptions, fabric, embroidery, sizes, colors, SKUs, and reviews.
- [x] **15 Responsive Pages:** All navigation links, footers, and cards route seamlessly.
- [x] **Live Currency Conversion:** Real-time price conversion for `PKR`, `USD`, `GBP`, and `AED`.
- [x] **Dynamic Filtering & Sorting:** Filter by category, size, price range slider, search keyword, and sort by price/rating/newest.
- [x] **Wishlist System:** Heart toggle, slide-out drawer, and move-to-bag functionality.
- [x] **Shopping Bag:** Live quantity modifiers, subtotal/shipping calculations, and item deletion.
- [x] **VIP Promo Code:** Promo code `VELVET10` calculates and applies 10% discount.
- [x] **Multi-Option Checkout:** Full validation with COD, Credit/Debit Card, and Bank Wire Transfer.
- [x] **Order Confirmation & Invoice:** Confetti celebration screen, order ID generation, and printable invoice.
- [x] **Database Integration:** Node.js Express + PHP/MySQL database architecture with complete SQL schema, seeding, and JSON fallback engine.
- [x] **Forms Connected:** Newsletter and Contact forms submit to database and provide instant toast feedback.
>>>>>>> b250e8a (Initial commit)
