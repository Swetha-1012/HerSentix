 HEAD
# SafeHer – Women Safety PWA

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Browser)                    │
│  HTML + CSS + Vanilla JS  |  PWA (Service Worker)       │
│  ┌──────────┐ ┌────────┐ ┌──────────┐ ┌─────────────┐  │
│  │ Voice SOS│ │AI Pose │ │Evidence  │ │GPS Tracking │  │
│  │(Web API) │ │(TF.js) │ │(MediaRec)│ │(Geolocation)│  │
│  └────┬─────┘ └───┬────┘ └────┬─────┘ └──────┬──────┘  │
└───────┼───────────┼───────────┼──────────────┼──────────┘
        │           │           │              │
        ▼           ▼           ▼              ▼
┌─────────────────────────────────────────────────────────┐
│                   PHP REST API Layer                     │
│  /register  /login  /send_sos  /save_location           │
│  /save_contact  /record_evidence  /save_suspicious      │
└─────────────────────────┬───────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────┐
│                  MySQL Database                          │
│  users | emergency_contacts | sos_alerts                │
│  location_history | evidence_records | notification_logs│
└─────────────────────────────────────────────────────────┘
```

## Setup Instructions

### 1. Database
```sql
mysql -u root -p < database/schema.sql
```

### 2. Backend Config
Edit `api/config.php`:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'safeher_db');
define('DB_USER', 'your_db_user');
define('DB_PASS', 'your_db_password');
define('JWT_SECRET', 'your_strong_secret_key');
```

### 3. Google Maps API
- Get key from https://console.cloud.google.com
- Enable: Maps JavaScript API, Directions API, Places API
- Add key in `settings.html` or replace `YOUR_GOOGLE_MAPS_API_KEY` in tracking/safe-route pages

### 4. TensorFlow.js (AI Detection)
Add to `evidence.html` before closing `</body>`:
```html
<script src="https://cdn.jsdelivr.net/npm/@tensorflow/tfjs@4.x/dist/tf.min.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@tensorflow-models/pose-detection@2.x/dist/pose-detection.js"></script>
```

### 5. Deploy
- Place on Apache/Nginx with PHP 7.4+
- Create `uploads/evidence/` folder with write permissions: `chmod 755 uploads/`
- Enable HTTPS (required for camera, geolocation, service worker)

## API Reference

| Endpoint | Method | Auth | Description |
|---|---|---|---|
| `/api/register.php` | POST | No | Register new user |
| `/api/login.php` | POST | No | Login, returns JWT |
| `/api/save_contact.php` | POST | JWT | Add emergency contact |
| `/api/get_contacts.php` | GET | JWT | List contacts |
| `/api/send_sos.php` | POST | JWT | Trigger SOS alert |
| `/api/save_location.php` | POST | JWT | Save GPS location |
| `/api/record_evidence.php` | POST | JWT | Upload audio/image |
| `/api/save_suspicious_detection.php` | POST | JWT | Log AI detection |

## Key Features

- **Voice SOS**: Web Speech API listens for "HELP ME" keyword continuously
- **AI Detection**: TensorFlow.js MoveNet detects multiple persons in camera feed
- **Evidence**: MediaRecorder API captures audio + canvas photo every 5s
- **GPS Tracking**: Geolocation watchPosition with 30s backend sync
- **Safe Routes**: Google Maps Directions API with walking mode
- **PWA**: Installable, works offline, background sync for SOS

# HerSentix
This app is highly useful for women while travelling to a place alone. This app contains features that makes women to fight the danger alone.
 7e159e187a5ade890eeb0d2200a99af68517ccc7
