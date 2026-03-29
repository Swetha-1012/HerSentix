/* ===== SAFEHER - AI SUSPICIOUS PERSON DETECTION (TensorFlow.js / MoveNet) ===== */

let aiModel = null;
let aiRunning = false;
let detectionInterval = null;
let suspiciousFrameCount = 0;
const SUSPICIOUS_THRESHOLD = 8; // frames before alert

async function loadAIModel() {
  updateAIStatus('scanning', '🤖 Loading AI model...');
  try {
    // Load TensorFlow.js + MoveNet via CDN (loaded in HTML)
    if (typeof tf === 'undefined' || typeof poseDetection === 'undefined') {
      updateAIStatus('scanning', '🤖 AI model: TF.js not loaded (add CDN scripts)');
      return false;
    }
    const model = poseDetection.SupportedModels.MoveNet;
    aiModel = await poseDetection.createDetector(model, {
      modelType: poseDetection.movenet.modelType.SINGLEPOSE_LIGHTNING
    });
    updateAIStatus('scanning', '🤖 AI Detection: Active — monitoring...');
    aiRunning = true;
    return true;
  } catch (e) {
    console.warn('[AI] Model load failed:', e);
    updateAIStatus('scanning', '🤖 AI Detection: Running in simulation mode');
    startSimulatedDetection();
    return false;
  }
}

async function runPoseDetection() {
  const video = document.getElementById('video-el');
  const canvas = document.getElementById('ai-canvas');
  if (!video || !canvas || !aiModel) return;

  const ctx = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  try {
    const poses = await aiModel.estimatePoses(video);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (poses.length > 1) {
      // Multiple people detected — potential threat
      suspiciousFrameCount++;
      drawPoses(ctx, poses, '#E63946');
      updateAIStatus('alert', `⚠️ ${poses.length} persons detected nearby!`);

      if (suspiciousFrameCount >= SUSPICIOUS_THRESHOLD) {
        triggerAIAlert(poses.length);
      }
    } else {
      suspiciousFrameCount = Math.max(0, suspiciousFrameCount - 1);
      drawPoses(ctx, poses, '#2DC653');
      updateAIStatus('scanning', `🤖 AI: ${poses.length} person detected — Safe`);
    }
  } catch (e) {
    console.warn('[AI] Detection error:', e);
  }
}

function drawPoses(ctx, poses, color) {
  const connections = [
    [5, 6], [5, 7], [7, 9], [6, 8], [8, 10],
    [5, 11], [6, 12], [11, 12], [11, 13], [13, 15], [12, 14], [14, 16]
  ];
  poses.forEach(pose => {
    const kp = pose.keypoints;
    // Draw skeleton
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    connections.forEach(([a, b]) => {
      if (kp[a].score > 0.3 && kp[b].score > 0.3) {
        ctx.beginPath();
        ctx.moveTo(kp[a].x, kp[a].y);
        ctx.lineTo(kp[b].x, kp[b].y);
        ctx.stroke();
      }
    });
    // Draw keypoints
    kp.forEach(k => {
      if (k.score > 0.3) {
        ctx.beginPath();
        ctx.arc(k.x, k.y, 4, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.fill();
      }
    });
  });
}

async function triggerAIAlert(personCount) {
  if (!aiRunning) return;
  aiRunning = false; // prevent repeated triggers
  suspiciousFrameCount = 0;

  playAlertSound();
  vibrate([400, 200, 400]);
  updateAIStatus('alert', `🚨 SUSPICIOUS ACTIVITY: ${personCount} persons following!`);

  // Save to backend
  const token = getToken();
  if (token && token !== 'demo_token_123') {
    getLocation(async (lat, lng) => {
      try {
        await fetch('api/save_suspicious_detection.php', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
          body: JSON.stringify({ person_count: personCount, latitude: lat, longitude: lng, timestamp: new Date().toISOString() })
        });
      } catch (e) {}
    });
  }

  logActivity('🤖', `AI detected ${personCount} suspicious persons`);

  // Auto-start evidence and prepare SOS
  startRecording();
  const autoToggle = document.getElementById('auto-capture-toggle');
  if (autoToggle && !autoToggle.classList.contains('on')) {
    toggleAutoCapture(autoToggle);
  }

  // Show alert banner
  setTimeout(() => {
    if (confirm(`⚠️ AI detected suspicious activity!\n${personCount} persons detected nearby.\n\nTrigger SOS now?`)) {
      window.location.href = 'sos.html?auto=1';
    } else {
      aiRunning = true; // resume detection
    }
  }, 500);
}

// Simulated detection for demo (when TF.js not available)
function startSimulatedDetection() {
  let simCount = 0;
  detectionInterval = setInterval(() => {
    simCount++;
    if (simCount % 30 === 0) {
      // Simulate suspicious detection every 30 cycles
      updateAIStatus('alert', '⚠️ Simulated: Suspicious movement detected!');
      setTimeout(() => updateAIStatus('scanning', '🤖 AI Detection: Monitoring (simulation mode)'), 3000);
    }
  }, 1000);
}

// Start AI when camera is ready
document.addEventListener('DOMContentLoaded', () => {
  const video = document.getElementById('video-el');
  if (video) {
    video.addEventListener('loadeddata', async () => {
      const loaded = await loadAIModel();
      if (loaded) {
        detectionInterval = setInterval(runPoseDetection, 500);
      }
    });
  }
});
