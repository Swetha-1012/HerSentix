/* ===== SAFEHER - CORE APP UTILITIES ===== */

// Auth helpers
function requireAuth() {
  if (!localStorage.getItem('safeher_token')) {
    window.location.href = 'login.html';
  }
}

function getUser() {
  try {
    return JSON.parse(localStorage.getItem('safeher_user') || 'null');
  } catch (e) { return null; }
}

function getToken() {
  return localStorage.getItem('safeher_token');
}

function logout() {
  localStorage.removeItem('safeher_token');
  localStorage.removeItem('safeher_user');
  window.location.href = 'login.html';
}

// Geolocation helper
function getLocation(callback) {
  if (!navigator.geolocation) {
    callback(null, null, 'Geolocation not supported');
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => callback(pos.coords.latitude, pos.coords.longitude),
    err => callback(null, null, err.message),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

// Log activity
function logActivity(icon, title) {
  const logs = JSON.parse(localStorage.getItem('safeher_activity') || '[]');
  logs.push({ icon, title, time: new Date().toLocaleString() });
  if (logs.length > 20) logs.shift();
  localStorage.setItem('safeher_activity', JSON.stringify(logs));
}

// API helper
async function apiCall(endpoint, method, body) {
  const token = getToken();
  const opts = {
    method: method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': 'Bearer ' + token } : {})
    }
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch('api/' + endpoint, opts);
  return res.json();
}

// Format timestamp
function formatTime(iso) {
  return new Date(iso).toLocaleString();
}

// Play alert sound
function playAlertSound() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [880, 660, 880, 660].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = freq;
      osc.type = 'square';
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.25 + 0.2);
      osc.start(ctx.currentTime + i * 0.25);
      osc.stop(ctx.currentTime + i * 0.25 + 0.25);
    });
  } catch (e) {}
}

// Vibrate device
function vibrate(pattern) {
  if (navigator.vibrate) navigator.vibrate(pattern || [200, 100, 200]);
}
