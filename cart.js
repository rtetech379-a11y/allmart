// AllMRT - Full Cart Page
(function(){
  const byId = id => document.getElementById(id);
  const INR = n => `₹${Number(n||0).toLocaleString('en-IN')}`;

  const LS_KEYS = {
    PRODUCTS: 'allmrt_products_v1',
    ORDERS: 'allmrt_orders_v1',
    USERS: 'allmrt_users_v1',
    COUPONS: 'allmrt_coupons_v1',
  };
  const AUTH_KEY = 'allmrt_current_user_v1';
  const CART_KEY = 'allmrt_cart_v1';
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  let cart = load(CART_KEY, []);
  let applied = null; // {code, type, value, min, expiry}

  // Compute values
  const subtotal = () => cart.reduce((s, it) => s + it.price * it.qty, 0);
  function computeDiscount(st){
    if (!applied) return 0;
    // Validate again
    const today = new Date().toISOString().slice(0,10);
    if (applied.expiry && applied.expiry < today) return 0;
    if (applied.min && st < applied.min) return 0;
    if (applied.type === 'percent') return Math.round(st * (Number(applied.value||0)/100));
    return Math.min(st, Number(applied.value||0));
  }
  const shipping = (st, disc) => st - disc >= 999 ? 0 : 49; // free over 999

  // Render cart rows
  function render(){
    const box = byId('cpItems');
    box.innerHTML = '';
    if (cart.length === 0){
      box.innerHTML = '<p>Your cart is empty. <a class="link" href="index.html">Start shopping</a></p>';
    } else {
      cart.forEach(it => {
        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `
          <img src="${it.img}" alt="${it.title}">
          <div>
            <div style="font-weight:600;">${it.title}</div>
            <div style="color:var(--muted); font-size:13px;">${it.brand || ''}</div>
            <div class="qty" style="margin-top:6px;">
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
        box.appendChild(row);
      });
    }

    const st = subtotal();
    const disc = computeDiscount(st);
    const ship = shipping(st, disc);
    const total = Math.max(0, st - disc + ship);

    byId('cpSubtotal').textContent = INR(st);
    byId('cpDiscount').textContent = `- ${INR(disc)}`;
    byId('cpShipping').textContent = INR(ship);
    byId('cpTotal').textContent = INR(total);
  }

  // Update qty / remove
  byId('cpItems').addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-act]');
    if (!btn) return;
    const id = btn.getAttribute('data-id');
    const act = btn.getAttribute('data-act');
    const it = cart.find(x => x.id === id);
    if (!it) return;
    if (act === 'inc') it.qty += 1;
    if (act === 'dec') it.qty = Math.max(1, it.qty - 1);
    if (act === 'rm') {
      cart = cart.filter(x => x.id !== id);
    }
    save(CART_KEY, cart);
    render();
  });

  // Apply coupon
  byId('cpApply').addEventListener('click', () => {
    const input = byId('cpCoupon');
    const code = (input.value || '').trim().toUpperCase();
    if (!code) return alert('Enter coupon code');
    const list = load(LS_KEYS.COUPONS, []);
    const c = list.find(x => (x.code || '').toUpperCase() === code);
    if (!c) return alert('Invalid coupon');
    const st = subtotal();
    const today = new Date().toISOString().slice(0,10);
    if (c.expiry && c.expiry < today) return alert('Coupon expired');
    if (c.min && st < c.min) return alert(`Minimum cart value ${INR(c.min)} not met`);
    applied = { ...c };
    render();
    alert('Coupon applied');
  });

  // Checkout
  byId('cpCheckout').addEventListener('click', () => {
    if (cart.length === 0) return alert('Cart is empty');
    const st = subtotal();
    const disc = computeDiscount(st);
    const ship = shipping(st, disc);
    const total = Math.max(0, st - disc + ship);

    const current = load(AUTH_KEY, null);
    let name, mobile, address;
    if (current) {
      name = current.name; mobile = current.mobile; address = current.address || prompt('Enter address');
    } else {
      name = prompt('Enter your name'); if (!name) return;
      mobile = prompt('Enter mobile number'); if (!mobile) return;
      address = prompt('Enter address');
    }
    const orderId = 'ORD' + Date.now();
    const order = {
      id: orderId,
      date: new Date().toISOString(),
      items: cart,
      subtotal: st,
      discount: disc,
      shipping: ship,
      total,
      coupon: applied ? applied.code : null,
      user: { name, mobile, address }
    };
    const orders = load(LS_KEYS.ORDERS, []);
    orders.push(order); save(LS_KEYS.ORDERS, orders);
    const users = load(LS_KEYS.USERS, {});
    const key = mobile; if (!users[key]) users[key] = { name, mobile, address, orderCount: 0 };
    users[key].orderCount = (users[key].orderCount || 0) + 1; users[key].name = name; users[key].address = address || users[key].address;
    save(LS_KEYS.USERS, users);

    cart = []; save(CART_KEY, cart);
    alert(`Order placed! ID: ${orderId}`);
    window.location.href = 'orders.html';
  });

  // Initial render
  render();
})();
