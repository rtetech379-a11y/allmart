// Product details page
(function(){
  const LS_KEYS = { PRODUCTS: 'allmrt_products_v1' };
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const INR = n => `₹${n.toLocaleString('en-IN')}`;
  const $ = (s, r=document) => r.querySelector(s);

  const params = new URLSearchParams(location.search);
  const pid = params.get('id');
  if (!pid) {
    $('#prodRoot').innerHTML = '<p>Product not found.</p>';
    return;
  }

  const products = load(LS_KEYS.PRODUCTS, {});
  // Find product and its category key
  let p = null; let catKey = '';
  for (const [ck, arr] of Object.entries(products)){
    const found = (arr || []).find(x => x.id === pid);
    if (found) { p = found; catKey = ck; break; }
  }
  if (!p) {
    $('#prodRoot').innerHTML = '<p>Product not found.</p>';
    return;
  }

  document.title = `${p.title} | AllMart`;

  // Prepare gallery images (support multi images from admin editor)
  const gallery = Array.isArray(p.imgs) && p.imgs.length ? p.imgs.slice() : [p.img];

  // rating helpers
  const rating = typeof p.rating === 'number' ? p.rating : 4.3;
  const ratingCount = typeof p.ratingCount === 'number' ? p.ratingCount : 128;
  const stars = (val)=>{
    const full = Math.floor(val);
    const half = val - full >= 0.5 ? 1 : 0;
    const empty = 5 - full - half;
    return '★'.repeat(full) + (half?'☆':'') + '☆'.repeat(empty);
  };

  $('#prodRoot').innerHTML = `
    <!-- Left: Gallery -->
    <div class="prod-gallery">
      <div class="vthumbs" id="thumbs">
        ${gallery.map((g,i)=>`<img data-idx="${i}" class="${i===0?'active':''}" src="${g}" alt="thumb ${i+1}">`).join('')}
      </div>
      <div class="mainimg"><img id="mainImg" src="${gallery[0]}" alt="${p.title}"></div>
    </div>

    <!-- Middle: Details -->
    <div class="prod-info">
      <h2 style="margin:0">${p.title}</h2>
      <div class="rating"><span class="stars">${stars(rating)}</span><span>${rating.toFixed(1)} • ${ratingCount.toLocaleString()} ratings</span></div>
      <div class="price">
        <strong style="font-size:26px;">${INR(p.price)}</strong>
        <span class="mrp">${INR(p.mrp)}</span>
        <span class="offer">${Math.round((1 - p.price/p.mrp) * 100)}% off</span>
      </div>
      <div id="variantBlock" class="variant-block" style="display:none;">
        <div id="colorRow" style="margin:8px 0; display:grid; gap:6px;">
          <div class="variant-title">More Colors <span id="colorSel" class="selected-label"></span></div>
          <div id="colorChips" class="variant-chips"></div>
        </div>
        <div id="sizeRow" style="margin:8px 0; display:grid; gap:6px;">
          <div class="variant-title"><span>Select Size</span> <a class="link" href="#">Size chart</a> <span id="sizeSel" class="selected-label"></span></div>
          <div id="sizeChips" class="variant-chips"></div>
        </div>
      </div>
      <div>
        <details open>
          <summary style="font-weight:600; cursor:pointer;">Offers</summary>
          <div class="offers" style="margin-top:8px;">
            <div class="offer-card">Bank Offer: Extra 10% off with select cards</div>
            <div class="offer-card">No Cost EMI available</div>
            <div class="offer-card">Cashback on UPI payments</div>
            <div class="offer-card">Partner Offer: Get ₹200 coupon on first order</div>
          </div>
        </details>
      </div>
      <ul style="margin:0 0 6px 18px; color:#374151;">
        <li>Inclusive of all taxes</li>
        <li>Free delivery on eligible orders</li>
        <li>7-day easy returns</li>
        <li>Secure payments</li>
      </ul>
      <div style="font-size:14px; color:#374151;">
        <div><strong>Brand:</strong> ${p.brand || '—'}</div>
        <div><strong>Category:</strong> ${catKey}</div>
        <div><strong>Sold by:</strong> AllMart Seller</div>
      </div>

      <div class="specs">
        <table>
          <tbody id="specsBody"></tbody>
        </table>
      </div>
    </div>

    <!-- Right: Buy Card -->
    <aside class="buy-card">
      <div class="price" style="align-items: baseline;">
        <strong style="font-size:24px;">${INR(p.price)}</strong>
        <span class="mrp">${INR(p.mrp)}</span>
        <span class="offer">${Math.round((1 - p.price/p.mrp) * 100)}% off</span>
      </div>
      <div style="font-size:14px; color:#065f46;">In stock</div>
      <div style="font-size:14px;">FREE delivery in 2–4 days</div>
      <div class="qty-row">
        <input id="pinInput" type="text" placeholder="Enter pincode" maxlength="6" style="flex:1; padding:6px 8px; border:1px solid var(--border); border-radius:6px;">
        <button class="btn" id="pinCheckBtn">Check</button>
      </div>
      <div id="pinResult" style="font-size:13px; color:#374151;"></div>
      <div class="qty-row">
        <label for="qtySelect">Quantity:</label>
        <select id="qtySelect">${Array.from({length:10},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select>
      </div>
      <button class="btn" id="addToCartBtn">Add to Cart</button>
      <button class="btn primary" id="buyNowBtn">Buy Now</button>
    </aside>
  `;

  // Bridge to cart (reuse app.js data model)
  const CART_KEY = 'allmrt_cart_v1';
  const cart = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
  const qtySel = document.getElementById('qtySelect');
  const addBtn = document.getElementById('addToCartBtn');
  let selectedColor = null;
  let selectedSize = null;
  document.getElementById('buyNowBtn').addEventListener('click', () => {
    if (Array.isArray(p.sizes) && p.sizes.length && !selectedSize) {
      alert('Please select a size');
      return;
    }
    const qty = parseInt(qtySel?.value || '1', 10) || 1;
    const keyMatch = (i) => i.id === p.id && (!p.sizes?.length || i.selectedSize === selectedSize) && (!p.colors?.length || i.selectedColor === selectedColor);
    const found = cart.find(keyMatch);
    if (found) found.qty += qty; else cart.push({ ...p, qty, selectedColor, selectedSize });
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.location.href = 'checkout.html';
  });
  addBtn?.addEventListener('click', () => {
    if (Array.isArray(p.sizes) && p.sizes.length && !selectedSize) {
      alert('Please select a size');
      return;
    }
    const qty = parseInt(qtySel?.value || '1', 10) || 1;
    const keyMatch = (i) => i.id === p.id && (!p.sizes?.length || i.selectedSize === selectedSize) && (!p.colors?.length || i.selectedColor === selectedColor);
    const found = cart.find(keyMatch);
    if (found) found.qty += qty; else cart.push({ ...p, qty, selectedColor, selectedSize });
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    window.location.href = 'cart.html';
  });

  // Pincode checker (mock ETA)
  (function wirePincode(){
    const input = document.getElementById('pinInput');
    const btn = document.getElementById('pinCheckBtn');
    const out = document.getElementById('pinResult');
    if (!input || !btn || !out) return;
    const check = () => {
      const pin = (input.value || '').trim();
      if (!/^\d{6}$/.test(pin)) { out.textContent = 'Enter a valid 6-digit pincode'; out.style.color = '#b91c1c'; return; }
      const today = new Date();
      const min = new Date(today); min.setDate(today.getDate()+2);
      const max = new Date(today); max.setDate(today.getDate()+4);
      const fmt = (d)=> d.toLocaleDateString('en-IN', { day:'2-digit', month:'short' });
      out.textContent = `Delivery between ${fmt(min)} - ${fmt(max)}`;
      out.style.color = '#065f46';
    };
    btn.addEventListener('click', check);
    input.addEventListener('keydown', (e)=>{ if (e.key==='Enter') check(); });
  })();

  // Variants rendering (colors and sizes)
  (function renderVariants(){
    const vBlock = document.getElementById('variantBlock');
    const colorWrap = document.getElementById('colorChips');
    const sizeWrap = document.getElementById('sizeChips');
    const colorSel = document.getElementById('colorSel');
    const sizeSel = document.getElementById('sizeSel');
    const hasColors = Array.isArray(p.colors) && p.colors.length > 0;
    const hasSizes = Array.isArray(p.sizes) && p.sizes.length > 0;
    if (!vBlock) return;
    if (!(hasColors || hasSizes)) return; // keep hidden
    vBlock.style.display = '';

    const makeSizeChip = (label) => {
      const btn = document.createElement('button');
      btn.className = 'size-chip';
      btn.type = 'button';
      btn.textContent = label;
      return btn;
    };

    if (hasColors && colorWrap){
      colorWrap.innerHTML = '';
      p.colors.forEach((c, idx) => {
        let el;
        const looksLikeImg = /^data:|^https?:\/\//i.test(c);
        if (looksLikeImg){
          el = document.createElement('div');
          el.className = 'color-chip';
          const img = document.createElement('img');
          img.src = c; img.alt = 'color';
          el.appendChild(img);
        } else {
          el = document.createElement('div');
          el.className = 'color-chip text';
          el.textContent = c;
        }
        el.addEventListener('click', () => {
          selectedColor = c;
          // toggle active style
          Array.from(colorWrap.children).forEach(ch => ch.classList?.remove('selected'));
          el.classList?.add('selected');
          if (colorSel) colorSel.textContent = `(${c})`;
        });
        colorWrap.appendChild(el);
        if (idx === 0) { el.click(); }
      });
    }

    if (hasSizes && sizeWrap){
      sizeWrap.innerHTML = '';
      p.sizes.forEach((s, idx) => {
        const btn = makeSizeChip(s);
        btn.addEventListener('click', () => {
          selectedSize = s;
          Array.from(sizeWrap.children).forEach(ch => ch.classList.remove('selected'));
          btn.classList.add('selected');
          if (sizeSel) sizeSel.textContent = `(${s})`;
        });
        sizeWrap.appendChild(btn);
        if (idx === 0) { btn.click(); }
      });
    }
  })();

  // Specs rendering
  (function renderSpecs(){
    const body = document.getElementById('specsBody');
    if (!body) return;
    const specs = p.specs || {
      Material: 'Polyester',
      Color: 'Black',
      Warranty: '1 Year',
      Dimensions: 'Standard',
    };
    body.innerHTML = Object.entries(specs).map(([k,v])=>`<tr><th>${k}</th><td>${v}</td></tr>`).join('');
  })();

  // Thumbnail click to change main image
  const thumbs = document.getElementById('thumbs');
  const mainImg = document.getElementById('mainImg');
  thumbs?.addEventListener('click', (e) => {
    const img = e.target.closest('img[data-idx]');
    if (!img) return;
    const idx = parseInt(img.getAttribute('data-idx'), 10);
    if (!isNaN(idx)) {
      mainImg.src = gallery[idx];
      thumbs.querySelectorAll('img').forEach(t => t.classList.remove('active'));
      img.classList.add('active');
    }
  });

  // Related products section
  (function renderRelated(){
    const relatedSec = document.getElementById('relatedSec');
    const relatedGrid = document.getElementById('relatedGrid');
    const viewAll = document.getElementById('relatedViewAll');
    if (!relatedSec || !relatedGrid) return;

    // Show more from this category (e.g., all Clothing items), excluding current product
    const list = (products[catKey] || []).filter(x => x.id !== p.id);
    const mix = list.slice(0, 18);

    if (!mix.length) return; // keep hidden if none
    relatedSec.classList.remove('hidden');
    // Update heading to "More from <Category>"
    const head = relatedSec.querySelector('.section-head h2');
    const catTitle = catKey.charAt(0).toUpperCase() + catKey.slice(1);
    if (head) head.textContent = `More from ${catTitle}`;
    // View all takes to the category page (no brand filter)
    if (viewAll) viewAll.href = `category.html?cat=${encodeURIComponent(catKey)}`;

    relatedGrid.innerHTML = '';
    mix.forEach(r => {
      const el = document.createElement('article');
      el.className = 'product-card';
      el.innerHTML = `
        <a class="thumb" href="product.html?id=${r.id}"><img src="${r.img}" alt="${r.title}"></a>
        <div class="info">
          <div class="title"><a class="link" href="product.html?id=${r.id}">${r.title}</a></div>
          <div class="price">
            <strong>${INR(r.price)}</strong>
            <span class="mrp">${INR(r.mrp)}</span>
            <span class="offer">${Math.round((1 - r.price/r.mrp) * 100)}% off</span>
          </div>
          <div class="card-actions">
            <a class="btn" href="product.html?id=${r.id}">View</a>
          </div>
        </div>`;
      relatedGrid.appendChild(el);
    });
  })();
})();
