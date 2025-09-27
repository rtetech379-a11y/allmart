(function(){
  const AUTH_KEY = 'allmrt_current_user_v1';
  const USERS_KEY = 'allmrt_users_v1';
  const load = (k, d) => JSON.parse(localStorage.getItem(k) || JSON.stringify(d));
  const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
  const $ = (s, r=document) => r.querySelector(s);

  const current = load(AUTH_KEY, null);
  if (!current) {
    alert('Please login first');
    window.location.href = 'login.html';
    return;
  }

  $('#pName').value = current.name || '';
  $('#pMobile').value = current.mobile || '';
  $('#pAddress').value = current.address || '';
  const placeholderSvg = 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72"><rect width="100%" height="100%" fill="%23e2e8f0"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-family="Arial" font-size="28" fill="%2394a3b8">👤</text></svg>';
  const avatarPreview = $('#pAvatarPreview');
  avatarPreview.src = current.avatar || placeholderSvg;
  let newAvatarData = null;

  const avatarInput = $('#pAvatar');
  avatarInput.addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { alert('Please select an image'); return; }
    const reader = new FileReader();
    reader.onload = () => {
      newAvatarData = reader.result;
      avatarPreview.src = newAvatarData;
    };
    reader.readAsDataURL(file);
  });

  $('#saveProfile').addEventListener('click', () => {
    const name = $('#pName').value.trim();
    const address = $('#pAddress').value.trim();
    if (!name) return alert('Name is required');

    // Update current user
    const updated = { ...current, name, address };
    if (newAvatarData) updated.avatar = newAvatarData;
    save(AUTH_KEY, updated);

    // Update users DB
    const users = load(USERS_KEY, {});
    if (users[current.mobile]) {
      users[current.mobile].name = name;
      users[current.mobile].address = address;
      if (newAvatarData) users[current.mobile].avatar = newAvatarData;
      save(USERS_KEY, users);
    }

    alert('Profile saved');
  });
})();
