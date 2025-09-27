// Simple client-side auth using localStorage
(function(){
  const LS_KEYS = {
    USERS: 'allmrt_users_v1',
    CURRENT: 'allmrt_current_user_v1',
    OTPS: 'allmrt_otps_v1',
  };
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));

  const $ = (sel, r=document) => r.querySelector(sel);
  const msg = $('#authMsg');

  // Tabs
  const tabLogin = $('#tabLogin');
  const tabSignup = $('#tabSignup');
  const tabOtp = $('#tabOtp');
  const formLogin = $('#formLogin');
  const formSignup = $('#formSignup');
  const formOtp = $('#formOtp');
  const sendOtpBtn = $('#sendOtpBtn');

  function setTab(which) {
    const isLogin = which === 'login';
    const isSignup = which === 'signup';
    const isOtp = which === 'otp';
    if (tabLogin) tabLogin.classList.toggle('active', isLogin);
    if (tabSignup) tabSignup.classList.toggle('active', isSignup);
    if (tabOtp) tabOtp.classList.toggle('active', isOtp);
    if (formLogin) formLogin.classList.toggle('hidden', !isLogin);
    if (formSignup) formSignup.classList.toggle('hidden', !isSignup);
    if (formOtp) formOtp.classList.toggle('hidden', !isOtp);
    msg.textContent = '';
  }

  if (tabLogin) tabLogin.addEventListener('click', () => setTab('login'));
  if (tabSignup) tabSignup.addEventListener('click', () => setTab('signup'));
  if (tabOtp) tabOtp.addEventListener('click', () => setTab('otp'));

  // Ensure OTP tab is default when login form not present
  if (!formLogin && tabOtp) {
    setTab('otp');
  }

  // Signup
  if (formSignup) formSignup.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#suName').value.trim();
    const mobile = $('#suMobile').value.trim();
    const address = $('#suAddress').value.trim();
    const password = $('#suPassword').value;
    if (!name || !mobile || !password) {
      msg.textContent = 'Please fill all required fields';
      return;
    }
    const users = load(LS_KEYS.USERS, {});
    if (users[mobile]) {
      msg.textContent = 'User already exists with this mobile';
      return;
    }
    users[mobile] = { name, mobile, address, password, orderCount: 0 };
    save(LS_KEYS.USERS, users);
    save(LS_KEYS.CURRENT, { name, mobile, address });
    msg.textContent = 'Account created. Redirecting...';
    setTimeout(() => window.location.href = 'index.html', 700);
  });

  // Login
  if (formLogin) formLogin.addEventListener('submit', (e) => {
    e.preventDefault();
    const mobile = $('#loginMobile').value.trim();
    const password = $('#loginPassword').value;
    const users = load(LS_KEYS.USERS, {});
    const u = users[mobile];
    if (!u || u.password !== password) {
      msg.textContent = 'Invalid mobile or password';
      return;
    }
    save(LS_KEYS.CURRENT, { name: u.name, mobile: u.mobile, address: u.address });
    msg.textContent = 'Login successful. Redirecting...';
    setTimeout(() => window.location.href = 'index.html', 600);
  });

  // OTP Login: Send OTP
  if (sendOtpBtn) {
    sendOtpBtn.addEventListener('click', () => {
      const mobile = ($('#otpMobile').value || '').trim();
      if (!mobile) { msg.textContent = 'Enter mobile number first'; $('#otpMobile').focus(); return; }
      // very basic validation: 10+ digits
      const digits = mobile.replace(/\D/g, '');
      if (digits.length < 10) { msg.textContent = 'Please enter a valid mobile number'; $('#otpMobile').focus(); return; }
      // Cooldown to prevent repeated clicks
      if (sendOtpBtn.disabled) return;
      sendOtpBtn.disabled = true;
      let cooldown = 30;
      const originalText = sendOtpBtn.textContent;
      sendOtpBtn.textContent = `Resend in ${cooldown}s`;
      const iv = setInterval(() => {
        cooldown -= 1;
        sendOtpBtn.textContent = `Resend in ${cooldown}s`;
        if (cooldown <= 0) {
          clearInterval(iv);
          sendOtpBtn.disabled = false;
          sendOtpBtn.textContent = originalText;
        }
      }, 1000);
      // generate 6-digit code
      const code = String(Math.floor(100000 + Math.random()*900000));
      const expiresAt = Date.now() + 5*60*1000; // 5 minutes
      const otps = load(LS_KEYS.OTPS, {});
      otps[mobile] = { code, expiresAt };
      save(LS_KEYS.OTPS, otps);
      msg.textContent = `OTP sent to ${mobile}. Demo OTP: ${code} (valid 5 min)`;
      try { alert(`Your OTP is ${code}`); } catch(e){}
      $('#otpCode').focus();
    });
  }

  // OTP Login: Verify
  if (formOtp) {
    formOtp.addEventListener('submit', (e) => {
      e.preventDefault();
      const mobile = ($('#otpMobile').value || '').trim();
      const codeInput = ($('#otpCode').value || '').trim();
      const otps = load(LS_KEYS.OTPS, {});
      const rec = otps[mobile];
      if (!mobile || !codeInput) { msg.textContent = 'Enter mobile and OTP'; return; }
      if (!rec) { msg.textContent = 'Please request OTP first'; return; }
      if (Date.now() > rec.expiresAt) { msg.textContent = 'OTP expired. Please resend.'; return; }
      if (codeInput !== rec.code) { msg.textContent = 'Invalid OTP'; return; }

      // Success: login or create minimal account if not exists
      const users = load(LS_KEYS.USERS, {});
      let u = users[mobile];
      if (!u) {
        const anonName = `User ${mobile.slice(-4)}`;
        u = { name: anonName, mobile, address: '', password: '', orderCount: 0 };
        users[mobile] = u;
        save(LS_KEYS.USERS, users);
      }
      save(LS_KEYS.CURRENT, { name: u.name, mobile: u.mobile, address: u.address, avatar: u.avatar });
      // Invalidate OTP
      delete otps[mobile];
      save(LS_KEYS.OTPS, otps);
      msg.textContent = 'Logged in with OTP. Redirecting...';
      setTimeout(() => window.location.href = 'index.html', 600);
    });
  }
})();
