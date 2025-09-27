// AllMRT - Flipkart-like Checkout (Buy Now)
(function(){
  const $ = (s, r=document) => r.querySelector(s);
  const byId = id => document.getElementById(id);
  const INR = n => `₹${Number(n||0).toLocaleString('en-IN')}`;

  const LS = {
    CART: 'allmrt_cart_v1',
    USERS: 'allmrt_users_v1',
    ORDERS: 'allmrt_orders_v1',
    COUPONS: 'allmrt_coupons_v1',
    CURRENT: 'allmrt_current_user_v1',
  };
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  // State
  let cart = load(LS.CART, []);
  let applied = null; // coupon object

  // Prefill address from current user
  (function prefill(){
    const cur = load(LS.CURRENT, null);
    if (cur) {
      byId('coName').value = cur.name || '';
      byId('coMobile').value = cur.mobile || '';
      // If previous version stored a single address string, put it in street
      if (cur.address && !cur.street) byId('coStreet').value = cur.address;
      // If structured address exists, prefill accordingly
      if (cur.street) byId('coStreet').value = cur.street || '';
      if (cur.pincode) byId('coPincode').value = cur.pincode || '';
      if (cur.locality) byId('coLocality').value = cur.locality || '';
      if (cur.city) byId('coCity').value = cur.city || '';
      if (cur.state) byId('coState').value = cur.state || '';
      if (cur.landmark) byId('coLandmark').value = cur.landmark || '';
      if (cur.altPhone) byId('coAltPhone').value = cur.altPhone || '';
    }
  })();

  // Render items
  function renderItems(){
    const box = byId('coItems');
    box.innerHTML = '';
    if (!cart.length) {
      box.innerHTML = '<p>Your cart is empty. <a class="link" href="index.html">Start shopping</a></p>';
      return;
    }
    cart.forEach(it => {
      const el = document.createElement('div');
      el.className = 'item';
      el.innerHTML = `
        <img src="${it.img}" alt="${it.title}">
        <div>
          <div style="font-weight:600;">${it.title}</div>
          <div style="color:var(--muted); font-size:12px;">${it.brand || ''}</div>
          <div style="margin-top:6px; display:inline-flex; gap:8px; align-items:center;">
            <button class="btn" data-act="dec" data-id="${it.id}">-</button>
            <span>${it.qty}</span>
            <button class="btn" data-act="inc" data-id="${it.id}">+</button>
            <button class="btn" data-act="rm" data-id="${it.id}">Remove</button>
          </div>
        </div>
        <div style="text-align:right;">
          <div><strong>${INR(it.price * it.qty)}</strong></div>
          <div style="color:var(--muted); font-size:12px;">${INR(it.price)} each</div>
        </div>`;
      box.appendChild(el);
    });

  // Geolocation: Use my current location
  const locateBtn = byId('coLocate');
  if (locateBtn) {
    locateBtn.addEventListener('click', async () => {
      if (!('geolocation' in navigator)) return alert('Geolocation not supported on this device');
      locateBtn.disabled = true; locateBtn.textContent = 'Detecting...';
      try {
        const pos = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy: true, timeout: 15000 }));
        const { latitude: lat, longitude: lon } = pos.coords;
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`;
        const resp = await fetch(url, { headers: { 'Accept': 'application/json' } });
        if (!resp.ok) throw new Error('Failed to fetch address');
        const data = await resp.json();
        const a = data.address || {};
        // Map values
        byId('coPincode').value = a.postcode || '';
        byId('coLocality').value = a.suburb || a.neighbourhood || a.village || a.hamlet || a.town || '';
        const house = [a.house_number, a.road, a.residential, a.quarter, a.neighbourhood].filter(Boolean).join(', ');
        const area = [a.suburb, a.village, a.town].filter(Boolean).join(', ');
        byId('coStreet').value = [house, area].filter(Boolean).join(', ');
        byId('coCity').value = a.city || a.town || a.village || a.county || '';
        byId('coState').value = a.state || '';
        alert('Location detected. Please review and edit if needed.');
      } catch (err) {
        console.error(err);
        alert('Could not detect your address. Please fill manually.');
      } finally {
        locateBtn.disabled = false; locateBtn.textContent = '🧭 Use my current location';
      }
    });
  }
  }

  const subtotal = () => cart.reduce((s, it) => s + it.price * it.qty, 0);
  function computeDiscount(st){
    if (!applied) return 0;
    const today = new Date().toISOString().slice(0,10);
    if (applied.expiry && applied.expiry < today) return 0;
    if (applied.min && st < applied.min) return 0;
    if (applied.type === 'percent') return Math.round(st * (Number(applied.value||0)/100));
    return Math.min(st, Number(applied.value||0));
  }
  const shipping = (st, disc) => st - disc >= 999 ? 0 : 49;

  function renderSummary(){
    const st = subtotal();
    const disc = computeDiscount(st);
    const ship = shipping(st, disc);
    const total = Math.max(0, st - disc + ship);
    byId('coSubtotal').textContent = INR(st);
    byId('coDiscount').textContent = `- ${INR(disc)}`;
    byId('coShipping').textContent = INR(ship);
    byId('coTotal').textContent = INR(total);
  }

  // Qty handlers
  byId('coItems').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const it = cart.find(x => x.id === id);
    if (!it) return;
    const act = btn.getAttribute('data-act');
    if (act === 'inc') it.qty += 1;
    if (act === 'dec') it.qty = Math.max(1, it.qty - 1);
    if (act === 'rm') cart = cart.filter(x => x.id !== id);
    save(LS.CART, cart);
    renderItems();
    renderSummary();
  });

  // Coupon apply
  byId('coApply').addEventListener('click', () => {
    const code = (byId('coCoupon').value || '').trim().toUpperCase();
    if (!code) return alert('Enter coupon code');
    const list = load(LS.COUPONS, []);
    const c = list.find(x => (x.code || '').toUpperCase() === code);
    if (!c) return alert('Invalid coupon');
    const st = subtotal();
    const today = new Date().toISOString().slice(0,10);
    if (c.expiry && c.expiry < today) return alert('Coupon expired');
    if (c.min && st < c.min) return alert(`Minimum cart value ${INR(c.min)} not met`);
    applied = { ...c };
    renderSummary();
    alert('Coupon applied');
  });

  // Place order
  byId('coPlace').addEventListener('click', () => {
    if (!cart.length) return alert('Cart is empty');
    const name = byId('coName').value.trim();
    const mobile = byId('coMobile').value.trim();
    const pincode = byId('coPincode').value.trim();
    const locality = byId('coLocality').value.trim();
    const street = byId('coStreet').value.trim();
    const city = byId('coCity').value.trim();
    const state = (byId('coState').value || '').trim();
    const landmark = byId('coLandmark').value.trim();
    const altPhone = byId('coAltPhone').value.trim();
    const addrType = (document.querySelector('input[name="coAddrType"]:checked')||{}).value || 'home';

    if (!name) return alert('Enter name');
    if (!/^\d{10}$/.test(mobile)) return alert('Enter valid 10-digit mobile');
    if (!/^\d{6}$/.test(pincode)) return alert('Enter valid 6-digit pincode');
    if (!street) return alert('Enter address (area and street)');
    if (!city) return alert('Enter city/district');
    if (!state) return alert('Select state');

    const st = subtotal();
    const disc = computeDiscount(st);
    const ship = shipping(st, disc);
    const total = Math.max(0, st - disc + ship);

    const settings = JSON.parse(localStorage.getItem('allmrt_settings_v1') || '{}');
    const codEnabled = settings.codEnabled !== false; // default true
    let payMethod = (document.querySelector('input[name="pay"]:checked')||{}).value || 'cod';
    if (!codEnabled && payMethod === 'cod') {
      payMethod = 'card';
    }

    const orderId = 'ORD' + Date.now();
    const baseOrder = {
      id: orderId,
      date: new Date().toISOString(),
      items: cart,
      subtotal: st,
      discount: disc,
      shipping: ship,
      total,
      coupon: applied ? applied.code : null,
      payment: { method: payMethod, status: payMethod === 'cod' ? 'pending' : 'initiated' },
      user: {
        name,
        mobile,
        address: `${street}, ${city}, ${state} ${pincode}`,
        street,
        locality,
        city,
        state,
        pincode,
        landmark,
        altPhone,
        type: addrType
      }
    };

    const saveAndFinish = (order) => {
      const orders = load(LS.ORDERS, []); orders.push(order); save(LS.ORDERS, orders);
      // Update user store
      const users = load(LS.USERS, {});
      if (!users[mobile]) users[mobile] = { name, mobile, orderCount: 0 };
      users[mobile] = {
        ...users[mobile],
        name,
        mobile,
        street,
        locality,
        city,
        state,
        pincode,
        landmark,
        altPhone,
        address: `${street}, ${city}, ${state} ${pincode}`,
        orderCount: (users[mobile].orderCount||0) + 1
      };
      save(LS.USERS, users);

      // Clear cart
      cart = []; save(LS.CART, cart);
      alert(`Order placed! ID: ${order.id}`);
      window.location.href = 'orders.html';
    };

    if (payMethod === 'cod') {
      const order = { ...baseOrder, payment: { method: 'cod', status: 'pending' } };
      return saveAndFinish(order);
    }

    // Online payment via Razorpay
    if (typeof Razorpay === 'undefined') {
      alert('Payment library not loaded. Please check your internet connection.');
      return;
    }

    const key = window.RAZORPAY_KEY_ID || '';
    if (!key) {
      alert('Razorpay Key ID not set. Please set it in Admin → Payments.');
      return;
    }

    const opts = {
      key,
      amount: Math.round(total * 100), // in paise
      currency: 'INR',
      name: 'AllMart',
      description: `Order ${orderId}`,
      prefill: { name, contact: mobile },
      notes: { order_id: orderId },
      theme: { color: '#3b82f6' },
      handler: function (response) {
        const order = {
          ...baseOrder,
          payment: {
            method: 'card',
            gateway: 'razorpay',
            status: 'paid',
            paymentId: response.razorpay_payment_id || null
          }
        };
        saveAndFinish(order);
      },
      modal: {
        ondismiss: function(){
          alert('Payment cancelled');
        }
      }
    };
    const rzp = new Razorpay(opts);
    rzp.open();
    return;

  });

  // Init
  renderItems();
  renderSummary();

  // Apply default payment method from Admin Settings
  try {
    const settings = JSON.parse(localStorage.getItem('allmrt_settings_v1') || '{}');
    const def = settings.defaultPay || 'cod';
    const cod = document.querySelector('input[name="pay"][value="cod"]');
    const card = document.querySelector('input[name="pay"][value="card"]');
    const codLabel = cod ? cod.closest('label') : null;
    const codEnabled = settings.codEnabled !== false; // default true
    if (!codEnabled && codLabel) {
      codLabel.style.display = 'none';
    }
    if (def === 'razorpay' && card) {
      card.checked = true;
    } else if (cod && codEnabled) {
      cod.checked = true;
    } else if (card) {
      card.checked = true;
    }
  } catch (e) { /* ignore */ }

  // Online payment panel: show when 'card' selected, hide when 'cod'
  (function initPayPanel(){
    const panel = document.getElementById('coPayPanel');
    if (!panel) return;
    const radios = Array.from(document.querySelectorAll('input[name="pay"]'));
    const panes = Array.from(document.querySelectorAll('#coPayContent [data-pane]'));
    const aside = panel.querySelector('aside');

    const showPane = (key) => {
      panes.forEach(p => p.style.display = (p.getAttribute('data-pane') === key ? '' : 'none'));
      // highlight active tab button
      aside.querySelectorAll('[data-paytab]').forEach(btn => {
        const active = btn.getAttribute('data-paytab') === key;
        btn.classList.toggle('primary', active);
      });
    };

    const update = () => {
      const sel = (document.querySelector('input[name="pay"]:checked')||{}).value;
      const visible = sel === 'card';
      panel.style.display = visible ? '' : 'none';
      if (visible) showPane('upi');
    };

    radios.forEach(r => r.addEventListener('change', update));
    aside?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-paytab]');
      if (!btn) return;
      showPane(btn.getAttribute('data-paytab'));
    });

    // initial
    update();
  })();
})();
