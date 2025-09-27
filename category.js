// Category listing page
(function(){
  const LS_KEYS = { PRODUCTS: 'allmrt_products_v1' };
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const INR = n => `₹${n.toLocaleString('en-IN')}`;
  const $ = (s, r=document) => r.querySelector(s);

  // Curated brand list for Bags (used for brand chips on category page)
  const BRAND_LISTS = {
    bags: [
      'HP', 'American Tourister', 'Samsonite', 'Safari', 'VIP Industries', 'Skybags', 'Wildcraft',
      'Adidas', 'Nike', 'Puma', 'Fastrack', 'Lavie', 'Da Milano', 'Baggit', 'Caprese', 'Hidesign',
      'Targus', 'Dell', 'Lenovo', 'Wenger (SwissGear)', 'Tommy Hilfiger', 'Aldo', 'Zara',
      'Decathlon (Quechua, Forclaz)', 'Van Heusen', 'Carlton', 'Delsey', 'Aristocrat', 'Police', 'Allen Solly'
    ],
    clothing: [
      // Indian Clothing Brands
      'Raymond', 'Allen Solly', 'Van Heusen', 'Peter England', 'Louis Philippe', 'Park Avenue',
      'Monte Carlo', 'Mufti', 'Killer Jeans', 'Spykar', 'Flying Machine', 'Pantaloons (Aditya Birla)',
      'W for Women', 'Aurelia', 'Biba', 'Fabindia', 'Manyavar', 'Global Desi', 'AND (Anita Dongre)',
      'Lifestyle (own brands)',
      // International Clothing Brands
      'Levi’s', 'Wrangler', 'Lee', 'Pepe Jeans', 'H&M', 'Zara', 'Mango', 'GAP', 'Uniqlo', 'Forever 21',
      'Nike', 'Adidas', 'Puma', 'Reebok', 'Under Armour', 'Calvin Klein', 'Tommy Hilfiger', 'Lacoste',
      'Gucci', 'Armani'
    ],
    footwear: [
      // Indian Footwear Brands
      'Bata', 'Liberty', 'Relaxo', 'Red Chief', 'Mochi', 'Metro Shoes', "Khadim’s", 'Paragon', 'Campus',
      'Sparx', 'Action Shoes', 'Lancer', 'Woodland', 'HRX (by Hrithik Roshan)', 'Fila India',
      // International Footwear Brands
      'Nike', 'Adidas', 'Puma', 'Reebok', 'Skechers', 'Converse', 'Vans', 'New Balance', 'Crocs',
      'Clarks', 'Hush Puppies', 'Timberland', 'Salomon', 'Asics', 'Under Armour', 'Birkenstock',
      'Jordan (by Nike)', 'Yeezy (by Adidas/Kanye West)', 'UGG', 'Gucci (footwear line)'
    ]
  };

  const params = new URLSearchParams(location.search);
  const cat = params.get('cat') || 'bags';
  let activeBrand = params.get('brand') || '';
  const titleMap = { bags: 'Bags', clothing: 'Clothing', footwear: 'Footwear' };

  $('#catTitle').textContent = titleMap[cat] || 'Category';
  $('#catHeading').textContent = titleMap[cat] || 'Category';

  const products = load(LS_KEYS.PRODUCTS, {});
  const items = (products[cat] || []).slice();

  function render(list){
    const grid = $('#catGrid');
    grid.innerHTML = '';
    list.forEach(p => {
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
            <button class="btn primary" data-action="add" data-id="${p.id}">Buy Now</button>
            <a class="btn" href="product.html?id=${p.id}">View</a>
          </div>
        </div>`;
      grid.appendChild(el);
    });
  }

  // Build brand chips
  (function renderBrandChips(){
    const box = $('#brandChips');
    if (!box) return;
    const curated = BRAND_LISTS[cat];
    const brands = curated && curated.length
      ? curated
      : Array.from(new Set(items.map(p => p.brand).filter(Boolean)));
    box.innerHTML = '';
    // 'All' chip
    const allChip = document.createElement('a');
    allChip.className = 'brand-chip' + (activeBrand ? '' : ' active');
    allChip.href = `category.html?cat=${encodeURIComponent(cat)}`;
    allChip.textContent = 'All Brands';
    box.appendChild(allChip);
    // brand chips
    brands.forEach(b => {
      const a = document.createElement('a');
      a.className = 'brand-chip' + (activeBrand === b ? ' active' : '');
      a.href = `category.html?cat=${encodeURIComponent(cat)}&brand=${encodeURIComponent(b)}`;
      a.textContent = b;
      box.appendChild(a);
    });
  })();

  // Apply brand filter
  const filtered = activeBrand ? items.filter(p => (p.brand || '').toLowerCase() === activeBrand.toLowerCase()) : items;
  render(filtered);

  // Sorting
  $('#sortBy').addEventListener('change', (e) => {
    const v = e.target.value;
    let sorted = filtered.slice();
    if (v === 'lh') sorted.sort((a,b) => a.price - b.price);
    if (v === 'hl') sorted.sort((a,b) => b.price - a.price);
    if (v === 'off') sorted.sort((a,b) => (1-a.price/a.mrp) - (1-b.price/b.mrp));
    render(sorted);
  });

  // Add-to-cart support
  const CART_KEY = 'allmrt_cart_v1';
  $('#catGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action="add"]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const prod = items.find(x => x.id === id);
    if (!prod) return;
    const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    const found = cart.find(i => i.id === prod.id);
    if (found) found.qty += 1; else cart.push({ ...prod, qty: 1 });
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    // Go to Buy Now checkout page
    window.location.href = 'checkout.html';
  });
})();
