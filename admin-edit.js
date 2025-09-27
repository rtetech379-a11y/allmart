// Admin Edit Product Page
(function(){
  const qs = (s, r=document) => r.querySelector(s);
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

  const LS_KEYS = { PRODUCTS: 'allmrt_products_v1' };

  // Parse query
  const params = new URLSearchParams(location.search);
  const cat = params.get('cat');
  const id = params.get('id');

  const epCategory = qs('#epCategory');
  const epBrand = qs('#epBrand');
  const epBrandList = qs('#epBrandList');
  const epTitleInput = qs('#epTitleInput');
  const epPrice = qs('#epPrice');
  const epMrp = qs('#epMrp');
  const epImgFile = qs('#epImgFile');
  const epPreviews = qs('#epPreviews');
  const epId = qs('#epId');
  const epSave = qs('#epSave');
  const epVariantsWrap = qs('#epVariantsWrap');
  const epColors = qs('#epColors');
  const epSizes = qs('#epSizes');
  // Quick-fill sizes
  epVariantsWrap?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-ep-sizes]');
    if (!btn) return;
    const sizesStr = btn.getAttribute('data-ep-sizes') || '';
    if (epSizes) epSizes.value = sizesStr;
  });

  const BRAND_LISTS = {
    bags: ['HP','American Tourister','Samsonite','Safari','VIP Industries','Skybags','Wildcraft','Adidas','Nike','Puma','Fastrack','Lavie','Da Milano','Baggit','Caprese','Hidesign','Targus','Dell','Lenovo','Wenger (SwissGear)','Tommy Hilfiger','Aldo','Zara','Decathlon (Quechua, Forclaz)','Van Heusen','Carlton','Delsey','Aristocrat','Police','Allen Solly'],
    clothing: ['Raymond','Allen Solly','Van Heusen','Peter England','Louis Philippe','Park Avenue','Monte Carlo','Mufti','Killer Jeans','Spykar','Flying Machine','Pantaloons (Aditya Birla)','W for Women','Aurelia','Biba','Fabindia','Manyavar','Global Desi','AND (Anita Dongre)','Lifestyle (own brands)','Levi’s','Wrangler','Lee','Pepe Jeans','H&M','Zara','Mango','GAP','Uniqlo','Forever 21','Nike','Adidas','Puma','Reebok','Under Armour','Calvin Klein','Tommy Hilfiger','Lacoste','Gucci','Armani'],
    footwear: ['Bata','Liberty','Relaxo','Red Chief','Mochi','Metro Shoes','Khadim’s','Paragon','Campus','Sparx','Action Shoes','Lancer','Woodland','HRX (by Hrithik Roshan)','Fila India','Nike','Adidas','Puma','Reebok','Skechers','Converse','Vans','New Balance','Crocs','Clarks','Hush Puppies','Timberland','Salomon','Asics','Under Armour','Birkenstock','Jordan (by Nike)','Yeezy (by Adidas/Kanye West)','UGG','Gucci (footwear line)']
  };
  function fillBrandDatalist(cat){
    const list = BRAND_LISTS[cat] || [];
    epBrandList.innerHTML = list.map(b => `<option value="${b}"></option>`).join('');
  }

  let epImages = [];

  function renderEpPreviews(){
    if (!epPreviews) return;
    epPreviews.innerHTML = '';
    epImages.forEach((src, i) => {
      const wrap = document.createElement('div');
      wrap.style.display = 'grid';
      wrap.style.gridTemplateColumns = '80px auto';
      wrap.style.alignItems = 'center';
      wrap.style.gap = '6px';
      wrap.innerHTML = `
        <img src="${src}" alt="img${i}" style="width:80px;height:80px;object-fit:contain;border:1px solid var(--border);border-radius:8px;" />
        <button class="btn" data-ep-del="${i}">Delete</button>
      `;
      epPreviews.appendChild(wrap);
    });
  }

  function loadItem(){
    const products = load(LS_KEYS.PRODUCTS, {});
    const arr = products[cat] || [];
    const item = arr.find(x => x.id === id);
    if (!item) { alert('Product not found'); location.href='admin.html'; return; }
    epCategory.value = cat;
    fillBrandDatalist(cat);
    epBrand.value = item.brand || '';
    epTitleInput.value = item.title || '';
    epPrice.value = item.price || '';
    epMrp.value = item.mrp || '';
    epId.value = item.id;
    epImages = Array.isArray(item.imgs) && item.imgs.length ? item.imgs.slice() : (item.img ? [item.img] : []);
    renderEpPreviews();
    // Show variants for clothing/footwear and prefill
    if (epVariantsWrap) epVariantsWrap.style.display = (cat === 'footwear' || cat === 'clothing') ? 'grid' : 'none';
    if (epColors) epColors.value = Array.isArray(item.colors) ? item.colors.join(', ') : '';
    if (epSizes) epSizes.value = Array.isArray(item.sizes) ? item.sizes.join(', ') : '';
  }

  epCategory.addEventListener('change', () => {
    fillBrandDatalist(epCategory.value);
    if (epVariantsWrap) epVariantsWrap.style.display = (epCategory.value === 'footwear' || epCategory.value === 'clothing') ? 'grid' : 'none';
  });
  epImgFile.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files){
      const url = await compressImageFile(f, 900, 0.72);
      if (url) epImages.push(url);
    }
    renderEpPreviews();
    e.target.value = '';
  });
  epPreviews?.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-ep-del]');
    if (!btn) return;
    const idx = parseInt(btn.getAttribute('data-ep-del'), 10);
    if (!isNaN(idx)) { epImages.splice(idx, 1); renderEpPreviews(); }
  });

  epSave.addEventListener('click', async () => {
    const products = load(LS_KEYS.PRODUCTS, {});
    const oldArr = products[cat] || [];
    const idx = oldArr.findIndex(x => x.id === id);
    if (idx < 0) return alert('Product not found');

    const newCat = epCategory.value;
    const brand = epBrand.value.trim();
    const title = epTitleInput.value.trim();
    const price = parseFloat(epPrice.value || '0');
    const mrp = parseFloat(epMrp.value || '0');

    // primary image is first thumbnail; keep existing if none
    let img = (epImages[0]) || oldArr[idx].img;

    // remove from old category and add to new category (support move)
    let colors = [];
    let sizes = [];
    if (newCat === 'footwear' || newCat === 'clothing') {
      colors = (epColors?.value || '').split(',').map(s => s.trim()).filter(Boolean);
      sizes = (epSizes?.value || '').split(',').map(s => s.trim()).filter(Boolean);
    }
    const item = { id, brand, title, price, mrp, img, imgs: epImages.slice(), colors, sizes };
    oldArr.splice(idx, 1);
    products[cat] = oldArr;
    products[newCat] = products[newCat] || [];
    products[newCat].push(item);

    try {
      save(LS_KEYS.PRODUCTS, products);
    } catch (err) {
      alert('Could not save changes (storage may be full). Try deleting large images or upload fewer/smaller images.');
      return;
    }
    alert('Saved');
    location.href = 'admin.html';
  });

  // start
  if (!cat || !id) { alert('Missing id'); location.href='admin.html'; return; }
  loadItem();
})();
