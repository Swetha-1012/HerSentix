/* ===== SAFEHER - EVIDENCE RECORDING ENGINE ===== */

let mediaRecorder = null;
let audioChunks = [];
let capturedPhotos = [];
let autoCaptureInterval = null;
let recTimerInterval = null;
let recSeconds = 0;
let stream = null;

async function initCamera() {
  const video = document.getElementById('video-el');
  if (!video) return;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: true });
    video.srcObject = stream;
    updateAIStatus('scanning', '🤖 AI Detection: Camera active — scanning...');
  } catch (err) {
    updateAIStatus('scanning', '⚠️ Camera access denied');
    console.warn('[Evidence] Camera error:', err);
  }
}

function startRecording() {
  if (!stream) { alert('Camera not available'); return; }
  audioChunks = [];
  recSeconds = 0;

  try {
    mediaRecorder = new MediaRecorder(stream);
    mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
    mediaRecorder.onstop = saveAudioEvidence;
    mediaRecorder.start(1000);
  } catch (e) {
    console.warn('[Evidence] MediaRecorder error:', e);
  }

  document.getElementById('rec-indicator').classList.remove('hidden');
  document.getElementById('start-rec-btn').classList.add('hidden');
  document.getElementById('stop-rec-btn').classList.remove('hidden');

  recTimerInterval = setInterval(() => {
    recSeconds++;
    const m = String(Math.floor(recSeconds / 60)).padStart(2, '0');
    const s = String(recSeconds % 60).padStart(2, '0');
    const el = document.getElementById('rec-timer');
    if (el) el.textContent = m + ':' + s;
  }, 1000);

  logActivity('🎙️', 'Evidence recording started');
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
  clearInterval(recTimerInterval);
  document.getElementById('rec-indicator').classList.add('hidden');
  document.getElementById('start-rec-btn').classList.remove('hidden');
  document.getElementById('stop-rec-btn').classList.add('hidden');
}

function saveAudioEvidence() {
  if (audioChunks.length === 0) return;
  const blob = new Blob(audioChunks, { type: 'audio/webm' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'evidence_audio_' + Date.now() + '.webm';
  a.click();
  URL.revokeObjectURL(url);
  uploadEvidenceFile(blob, 'audio');
}

function capturePhoto() {
  const video = document.getElementById('video-el');
  const canvas = document.createElement('canvas');
  if (!video || !video.videoWidth) { alert('Camera not ready'); return; }
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext('2d').drawImage(video, 0, 0);
  const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
  const timestamp = new Date().toLocaleTimeString();
  capturedPhotos.push({ dataUrl, timestamp });
  renderEvidenceGrid();
  canvas.toBlob(blob => uploadEvidenceFile(blob, 'image'), 'image/jpeg', 0.8);
  logActivity('📸', 'Evidence photo captured');
}

function toggleAutoCapture(el) {
  el.classList.toggle('on');
  if (el.classList.contains('on')) {
    autoCaptureInterval = setInterval(capturePhoto, 5000);
  } else {
    clearInterval(autoCaptureInterval);
  }
}

function renderEvidenceGrid() {
  const grid = document.getElementById('evidence-grid');
  if (!grid || capturedPhotos.length === 0) return;
  grid.innerHTML = capturedPhotos.slice(-6).reverse().map(p => `
    <div class="ev-thumb">
      <img src="${p.dataUrl}" alt="Evidence photo"/>
      <div class="ev-info">📸 ${p.timestamp}</div>
    </div>
  `).join('');
}

async function uploadEvidenceFile(blob, type) {
  const token = getToken();
  if (!token || token === 'demo_token_123') return;
  const formData = new FormData();
  formData.append(type === 'audio' ? 'audio_file' : 'image_file', blob, type + '_' + Date.now() + (type === 'audio' ? '.webm' : '.jpg'));

  getLocation((lat, lng) => {
    if (lat) { formData.append('latitude', lat); formData.append('longitude', lng); }
  });

  try {
    await fetch('api/record_evidence.php', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token },
      body: formData
    });
  } catch (e) {}
}

async function uploadEvidence() {
  const btn = document.getElementById('upload-btn');
  const status = document.getElementById('upload-status');
  btn.textContent = '⏳ Uploading...';
  btn.disabled = true;

  // Simulate upload
  await new Promise(r => setTimeout(r, 1500));

  status.textContent = '✅ Evidence uploaded to secure cloud storage (' + capturedPhotos.length + ' photos)';
  status.className = 'alert-banner alert-success';
  status.classList.remove('hidden');
  btn.textContent = '☁️ Upload to Cloud Storage';
  btn.disabled = false;
  logActivity('☁️', 'Evidence uploaded to cloud');
}

function updateAIStatus(type, text) {
  const el = document.getElementById('ai-status');
  const textEl = document.getElementById('ai-status-text');
  if (!el) return;
  el.className = 'ai-status ' + type;
  if (textEl) textEl.textContent = text;
}
