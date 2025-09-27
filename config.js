// Global configuration for keys
// Razorpay Key ID is primarily managed from the Admin Panel (Settings tab).
// Test mode key starts with rzp_test_... and Live with rzp_live_...
(function(){
  const SETTINGS_KEY = 'allmrt_settings_v1';
  try {
    const s = JSON.parse(localStorage.getItem(SETTINGS_KEY) || '{}');
    const fromAdmin = (s && s.razorpayKeyId) ? String(s.razorpayKeyId) : '';
    // Fallback if admin not set yet
    const fallback = 'rzp_test_1234567890abcdef';
    window.RAZORPAY_KEY_ID = fromAdmin || fallback;
  } catch (e) {
    window.RAZORPAY_KEY_ID = 'rzp_test_1234567890abcdef';
  }
})();
