// AllMRT Admin Panel - localStorage based
(function() {
  const LS_KEYS = {
    PRODUCTS: 'allmrt_products_v1',
    ORDERS: 'allmrt_orders_v1',
    USERS: 'allmrt_users_v1',
    STATS: 'allmrt_stats_v1',
    ADMIN_PIN: 'allmrt_admin_pin_v1',
    ADMIN_SESSION: 'allmrt_admin_session_v1',
    BANNERS: 'allmrt_banners_v1',
    COUPONS: 'allmrt_coupons_v1',
    SETTINGS: 'allmrt_settings_v1',
    PAGE_OVERRIDES: 'allmrt_page_overrides_v1',
  };

  const qs = (s, r=document) => r.querySelector(s);
  const qsa = (s, r=document) => Array.from(r.querySelectorAll(s));

  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const readFileAsDataURL = (file) => new Promise((resolve, reject) => {
    if (!file) return resolve(null);
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  // Compress image to reduce localStorage usage
  async function compressImageFile(file, maxSide=800, quality=0.7) {
    return new Promise((resolve) => {
      try {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          const scale = Math.min(1, maxSide / Math.max(width, height));
          width = Math.round(width * scale); height = Math.round(height * scale);
          const canvas = document.createElement('canvas');
          canvas.width = width; canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const out = canvas.toDataURL('image/jpeg', quality);
          resolve(out);
        };
        img.onerror = () => resolve(null);
        const reader = new FileReader();
        reader.onload = () => { img.src = reader.result; };
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(file);
      } catch (e) { resolve(null); }
    });
  }

  // ====== Pages Editor (CMS) ======
  function pageKeyFromFilename(name){
    // about.html -> about
    return (name || '').replace(/\.html?$/i,'');
  }

  function initPagesEditor(){
    const sel = qs('#cmsPageSel');
    const ta = qs('#cmsEditor');
    const saveBtn = qs('#cmsSave');
    const resetBtn = qs('#cmsReset');
    const openBtn = qs('#cmsOpen');
    if (!sel || !ta) return; // not on this tab yet

    function loadIntoEditor(){
      const key = pageKeyFromFilename(sel.value);
      const overrides = load(LS_KEYS.PAGE_OVERRIDES, {});
      ta.value = overrides[key] || '';
    }

    sel.onchange = loadIntoEditor;
    loadIntoEditor();

    saveBtn?.addEventListener('click', () => {
      const key = pageKeyFromFilename(sel.value);
      const overrides = load(LS_KEYS.PAGE_OVERRIDES, {});
      overrides[key] = ta.value || '';
      save(LS_KEYS.PAGE_OVERRIDES, overrides);
      alert('Saved. Visit the page to see the updated content.');
    });

    resetBtn?.addEventListener('click', () => {
      const key = pageKeyFromFilename(sel.value);
      const overrides = load(LS_KEYS.PAGE_OVERRIDES, {});
      if (overrides[key]) delete overrides[key];
      save(LS_KEYS.PAGE_OVERRIDES, overrides);
      ta.value = '';
      alert('Reset done. The page will show default content now.');
    });

    openBtn?.addEventListener('click', () => {
      const href = sel.value;
      if (href) window.open(href, '_blank');
    });
  }


  // Curated brand lists per category to aid admin input
  const BRAND_LISTS = {
    bags: [
      'HP', 'American Tourister', 'Samsonite', 'Safari', 'VIP Industries', 'Skybags', 'Wildcraft',
      'Adidas', 'Nike', 'Puma', 'Fastrack', 'Lavie', 'Da Milano', 'Baggit', 'Caprese', 'Hidesign',
      'Targus', 'Dell', 'Lenovo', 'Wenger (SwissGear)', 'Tommy Hilfiger', 'Aldo', 'Zara',
      'Decathlon (Quechua, Forclaz)', 'Van Heusen', 'Carlton', 'Delsey', 'Aristocrat', 'Police', 'Allen Solly'
    ],
    clothing: [
      'Raymond', 'Allen Solly', 'Van Heusen', 'Peter England', 'Louis Philippe', 'Park Avenue',
      'Monte Carlo', 'Mufti', 'Killer Jeans', 'Spykar', 'Flying Machine', 'Pantaloons (Aditya Birla)',
      'W for Women', 'Aurelia', 'Biba', 'Fabindia', 'Manyavar', 'Global Desi', 'AND (Anita Dongre)',
      'Lifestyle (own brands)', 'Levi’s', 'Wrangler', 'Lee', 'Pepe Jeans', 'H&M', 'Zara', 'Mango', 'GAP',
      'Uniqlo', 'Forever 21', 'Nike', 'Adidas', 'Puma', 'Reebok', 'Under Armour', 'Calvin Klein',
      'Tommy Hilfiger', 'Lacoste', 'Gucci', 'Armani'
    ],
    footwear: [
      'Bata', 'Liberty', 'Relaxo', 'Red Chief', 'Mochi', 'Metro Shoes', "Khadim’s", 'Paragon', 'Campus',
      'Sparx', 'Action Shoes', 'Lancer', 'Woodland', 'HRX (by Hrithik Roshan)', 'Fila India',
      'Nike', 'Adidas', 'Puma', 'Reebok', 'Skechers', 'Converse', 'Vans', 'New Balance', 'Crocs',
      'Clarks', 'Hush Puppies', 'Timberland', 'Salomon', 'Asics', 'Under Armour', 'Birkenstock',
      'Jordan (by Nike)', 'Yeezy (by Adidas/Kanye West)', 'UGG', 'Gucci (footwear line)'
    ]
  };

  function fillBrandDatalist(datalistEl, cat){
    if (!datalistEl) return;
    const list = BRAND_LISTS[cat] || [];
    datalistEl.innerHTML = list.map(b => `<option value="${b}"></option>`).join('');
  }

  // (Model field removed)

  // Admin gate
  const defaultPin = '1234';
  const getPin = () => localStorage.getItem(LS_KEYS.ADMIN_PIN) || defaultPin;
  const setPin = (p) => localStorage.setItem(LS_KEYS.ADMIN_PIN, p);

  const gate = qs('#adminGate');
  const app = qs('#adminApp');
  const pinInput = qs('#adminPinInput');
  const pinBtn = qs('#adminPinBtn');
  const changePinBtn = qs('#changePinBtn');

  pinBtn.addEventListener('click', () => {
    const v = pinInput.value.trim();
    if (v && v === getPin()) {
      gate.classList.add('hidden');
      app.classList.remove('hidden');
      // persist admin session so reload after save does not require PIN again
      localStorage.setItem(LS_KEYS.ADMIN_SESSION, '1');
    } else {
      alert('Incorrect PIN');
    }
  });

  if (!localStorage.getItem(LS_KEYS.ADMIN_PIN)) setPin(defaultPin);

  changePinBtn.addEventListener('click', () => {
    const old = prompt('Enter old PIN');
    if (old !== getPin()) return alert('Incorrect old PIN');
    const np = prompt('Enter new PIN');
    if (!np) return;
    setPin(np);
    alert('PIN updated');
  });

  // Auto-open admin app if session is active
  (function restoreAdminSession(){
    try {
      const active = localStorage.getItem(LS_KEYS.ADMIN_SESSION) === '1';
      if (active) {
        gate.classList.add('hidden');
        app.classList.remove('hidden');
        // default to dashboard
        renderStats();
      }
    } catch (_) { /* ignore */ }
  })();

  // Tabs
  const navButtons = qsa('.admin-nav button[data-tab]');
  const pages = qsa('[data-page]');
  navButtons.forEach(btn => btn.addEventListener('click', () => {
    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.getAttribute('data-tab');
    pages.forEach(p => p.classList.toggle('hidden', p.getAttribute('data-page') !== tab));
    if (tab === 'products') renderProducts();
    if (tab === 'orders') renderOrders();
    if (tab === 'users') renderUsers();
    if (tab === 'dashboard') renderStats();
    if (tab === 'banners') renderBanners();
    if (tab === 'coupons') renderCoupons();
    if (tab === 'payments') loadPayments();
    if (tab === 'settings') loadSettings();
    if (tab === 'pages') initPagesEditor();
  }));

  // Renderers
  function renderStats() {
    const stats = load(LS_KEYS.STATS, { total: 0, byDate: {} });
    const todayKey = new Date().toISOString().slice(0,10);
    qs('#statVisitsToday').textContent = stats.byDate[todayKey] || 0;
    qs('#statVisitsTotal').textContent = stats.total || 0;

    const orders = load(LS_KEYS.ORDERS, []);
    qs('#statOrders').textContent = orders.length;

    const users = load(LS_KEYS.USERS, {});
    qs('#statUsers').textContent = Object.keys(users).length;
  }

  function renderProducts() {
    const tbody = qs('#productsTable tbody');
    tbody.innerHTML = '';
    const products = load(LS_KEYS.PRODUCTS, {});
    const q = (qs('#prodSearch')?.value || '').trim().toLowerCase();
    const rows = [];
    Object.entries(products).forEach(([cat, items]) => {
      items.forEach(p => {
        const hay = `${p.title} ${p.brand || ''}`.toLowerCase();
        if (q && !hay.includes(q)) return;
        rows.push(`<tr>
          <td>${cat}</td>
          <td>${p.brand || ''}</td>
          <td>${p.title}</td>
          <td>${p.price}</td>
          <td>${p.mrp}</td>
          <td>${Math.round((1 - p.price/p.mrp) * 100)}</td>
          <td><img src="${p.img}" alt="" style="width:40px;height:40px;object-fit:contain"></td>
          <td>
            <a class="btn" href="admin-edit.html?cat=${encodeURIComponent(cat)}&id=${encodeURIComponent(p.id)}">Edit</a>
            <button class="btn" data-action="del" data-id="${p.id}" data-cat="${cat}">Delete</button>
          </td>
        </tr>`);
      });
    });
    tbody.innerHTML = rows.join('');
  }

  function renderOrders() {
    const tbody = qs('#ordersTable tbody');
    tbody.innerHTML = '';
    const orders = load(LS_KEYS.ORDERS, []);
    const rows = orders.slice().reverse().map(o => {
      const itemsCount = (o.items || []).reduce((a, it) => a + (it.qty || 0), 0);
      const payMethod = (o.payment && (o.payment.method || o.payment.gateway)) || 'cod';
      const payStatus = (o.payment && o.payment.status) || 'pending';
      return `<tr>
        <td>${o.id}</td>
        <td>${new Date(o.date).toLocaleString()}</td>
        <td>${o.user?.name || ''} (${o.user?.mobile || ''})</td>
        <td>${o.total}</td>
        <td>${itemsCount}</td>
        <td>${payMethod.toUpperCase()}</td>
        <td>${payStatus}</td>
      </tr>`
    });
    tbody.innerHTML = rows.join('');
  }

  function renderUsers() {
    const tbody = qs('#usersTable tbody');
    tbody.innerHTML = '';
    const users = load(LS_KEYS.USERS, {});
    const rows = Object.values(users).map(u => `<tr>
      <td>${u.name}</td>
      <td>${u.mobile}</td>
      <td>${u.address || ''}</td>
      <td>${u.orderCount || 0}</td>
    </tr>`);
    tbody.innerHTML = rows.join('');
  }

  // Product form handlers
  const addBtn = qs('#addProductBtn');
  const formWrap = qs('#productFormWrap');
  const pfTitle = qs('#pfTitle');
  const pfCategory = qs('#pfCategory');
  const pfBrand = qs('#pfBrand');
  const pfBrandList = qs('#pfBrandList');
  const pfTitleInput = qs('#pfTitleInput');
  const pfPrice = qs('#pfPrice');
  const pfMrp = qs('#pfMrp');
  const pfImgFile = qs('#pfImgFile');
  const pfId = qs('#pfId');
  const pfSave = qs('#pfSave');
  const pfCancel = qs('#pfCancel');

  let editing = null; // {cat, id}

  addBtn.addEventListener('click', () => {
    editing = null;
    pfTitle.textContent = 'Add Product';
    formWrap.classList.remove('hidden');
    pfCategory.value = 'bags';
    fillBrandDatalist(pfBrandList, 'bags');
    pfBrand.value = '';
    pfTitleInput.value = '';
    pfPrice.value = '';
    pfMrp.value = '';
    pfId.value = '';
  });

  qs('#productsTable').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const cat = btn.getAttribute('data-cat');
    const id = btn.getAttribute('data-id');
    const products = load(LS_KEYS.PRODUCTS, {});

    if (action === 'edit') {
      const item = (products[cat] || []).find(p => p.id === id);
      if (!item) return;
      editing = { cat, id };
      pfTitle.textContent = 'Edit Product';
      formWrap.classList.remove('hidden');
      pfCategory.value = cat;
      fillBrandDatalist(pfBrandList, cat);
      pfBrand.value = item.brand || '';
      pfTitleInput.value = item.title;
      pfPrice.value = item.price;
      pfMrp.value = item.mrp;
      pfId.value = item.id;
    }

    if (action === 'del') {
      if (!confirm('Confirm delete?')) return;
      products[cat] = (products[cat] || []).filter(p => p.id !== id);
      try {
        save(LS_KEYS.PRODUCTS, products);
      } catch (err) {
        alert('Could not update products. Please try again.');
        return;
      }
      renderProducts();
      alert('Deleted');
    }
  });

  pfCancel.addEventListener('click', () => {
    formWrap.classList.add('hidden');
  });

  pfCategory?.addEventListener('change', () => {
    fillBrandDatalist(pfBrandList, pfCategory.value);
  });

  pfSave.addEventListener('click', async () => {
    const cat = pfCategory.value;
    const brand = pfBrand.value.trim();
    const title = pfTitleInput.value.trim();
    const price = parseFloat(pfPrice.value || '0');
    const mrp = parseFloat(pfMrp.value || '0');
    const fileData = await readFileAsDataURL(pfImgFile?.files?.[0]);
    if (!fileData) return alert('Please choose an image file');
    const img = fileData;
    let id = pfId.value.trim();
    if (!title || !price || !mrp) return alert('Please fill all required fields');

    const products = load(LS_KEYS.PRODUCTS, {});
    products[cat] = products[cat] || [];

    if (editing) {
      id = editing.id;
      const idx = products[editing.cat].findIndex(p => p.id === id);
      if (idx >= 0) {
        products[editing.cat][idx] = { id, brand, title, price, mrp, img };
      }
    } else {
      if (!id) id = `${cat}_${Date.now()}`;
      products[cat].push({ id, brand, title, price, mrp, img });
    }

    save(LS_KEYS.PRODUCTS, products);
    formWrap.classList.add('hidden');
    renderProducts();
    alert('Saved');
  });

  // Search filter live
  qs('#prodSearch')?.addEventListener('input', renderProducts);

  // CSV Export
  qs('#exportCsvBtn')?.addEventListener('click', () => {
    const products = load(LS_KEYS.PRODUCTS, {});
    const rows = [['category','brand','title','price','mrp','img','id']];
    Object.entries(products).forEach(([cat, items]) => items.forEach(p => {
      rows.push([cat, p.brand||'', p.title, p.price, p.mrp, p.img, p.id]);
    }));
    const csv = rows.map(r => r.map(x => typeof x === 'string' && x.includes(',') ? `"${x.replaceAll('"','""')}"` : x).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'products.csv'; a.click();
    URL.revokeObjectURL(url);
  });

  // CSV Import
  const importWrap = qs('#importWrap');
  qs('#importCsvBtn')?.addEventListener('click', () => importWrap.classList.remove('hidden'));
  qs('#csvCancelBtn')?.addEventListener('click', () => importWrap.classList.add('hidden'));
  qs('#csvImportBtn')?.addEventListener('click', () => {
    const text = (qs('#csvInput').value || '').trim();
    if (!text) return alert('Paste CSV first');
    const lines = text.split(/\r?\n/).filter(Boolean);
    const products = load(LS_KEYS.PRODUCTS, {});
    let start = 0;
    // detect header
    const header = lines[0].toLowerCase();
    if (header.includes('category') && header.includes('title')) start = 1;
    for (let i=start;i<lines.length;i++){
      const cols = lines[i].split(',').map(c => c.replace(/^\s*"|"\s*$/g,'').replace(/""/g,'"'));
      const [category, brand, title, price, mrp, img, id] = cols;
      if (!category || !title) continue;
      const cat = category.trim();
      products[cat] = products[cat] || [];
      products[cat].push({ id: id || `${cat}_${Date.now()}_${i}`, brand: brand||'', title: title||'', price: parseFloat(price||'0'), mrp: parseFloat(mrp||'0'), img: img||'https://picsum.photos/seed/placeholder/300/300' });
    }
    save(LS_KEYS.PRODUCTS, products);
    importWrap.classList.add('hidden');
    renderProducts();
    alert('Imported');
  });

  // Initial renders
  renderStats();
  renderBanners();
  renderCoupons();
  loadSettings();
  // preload Pages editor state if tab is default
  initPagesEditor();

  // ====== Add Product page wiring ======
  const apCategory = qs('#apCategory');
  const apBrand = qs('#apBrand');
  const apBrandList = qs('#apBrandList');
  // model removed
  const apTitle = qs('#apTitle');
  const apPrice = qs('#apPrice');
  const apMrp = qs('#apMrp');
  const apImgFile = qs('#apImgFile');
  const apPreviews = qs('#apPreviews');
  const apId = qs('#apId');
  const apSave = qs('#apSave');
  const apClear = qs('#apClear');
  const apVariantsWrap = qs('#apVariantsWrap');
  const apColors = qs('#apColors');
  const apSizes = qs('#apSizes');
  // Quick-fill sizes buttons inside apVariantsWrap
  apVariantsWrap?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-sizes]');
    if (!btn) return;
    const sizesStr = btn.getAttribute('data-sizes') || '';
    if (apSizes) apSizes.value = sizesStr;
  });

  // Add Product: wire category/brand changes to refresh models (inside IIFE)
  apCategory?.addEventListener('change', () => {
    fillBrandDatalist(apBrandList, apCategory.value);
    // Show variants for footwear and clothing
    if (apVariantsWrap) apVariantsWrap.style.display = (apCategory.value === 'footwear' || apCategory.value === 'clothing') ? 'grid' : 'none';
  });
  // Initialize suggestions on load for Add Product
  if (apCategory) {
    fillBrandDatalist(apBrandList, apCategory.value || 'bags');
    if (apVariantsWrap) {
      const v = apCategory.value || 'bags';
      apVariantsWrap.style.display = (v === 'footwear' || v === 'clothing') ? 'grid' : 'none';
    }
  }

  // Manage multiple images state for Add Product
  let apImages = [];
  function renderApPreviews(){
    if (!apPreviews) return;
    apPreviews.innerHTML = '';
    apImages.forEach((src, i) => {
      const wrap = document.createElement('div');
      wrap.style.display = 'grid';
      wrap.style.gridTemplateColumns = '80px auto';
      wrap.style.alignItems = 'center';
      wrap.style.gap = '6px';
      wrap.innerHTML = `
        <img src="${src}" alt="img${i}" style="width:80px;height:80px;object-fit:contain;border:1px solid var(--border);border-radius:8px;" />
        <button class="btn" data-ap-del="${i}">Delete</button>
      `;
      apPreviews.appendChild(wrap);
    });
  }
  apImgFile?.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files){
      const dataUrl = await compressImageFile(f, 900, 0.72);
      if (dataUrl) apImages.push(dataUrl);
    }
    renderApPreviews();
    // clear input so selecting same files again re-triggers
    e.target.value = '';
  });
  apPreviews?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-ap-del]');
    if (!btn) return;
    const idx = parseInt(btn.getAttribute('data-ap-del'), 10);
    if (!isNaN(idx)) {
      apImages.splice(idx, 1);
      renderApPreviews();
    }
  });

  apSave?.addEventListener('click', async () => {
    const cat = apCategory.value;
    const brand = (apBrand.value || '').trim();
    const title = (apTitle.value || '').trim();
    const price = parseFloat(apPrice.value || '0');
    const mrp = parseFloat(apMrp.value || '0');
    if (apImages.length === 0) return alert('Please upload at least one image');
    const img = apImages[0];
    let id = (apId.value || '').trim();
    if (!title || !price || !mrp) return alert('Please fill all required fields');
    const products = load(LS_KEYS.PRODUCTS, {});
    products[cat] = products[cat] || [];
    if (!id) id = `${cat}_${Date.now()}`;
    // Parse variants if footwear or clothing
    let colors = [];
    let sizes = [];
    if (cat === 'footwear' || cat === 'clothing') {
      colors = (apColors?.value || '').split(',').map(s => s.trim()).filter(Boolean);
      sizes = (apSizes?.value || '').split(',').map(s => s.trim()).filter(Boolean);
    }
    products[cat].push({ id, brand, title, price, mrp, img, imgs: apImages.slice(), colors, sizes });
    try {
      save(LS_KEYS.PRODUCTS, products);
    } catch (err) {
      alert('Could not save product (storage may be full). Try fewer/smaller images.');
      return;
    }
    alert('Product added');
    // reset
    apBrand.value = '';
    apTitle.value = '';
    apPrice.value = '';
    apMrp.value = '';
    apId.value = '';
    if (apColors) apColors.value = '';
    if (apSizes) apSizes.value = '';
    apImages = [];
    renderApPreviews();
    // Clear any active search filter and refresh list if open
    if (qs('#prodSearch')) qs('#prodSearch').value = '';
    renderProducts();
    // Navigate to Products tab to show the added item
    const productsTabBtn = Array.from(document.querySelectorAll('.admin-nav button[data-tab]')).find(b => b.getAttribute('data-tab') === 'products');
    productsTabBtn && productsTabBtn.click();
  });

  apClear?.addEventListener('click', () => {
    apTitle.value = '';
    apPrice.value = '';
    apMrp.value = '';
    apId.value = '';
    apImages = [];
    renderApPreviews();
  });

  // ====== Banners ======
  function renderBanners(){
    const tbody = qs('#bannersTable tbody');
    if (!tbody) return;
    const list = load(LS_KEYS.BANNERS, []);
    tbody.innerHTML = list.map((b, i) => `
      <tr>
        <td><img src="${b.img}" alt="" style="width:80px;height:40px;object-fit:cover"></td>
        <td>${b.link || ''}</td>
        <td>
          <button class="btn" data-b-action="edit" data-i="${i}">Edit</button>
          <button class="btn" data-b-action="del" data-i="${i}">Delete</button>
        </td>
      </tr>`).join('');
  }

  const addBannerBtn = qs('#addBannerBtn');
  const bannerFormWrap = qs('#bannerFormWrap');
  const bfTitle = qs('#bfTitle');
  const bfImg = qs('#bfImg');
  const bfLink = qs('#bfLink');
  const bfSave = qs('#bfSave');
  const bfCancel = qs('#bfCancel');
  let bannerEditing = -1;

  addBannerBtn?.addEventListener('click', () => {
    bannerEditing = -1;
    bfTitle.textContent = 'Add Banner';
    bfImg.value = '';
    bfLink.value = '';
    bannerFormWrap.classList.remove('hidden');
  });

  qs('#bannersTable')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-b-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-b-action');
    const idx = parseInt(btn.getAttribute('data-i'), 10);
    const list = load(LS_KEYS.BANNERS, []);
    if (action === 'edit') {
      const b = list[idx]; if (!b) return;
      bannerEditing = idx;
      bfTitle.textContent = 'Edit Banner';
      bfImg.value = b.img || '';
      bfLink.value = b.link || '';
      bannerFormWrap.classList.remove('hidden');
    }
    if (action === 'del') {
      if (!confirm('Delete banner?')) return;
      list.splice(idx, 1);
      save(LS_KEYS.BANNERS, list);
      renderBanners();
    }
  });

  bfCancel?.addEventListener('click', () => bannerFormWrap.classList.add('hidden'));
  bfSave?.addEventListener('click', () => {
    const img = bfImg.value.trim();
    const link = bfLink.value.trim();
    if (!img) return alert('Image URL required');
    const list = load(LS_KEYS.BANNERS, []);
    if (bannerEditing >= 0) list[bannerEditing] = { img, link };
    else list.push({ img, link });
    save(LS_KEYS.BANNERS, list);
    bannerFormWrap.classList.add('hidden');
    renderBanners();
  });

  // ====== Coupons ======
  function renderCoupons(){
    const tbody = qs('#couponsTable tbody');
    if (!tbody) return;
    const list = load(LS_KEYS.COUPONS, []);
    tbody.innerHTML = list.map((c, i) => `
      <tr>
        <td>${c.code}</td><td>${c.type}</td><td>${c.value}</td><td>${c.min || 0}</td><td>${c.expiry || ''}</td>
        <td>
          <button class="btn" data-c-action="edit" data-i="${i}">Edit</button>
          <button class="btn" data-c-action="del" data-i="${i}">Delete</button>
        </td>
      </tr>`).join('');
  }

  const addCouponBtn = qs('#addCouponBtn');
  const couponFormWrap = qs('#couponFormWrap');
  const cfTitle = qs('#cfTitle');
  const cfCode = qs('#cfCode');
  const cfType = qs('#cfType');
  const cfValue = qs('#cfValue');
  const cfMin = qs('#cfMin');
  const cfExpiry = qs('#cfExpiry');
  const cfSave = qs('#cfSave');
  const cfCancel = qs('#cfCancel');
  let couponEditing = -1;

  addCouponBtn?.addEventListener('click', () => {
    couponEditing = -1;
    cfTitle.textContent = 'Add Coupon';
    cfCode.value = '';
    cfType.value = 'percent';
    cfValue.value = '';
    cfMin.value = '';
    cfExpiry.value = '';
    couponFormWrap.classList.remove('hidden');
  });

  qs('#couponsTable')?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-c-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-c-action');
    const idx = parseInt(btn.getAttribute('data-i'), 10);
    const list = load(LS_KEYS.COUPONS, []);
    if (action === 'edit') {
      const c = list[idx]; if (!c) return;
      couponEditing = idx;
      cfTitle.textContent = 'Edit Coupon';
      cfCode.value = c.code; cfType.value = c.type; cfValue.value = c.value; cfMin.value = c.min || '';
      cfExpiry.value = c.expiry || '';
      couponFormWrap.classList.remove('hidden');
    }
    if (action === 'del') {
      if (!confirm('Delete coupon?')) return;
      list.splice(idx, 1);
      save(LS_KEYS.COUPONS, list);
      renderCoupons();
    }
  });

  cfCancel?.addEventListener('click', () => couponFormWrap.classList.add('hidden'));
  cfSave?.addEventListener('click', () => {
    const code = cfCode.value.trim().toUpperCase();
    if (!code) return alert('Code is required');
    const item = { code, type: cfType.value, value: parseFloat(cfValue.value || '0'), min: parseFloat(cfMin.value || '0'), expiry: cfExpiry.value };
    const list = load(LS_KEYS.COUPONS, []);
    if (couponEditing >= 0) list[couponEditing] = item; else list.push(item);
    save(LS_KEYS.COUPONS, list);
    couponFormWrap.classList.add('hidden');
    renderCoupons();
  });

  // ====== Settings ======
  function loadSettings(){
    const s = load(LS_KEYS.SETTINGS, { siteName: 'AllMart', phone: '', email: '' });
    qs('#setSiteName') && (qs('#setSiteName').value = s.siteName || '');
    qs('#setPhone') && (qs('#setPhone').value = s.phone || '');
    qs('#setEmail') && (qs('#setEmail').value = s.email || '');
  }
  qs('#setSave')?.addEventListener('click', () => {
    const siteName = (qs('#setSiteName')?.value || '').trim() || 'AllMRT';
    const phone = (qs('#setPhone')?.value || '').trim();
    const email = (qs('#setEmail')?.value || '').trim();
    const current = load(LS_KEYS.SETTINGS, {});
    save(LS_KEYS.SETTINGS, { ...current, siteName, phone, email });
    alert('Settings saved');
  });

  // ====== Payments ======
  function loadPayments(){
    const s = load(LS_KEYS.SETTINGS, { razorpayKeyId: '', defaultPay: 'cod', codEnabled: true });
    qs('#payRzpKey') && (qs('#payRzpKey').value = s.razorpayKeyId || '');
    qs('#payDefault') && (qs('#payDefault').value = s.defaultPay || 'cod');
    if (qs('#payCodEnabled')) qs('#payCodEnabled').checked = (s.codEnabled !== false);
    // Set mode badge
    updatePayModeBadge();
  }
  qs('#paySave')?.addEventListener('click', () => {
    const razorpayKeyId = (qs('#payRzpKey')?.value || '').trim();
    const defaultPay = (qs('#payDefault')?.value || 'cod');
    const codEnabled = !!qs('#payCodEnabled')?.checked;
    if (razorpayKeyId && !(razorpayKeyId.startsWith('rzp_test_') || razorpayKeyId.startsWith('rzp_live_'))){
      if (!confirm('The Razorpay Key ID usually starts with rzp_test_ or rzp_live_. Save anyway?')) return;
    }
    const current = load(LS_KEYS.SETTINGS, {});
    save(LS_KEYS.SETTINGS, { ...current, razorpayKeyId, defaultPay, codEnabled });
    alert('Payments settings saved');
  });

  // If Payments tab is defaulted later, ensure fields are populated on load
  loadPayments();

  // Payments helpers
  function updatePayModeBadge(){
    const el = qs('#payModeBadge');
    const key = (qs('#payRzpKey')?.value || '').trim();
    if (!el) return;
    if (!key) { el.textContent = 'Mode: Not Set'; return; }
    if (key.startsWith('rzp_test_')) { el.textContent = 'Mode: Test'; return; }
    if (key.startsWith('rzp_live_')) { el.textContent = 'Mode: Live'; return; }
    el.textContent = 'Mode: Unknown';
  }

  // Toggle visibility of Razorpay Key field
  qs('#payRzpToggle')?.addEventListener('click', () => {
    const input = qs('#payRzpKey');
    const btn = qs('#payRzpToggle');
    if (!input || !btn) return;
    const isPwd = input.getAttribute('type') === 'password';
    input.setAttribute('type', isPwd ? 'text' : 'password');
    btn.textContent = isPwd ? 'Hide' : 'Show';
  });

  // Live update mode badge when typing key
  qs('#payRzpKey')?.addEventListener('input', updatePayModeBadge);
})();
