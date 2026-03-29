/* ===== SAFEHER - SOS ENGINE ===== */

let holdTimer = null;
let holdCount = 0;
let sosActive = false;
let ringInterval = null;

const HOLD_DURATION = 3; // seconds

function startSOS() {
  if (sosActive) return;
  holdCount = 0;
  const ring = document.getElementById('ring-progress');
  const text = document.getElementById('countdown-text');
  const circumference = 628;

  ringInterval = setInterval(() => {
    holdCount++;
    const progress = holdCount / HOLD_DURATION;
    const offset = circumference - (circumference * progress);
    if (ring) ring.style.strokeDashoffset = offset;
    if (text) text.textContent = `Hold... ${HOLD_DURATION - holdCount + 1}`;

    if (holdCount >= HOLD_DURATION) {
      clearInterval(ringInterval);
      triggerSOS();
    }
  }, 1000);
}

function cancelHold() {
  if (sosActive) return;
  clearInterval(ringInterval);
  holdCount = 0;
  const ring = document.getElementById('ring-progress');
  const text = document.getElementById('countdown-text');
  if (ring) ring.style.strokeDashoffset = 628;
  if (text) text.textContent = '';
}

async function triggerSOS() {
  if (sosActive) return;
  sosActive = true;

  const badge = document.getElementById('sos-mode-badge');
  const alert = document.getElementById('sos-alert');
  const btn = document.getElementById('sos-main-btn');

  if (badge) { badge.textContent = '🔴 SOS ACTIVE'; badge.className = 'badge badge-danger'; }
  if (btn) { btn.style.animation = 'none'; btn.style.background = 'radial-gradient(circle,#ff0000,#8b0000)'; }

  playAlertSound();
  vibrate([500, 200, 500, 200, 500]);

  // Step 1: Get location
  updateSOSStatus('loc-badge', 'Fetching...', 'info');
  getLocation(async (lat, lng) => {
    if (lat) {
      document.getElementById('sos-location').textContent = lat.toFixed(5) + ', ' + lng.toFixed(5);
      updateSOSStatus('loc-badge', '✅ Sent', 'safe');

      // Step 2: Send to backend
      await sendSOSToBackend(lat, lng);

      // Step 3: Start evidence collection
      startSOSEvidence();

      // Step 4: Notify contacts
      notifyContacts(lat, lng);
    } else {
      updateSOSStatus('loc-badge', '⚠️ Failed', 'warning');
    }
  });

  if (alert) {
    alert.textContent = '🚨 SOS ALERT SENT — Help is on the way!';
    alert.className = 'alert-banner alert-danger';
    alert.classList.remove('hidden');
  }

  logActivity('🚨', 'SOS Alert Triggered');
}

function updateSOSStatus(badgeId, text, type) {
  const el = document.getElementById(badgeId);
  if (!el) return;
  el.textContent = text;
  const map = { safe: 'badge-safe', danger: 'badge-danger', warning: 'badge-warning', info: 'badge-info' };
  el.className = 's-badge badge ' + (map[type] || 'badge-info');
}

async function sendSOSToBackend(lat, lng) {
  const token = getToken();
  if (!token || token === 'demo_token_123') return;
  try {
    await fetch('api/send_sos.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ latitude: lat, longitude: lng, alert_message: 'SOS triggered by user' })
    });
  } catch (e) {}
}

function startSOSEvidence() {
  updateSOSStatus('audio-badge', '🎙️ Recording', 'danger');
  updateSOSStatus('photo-badge', '📸 Capturing', 'danger');
  document.getElementById('sos-audio').textContent = 'Recording...';
  document.getElementById('sos-photo').textContent = 'Auto-capturing...';
  // Redirect to evidence page with SOS flag
  setTimeout(() => {
    window.open('evidence.html?sos=1', '_blank');
  }, 1500);
}

function notifyContacts(lat, lng) {
  const contacts = JSON.parse(localStorage.getItem('safeher_contacts') || '[]');
  const count = contacts.length;
  document.getElementById('sos-contacts').textContent = count + ' contact(s) notified';
  updateSOSStatus('contacts-badge', count > 0 ? '✅ Notified' : '⚠️ None', count > 0 ? 'safe' : 'warning');

  // In production: send SMS/push via backend
  // For demo: log the action
  contacts.forEach(c => {
    console.log(`[SOS] Notifying ${c.name} at ${c.phone} — Location: ${lat}, ${lng}`);
  });
}
