/* ===== SAFEHER - VOICE SOS ENGINE ===== */

let recognition = null;
let voiceActive = false;

function startVoiceSOS() {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    console.warn('[Voice] Web Speech API not supported');
    return;
  }

  const keyword = (localStorage.getItem('safeher_voice_keyword') || 'HELP ME').toLowerCase();

  recognition = new SpeechRecognition();
  recognition.continuous = true;
  recognition.interimResults = true;
  recognition.lang = 'en-US';
  voiceActive = true;

  recognition.onresult = function(event) {
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const transcript = event.results[i][0].transcript.toLowerCase().trim();
      console.log('[Voice] Heard:', transcript);

      if (transcript.includes(keyword)) {
        console.log('[Voice] Keyword detected! Triggering SOS...');
        stopVoiceSOS();
        playAlertSound();
        vibrate([300, 100, 300, 100, 300]);
        logActivity('🎙️', 'Voice SOS triggered: "' + keyword.toUpperCase() + '"');
        window.location.href = 'sos.html?auto=1';
      }
    }
  };

  recognition.onerror = function(e) {
    if (e.error !== 'no-speech') {
      console.warn('[Voice] Error:', e.error);
      // Auto-restart on recoverable errors
      if (voiceActive && e.error !== 'not-allowed') {
        setTimeout(() => { if (voiceActive) recognition.start(); }, 1000);
      }
    }
  };

  recognition.onend = function() {
    // Keep listening
    if (voiceActive) {
      setTimeout(() => { try { recognition.start(); } catch(e) {} }, 500);
    }
  };

  try {
    recognition.start();
    console.log('[Voice] Listening for keyword:', keyword);
  } catch (e) {
    console.warn('[Voice] Could not start recognition:', e);
  }
}

function stopVoiceSOS() {
  voiceActive = false;
  if (recognition) {
    try { recognition.stop(); } catch (e) {}
    recognition = null;
  }
}
