(function(){
  const AUTH_KEY = 'allmrt_current_user_v1';
  const ORDERS_KEY = 'allmrt_orders_v1';
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const $ = (s, r=document) => r.querySelector(s);

  const current = load(AUTH_KEY, null);
  if (!current) {
    alert('Please login first');
    window.location.href = 'login.html';
    return;
  }

  const orders = load(ORDERS_KEY, []);
  const mine = orders.filter(o => o.user && o.user.mobile === current.mobile);

  const tbody = $('#ordersBody');
  if (mine.length === 0) {
    tbody.innerHTML = '<tr><td colspan="4">No orders yet.</td></tr>';
    return;
  }

  tbody.innerHTML = mine.map(o => {
    const items = o.items.reduce((sum, it) => sum + it.qty, 0);
    const date = new Date(o.date).toLocaleString();
    const total = `₹${o.total.toLocaleString('en-IN')}`;
    return `<tr><td>${o.id}</td><td>${date}</td><td>${items}</td><td>${total}</td></tr>`;
  }).join('');
})();
