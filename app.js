  // Curated brand lists per category (used for homepage brand chips)
  const BRAND_LISTS = {
    bags: [
      'HP', 'American Tourister', 'Samsonite', 'Safari', 'VIP Industries', 'Skybags', 'Wildcraft',
      'Adidas', 'Nike', 'Puma', 'Fastrack', 'Lavie', 'Da Milano', 'Baggit', 'Caprese', 'Hidesign',
      'Targus', 'Dell', 'Lenovo', 'Wenger (SwissGear)', 'Tommy Hilfiger', 'Aldo', 'Zara',
      'Decathlon (Quechua, Forclaz)', 'Van Heusen', 'Carlton', 'Delsey', 'Aristocrat', 'Police', 'Allen Solly'
    ]
  };
// AllMRT - Flipkart-like UI interactions
(function() {
  const INR = n => `₹${n.toLocaleString('en-IN')}`;
  const byId = id => document.getElementById(id);
  const LS_KEYS = {
    PRODUCTS: 'allmrt_products_v1',
    ORDERS: 'allmrt_orders_v1',
    USERS: 'allmrt_users_v1',
    STATS: 'allmrt_stats_v1',
  };
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const AUTH_KEYS = {
    CURRENT: 'allmrt_current_user_v1'
  };

  // Year in footer
  byId('year').textContent = new Date().getFullYear();

  // Show current user menu in header if logged in
  (function initCurrentUserHeader(){
    const loginLink = document.getElementById('loginBtn');
    const userMenu = document.getElementById('userMenu');
    const userMenuBtn = document.getElementById('userMenuBtn');
    const logoutLink = document.getElementById('logoutLink');
    if (!loginLink || !userMenu) return;
    const current = load(AUTH_KEYS.CURRENT, null);
    if (current && current.name) {
      // Show dropdown and hide Login
      userMenu.classList.remove('hidden');
      const first = current.name.split(' ')[0];
      if (current.avatar) {
        userMenuBtn.innerHTML = `<img src="${current.avatar}" alt="avatar" style="width:22px;height:22px;border-radius:50%;object-fit:cover;margin-right:6px;vertical-align:middle;border:1px solid var(--border);"> Hi, ${first} ▾`;
      } else {
        userMenuBtn.textContent = `Hi, ${first} ▾`;
      }
      loginLink.classList.add('hidden');
      // Logout
      if (logoutLink) {
        logoutLink.addEventListener('click', (e) => {
          e.preventDefault();
          const doLogout = confirm('Logout from this device?');
          if (doLogout) {
            localStorage.removeItem(AUTH_KEYS.CURRENT);
            window.location.reload();
          }
        });
      }
    } else {
      // Not logged in
      userMenu.classList.add('hidden');
      loginLink.classList.remove('hidden');
    }
  })();

  // Sample data (seed if empty)
  const defaultProducts = {
    'bags': [
      { id: 'b1', brand: 'Wildcraft', title: 'Wildcraft 44L Backpack', price: 1599, mrp: 2999, img: 'https://picsum.photos/seed/bag_wc/300/300' },
      { id: 'b2', brand: 'American Tourister', title: 'American Tourister Duffel', price: 1999, mrp: 3499, img: 'https://picsum.photos/seed/duffel_at/300/300' },
      { id: 'b3', brand: 'HP', title: 'HP 15.6" Laptop Backpack', price: 1899, mrp: 2999, img: 'https://picsum.photos/seed/hp_bag/300/300' },
      { id: 'b7', brand: 'Lenovo', title: 'Lenovo Laptop Sleeve 15.6"', price: 699, mrp: 1299, img: 'https://picsum.photos/seed/sleeve15/300/300' },
      { id: 'b4', brand: 'Safari', title: 'Safari Travel Trolley 65cm', price: 3499, mrp: 5999, img: 'https://picsum.photos/seed/trolley65/300/300' },
      { id: 'b5', brand: 'Generic', title: 'Leather Messenger Bag', price: 2499, mrp: 3999, img: 'https://picsum.photos/seed/messenger/300/300' },
      { id: 'b6', brand: 'Generic', title: 'Gym Duffle Bag', price: 1199, mrp: 1999, img: 'https://picsum.photos/seed/gymduff/300/300' }
    ],
    'clothing': [
      { id: 'c1', brand: 'Basics', title: 'Men\'s Cotton T-Shirt', price: 499, mrp: 899, img: 'https://picsum.photos/seed/tee_men/300/300' },
      { id: 'c2', brand: 'Biba', title: 'Women\'s Kurta Set', price: 1499, mrp: 2499, img: 'https://picsum.photos/seed/kurta_set/300/300' },
      { id: 'c3', brand: 'Levis', title: 'Jeans Slim Fit', price: 1199, mrp: 1999, img: 'https://picsum.photos/seed/jeans_slim/300/300' },
      { id: 'c4', brand: 'H&M', title: 'Hoodie Fleece', price: 999, mrp: 1799, img: 'https://picsum.photos/seed/hoodie_fleece/300/300' },
      { id: 'c5', brand: 'KidsWear', title: 'Kids Printed Tee', price: 349, mrp: 699, img: 'https://picsum.photos/seed/kids_tee/300/300' },
      { id: 'c6', brand: 'Arrow', title: 'Formal Shirt', price: 899, mrp: 1599, img: 'https://picsum.photos/seed/formal_shirt/300/300' }
    ],
    'footwear': [
      { id: 'f1', brand: 'Nike', title: 'Running Shoes', price: 1999, mrp: 3499, img: 'https://picsum.photos/seed/run_shoes/300/300' },
      { id: 'f2', brand: 'Puma', title: 'Casual Sneakers', price: 1799, mrp: 2999, img: 'https://picsum.photos/seed/sneakers_casual/300/300' },
      { id: 'f3', brand: 'Bata', title: 'Men\'s Sandals', price: 699, mrp: 1299, img: 'https://picsum.photos/seed/sandals_m/300/300' },
      { id: 'f4', brand: 'Catwalk', title: 'Women\'s Heels', price: 1499, mrp: 2599, img: 'https://picsum.photos/seed/heels_w/300/300' },
      { id: 'f5', brand: 'Skechers', title: 'Kids Sports Shoes', price: 1199, mrp: 1999, img: 'https://picsum.photos/seed/kids_shoes/300/300' },
      { id: 'f6', brand: 'Havaianas', title: 'Flip Flops', price: 299, mrp: 599, img: 'https://picsum.photos/seed/flipflops/300/300' }
    ]
  };

  function ensureProducts() {
    const current = load(LS_KEYS.PRODUCTS, null);
    if (!current || Object.keys(current).length === 0) {
      save(LS_KEYS.PRODUCTS, defaultProducts);
      return defaultProducts;
    }
    // migrate: ensure brand exists
    let migrated = false;
    for (const [cat, arr] of Object.entries(current)) {
      current[cat] = arr.map(it => {
        if (!it.brand) { migrated = true; return { brand: 'Generic', ...it }; }
        return it;
      });
    }
    if (migrated) save(LS_KEYS.PRODUCTS, current);
    return current;
  }

  let products = ensureProducts();

  // Cart state
  const CART_KEY = 'allmrt_cart_v1';
  const loadCart = () => JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  const saveCart = (items) => localStorage.setItem(CART_KEY, JSON.stringify(items));
  let cart = loadCart();

  const syncCartBadge = () => {
    byId('cartCount').textContent = cart.reduce((acc, it) => acc + it.qty, 0);
  };

  const addToCart = (product) => {
    const found = cart.find(i => i.id === product.id);
    if (found) found.qty += 1; else cart.push({ ...product, qty: 1 });
    saveCart(cart);
    syncCartBadge();
    // Redirect to Buy Now checkout page
    window.location.href = 'checkout.html';
  };

  const removeFromCart = (id) => {
    cart = cart.filter(i => i.id !== id);
    saveCart(cart);
    syncCartBadge();
    renderCart();
  };

  const updateQty = (id, delta) => {
    const it = cart.find(i => i.id === id);
    if (!it) return;
    it.qty = Math.max(1, it.qty + delta);
    saveCart(cart);
    syncCartBadge();
    renderCart();
  };

  const cartTotal = () => cart.reduce((sum, it) => sum + it.price * it.qty, 0);

  // Render products
  function renderSection(section) {
    const grid = byId(`grid-${section}`);
    grid.innerHTML = '';
    for (const p of products[section]) {
      const el = document.createElement('article');
      el.className = 'product-card';
      el.innerHTML = `
        <a class="thumb" href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.title}"></a>
        <div class="info">
          <div class="title"><a class="link" href="product.html?id=${p.id}">${p.title}</a></div>
          <div class="price">
            <strong>${INR(p.price)}</strong>
            <span class="mrp">${INR(p.mrp)}</span>
            <span class="offer">${Math.round((1 - p.price/p.mrp) * 100)}% off</span>
          </div>
          <div class="card-actions">
            <button class="btn" data-action="wish">Wishlist</button>
            <button class="btn primary" data-action="add" data-id="${p.id}">Buy Now</button>
          </div>
        </div>`;
      grid.appendChild(el);
    }

    // Bind add buttons
    grid.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="add"]');
      if (!btn) return;
      const id = btn.getAttribute('data-id');
      const all = Object.values(products).flat();
      const prod = all.find(x => x.id === id);
      if (prod) addToCart(prod);
    });
  }

  function initProducts() {
    ['bags', 'clothing', 'footwear'].forEach(renderSection);
    // render brand row for Bags on homepage
    renderBrandRow('bags');
    renderBrandRow('clothing');
    renderBrandRow('footwear');
  }

  function renderBrandRow(section) {
    const row = document.getElementById(`brands-${section}`);
    if (!row) return;
    // Use curated list if available; otherwise derive from products
    const curated = BRAND_LISTS[section];
    const brands = curated && curated.length
      ? curated
      : Array.from(new Set((products[section] || []).map(p => p.brand).filter(Boolean)));
    row.innerHTML = '';
    brands.forEach(b => {
      const a = document.createElement('a');
      a.className = 'brand-chip';
      a.href = `category.html?cat=${encodeURIComponent(section)}&brand=${encodeURIComponent(b)}`;
      a.textContent = b;
      row.appendChild(a);
    });
  }

  // Search
  function initSearch() {
    const input = byId('searchInput');
    const searchSection = document.querySelector('section[data-section="search"]');
    const otherSections = Array.from(document.querySelectorAll('section.product-section'))
      .filter(s => s.getAttribute('data-section') !== 'search');
    const clearBtn = document.getElementById('clearSearch');

    const setSearchMode = (on) => {
      if (on) {
        searchSection.classList.remove('hidden');
        otherSections.forEach(s => s.classList.add('hidden'));
      } else {
        searchSection.classList.add('hidden');
        otherSections.forEach(s => s.classList.remove('hidden'));
      }
    };

    const run = (opts={}) => {
      const q = input.value.trim().toLowerCase();
      const all = Object.values(products).flat();
      const filtered = all.filter(p => p.title.toLowerCase().includes(q));
      const grid = byId('grid-search');

      grid.innerHTML = '';
      if (q) setSearchMode(true); else setSearchMode(false);

      // If user pressed Enter or explicit open requested and only one match, navigate directly
      if (q && filtered.length === 1 && opts.navigateIfSingle) {
        window.location.href = `product.html?id=${filtered[0].id}`;
        return;
      }

      (q ? filtered : []).forEach(p => {
        const el = document.createElement('article');
        el.className = 'product-card';
        el.innerHTML = `
          <a class="thumb" href="product.html?id=${p.id}"><img src="${p.img}" alt="${p.title}"></a>
          <div class="info">
            <div class="title"><a class="link" href="product.html?id=${p.id}">${p.title}</a></div>
            <div class="price">
              <strong>${INR(p.price)}</strong>
              <span class="mrp">${INR(p.mrp)}</span>
              <span class="offer">${Math.round((1 - p.price/p.mrp) * 100)}% off</span>
            </div>
            <div class="card-actions">
              <button class="btn" data-action="wish">Wishlist</button>
              <button class="btn primary" data-action="add" data-id="${p.id}">Buy Now</button>
            </div>
          </div>`;
        grid.appendChild(el);
      });
    };

    input.addEventListener('input', () => run());
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        run({ navigateIfSingle: true });
      }
    });
    byId('searchBtn').addEventListener('click', () => run({ navigateIfSingle: true }));

    if (clearBtn) {
      clearBtn.addEventListener('click', (e) => {
        e.preventDefault();
        input.value = '';
        setSearchMode(false);
        byId('grid-search').innerHTML = '';
      });
    }

    // Add-to-cart from search results
    byId('grid-search').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-action="add"]');
      if (!btn) return;
      const id = btn.getAttribute('data-id');
      const all = Object.values(products).flat();
      const prod = all.find(x => x.id === id);
      if (prod) addToCart(prod);
    });
  }

  // Categories scroll behavior
  function initCategories() {
    document.querySelectorAll('.categories .category[data-target]').forEach(btn => {
      btn.addEventListener('click', () => {
        // Exit search mode if active
        const searchSec = document.querySelector('section[data-section="search"]');
        const otherSections = Array.from(document.querySelectorAll('section.product-section'))
          .filter(s => s.getAttribute('data-section') !== 'search');
        if (searchSec && !searchSec.classList.contains('hidden')) {
          const input = byId('searchInput');
          if (input) input.value = '';
          byId('grid-search').innerHTML = '';
          searchSec.classList.add('hidden');
          otherSections.forEach(s => s.classList.remove('hidden'));
        }

        const sel = btn.getAttribute('data-target');
        const target = document.querySelector(sel);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  // Carousel
  function initCarousel() {
    const root = document.getElementById('bannerCarousel');
    const slides = root.querySelector('.slides');
    const images = root.querySelectorAll('.slide');
    const prev = root.querySelector('.prev');
    const next = root.querySelector('.next');
    const dots = root.querySelector('.dots');

    let i = 0;

    const set = (idx) => {
      i = (idx + images.length) % images.length;
      slides.style.transform = `translateX(${-i * 100}%)`;
      dots.querySelectorAll('button').forEach((b, n) => b.classList.toggle('active', n === i));
    };

    // Build dots
    images.forEach((_, n) => {
      const b = document.createElement('button');
      if (n === 0) b.classList.add('active');
      b.addEventListener('click', () => set(n));
      dots.appendChild(b);
    });

    prev.addEventListener('click', () => set(i - 1));
    next.addEventListener('click', () => set(i + 1));

    setInterval(() => set(i + 1), 5000);
  }

  // Cart drawer
  const drawer = byId('cartDrawer');
  const openCart = () => { drawer.classList.add('open'); drawer.setAttribute('aria-hidden', 'false'); };
  const closeCart = () => { drawer.classList.remove('open'); drawer.setAttribute('aria-hidden', 'true'); };

  function renderCart() {
    const root = byId('cartItems');
    root.innerHTML = '';
    if (cart.length === 0) {
      root.innerHTML = '<p>Your cart is empty.</p>';
    } else {
      for (const it of cart) {
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <img src="${it.img}" alt="${it.title}">
          <div>
            <div>${it.title}</div>
            <div class="price"><strong>${INR(it.price)}</strong></div>
            <div class="qty">
              <button class="btn" data-action="dec" data-id="${it.id}">-</button>
              <span>${it.qty}</span>
              <button class="btn" data-action="inc" data-id="${it.id}">+</button>
              <button class="btn" data-action="rm" data-id="${it.id}">Remove</button>
            </div>
          </div>
          <div>${INR(it.price * it.qty)}</div>`;
        root.appendChild(row);
      }
    }
    byId('cartTotal').textContent = INR(cartTotal());
  }

  function initCart() {
    syncCartBadge();
    renderCart();
    // Open full Cart page instead of mini drawer
    byId('cartBtn').addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'cart.html';
    });
    byId('closeCart').addEventListener('click', closeCart);
    byId('checkoutBtn').addEventListener('click', () => {
      if (cart.length === 0) return alert('Cart is empty');
      const current = load(AUTH_KEYS.CURRENT, null);
      let name, mobile, address;
      if (current) {
        name = current.name;
        mobile = current.mobile;
        address = current.address || prompt('Enter address');
      } else {
        name = prompt('Enter your name');
        if (!name) return;
        mobile = prompt('Enter mobile number');
        if (!mobile) return;
        address = prompt('Enter address');
      }
      const orderId = 'ORD' + Date.now();
      const total = cartTotal();
      const order = {
        id: orderId,
        date: new Date().toISOString(),
        items: cart,
        total,
        user: { name, mobile, address }
      };
      const orders = load(LS_KEYS.ORDERS, []);
      orders.push(order);
      save(LS_KEYS.ORDERS, orders);

      // Update users
      const users = load(LS_KEYS.USERS, {});
      const key = mobile;
      if (!users[key]) users[key] = { name, mobile, address, orderCount: 0 };
      users[key].orderCount = (users[key].orderCount || 0) + 1;
      users[key].name = name;
      users[key].address = address || users[key].address;
      save(LS_KEYS.USERS, users);

      // Clear cart
      cart = [];
      saveCart(cart);
      syncCartBadge();
      renderCart();
      closeCart();
      alert(`Order placed! ID: ${orderId}`);
    });

    byId('cartItems').addEventListener('click', (e) => {
      const btn = e.target.closest('button');
      if (!btn) return;
      const id = btn.getAttribute('data-id');
      const action = btn.getAttribute('data-action');
      if (action === 'inc') updateQty(id, +1);
      if (action === 'dec') updateQty(id, -1);
      if (action === 'rm') removeFromCart(id);
    });
  }

  // Init
  // Track visitor stats
  (function bumpVisit(){
    const stats = load(LS_KEYS.STATS, { total: 0, byDate: {} });
    stats.total = (stats.total || 0) + 1;
    const key = new Date().toISOString().slice(0,10);
    stats.byDate[key] = (stats.byDate[key] || 0) + 1;
    save(LS_KEYS.STATS, stats);
  })();

  initProducts();
  initSearch();
  initCarousel();
  initCart();
  initCategories();
})();
