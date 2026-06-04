# 🚀 Quick Start Guide

Get the Appointment Reminder System running in 5 minutes!

## ⚡ Quick Setup (Development)

### 1️⃣ Clone & Install

```bash
# Backend setup
cd server
cp .env.example .env
npm install

# Frontend setup (in another terminal)
cd client
cp .env.example .env
npm install
```

### 2️⃣ Start Services

```bash
# Terminal 1: Backend
cd server
npm run dev
# Output: ✓ Server running on port 5000

# Terminal 2: Frontend
cd client
npm run dev
# Output: ✓ VITE ready in 200ms → Local: http://localhost:5173
```

### 3️⃣ Visit Application

Open browser: **http://localhost:5173**

That's it! You now have:
- ✅ Appointment form working
- ✅ Dashboard displaying appointments
- ✅ Simulated message logging (no API keys needed yet)

---

## 🔌 Add Real Integrations (Optional)

### Firebase Firestore

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create project → Enable Firestore
3. Settings → Service Accounts → Generate Private Key
4. Copy credentials to `server/.env`:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMIIEvQ...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
```

### Twilio SMS/WhatsApp

1. Go to [Twilio Console](https://www.twilio.com/console)
2. Copy Account SID and Auth Token
3. Get a Twilio phone number
4. Add to `server/.env`:

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890
USE_WHATSAPP=false
```

Now real messages will be sent!

---

## 📁 Project Structure

```
📦 appointment-reminder-system/
 ├── 📂 server/              # Express backend
 │  ├── 📂 config/           # Firebase config
 │  ├── 📂 controllers/      # Business logic
 │  ├── 📂 routes/           # API routes
 │  ├── 📂 services/         # SMS & Reminders
 │  ├── 📂 middleware/       # Error handling
 │  ├── .env.example         # Template
 │  ├── package.json
 │  └── server.js            # Entry point
 │
 ├── 📂 client/              # React frontend
 │  ├── 📂 src/
 │  │  ├── 📂 components/    # React components
 │  │  ├── 📂 pages/         # Page components
 │  │  ├── App.jsx           # Main app
 │  │  ├── main.jsx          # Entry point
 │  │  └── index.css         # Global styles
 │  ├── 📂 public/           # Static files
 │  ├── .env.example         # Template
 │  ├── package.json
 │  └── vite.config.js       # Build config
 │
 ├── README.md               # Full documentation
 ├── DEPLOYMENT.md           # Deployment guide
 └── QUICK_START.md          # This file
```

---

## 🎯 Key Features

### 📝 Create Appointment
```bash
POST /api/appointments
{
  "name": "John Doe",
  "phone": "+1234567890",
  "appointmentTime": "2024-01-20T15:00:00Z",
  "notes": "Optional notes"
}
```

### 📊 View Dashboard
- Browse all appointments
- Search by name or phone
- Sort by date/time
- Delete appointments

### 💬 Auto Messages
- Confirmation sent immediately
- Reminder sent 1 hour before
- SMS or WhatsApp (configurable)

### ⏰ Background Jobs
- Runs every minute
- Checks for upcoming appointments
- Sends reminders automatically

---

## 🧪 Test Workflows

### ✅ Test Without API Keys

1. Open http://localhost:5173
2. Fill form:
   - Name: `John Doe`
   - Phone: `+1234567890`
   - Date/Time: Future date
3. Click "Book Appointment"
4. Check backend console for simulated messages
5. Go to Dashboard to see appointment

### ✅ Test With Twilio

1. Add Twilio credentials to `server/.env`
2. Restart backend (`npm run dev`)
3. Create appointment
4. Check Twilio logs to verify SMS/WhatsApp sent

---

## 📝 Common Tasks

### View Backend Logs
```bash
# Already showing in terminal when running "npm run dev"
# Look for ✓ and 📱 messages
```

### View Database (Firebase)
1. Go to Firebase Console
2. Firestore → Collections → "appointments"
3. See all stored appointments

### Test API Endpoint
```bash
# Get all appointments
curl http://localhost:5000/api/appointments

# Create appointment
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-20T15:00:00Z"
  }'

# Check server health
curl http://localhost:5000/health
```

---

## 🆘 Troubleshooting

### Port 5000 Already in Use

```bash
# Find what's using it
lsof -i :5000

# Kill it
kill -9 <PID>

# Or use different port
PORT=5001 npm run dev
```

### Frontend Can't Connect to Backend

1. Check backend is running: `http://localhost:5000/health`
2. Verify VITE_API_URL in `client/.env`
3. Restart frontend dev server

### "Firebase not initialized"

- Check `server/.env` has Firebase credentials
- Restart backend
- Check console for errors

### Messages Not Sending

If Twilio configured:
- Check credentials are correct
- Verify account has balance
- Check Twilio console for delivery status

If using simulated (no credentials):
- Messages logged to backend console
- Should see `[SIMULATED SMS]` prefix

---

## 📚 Key Files Explained

### Backend

| File | Purpose |
|------|---------|
| `server.js` | Express app, port setup, middleware |
| `config/firebase.js` | Firebase Admin SDK init |
| `services/smsService.js` | Twilio SMS/WhatsApp sending |
| `services/reminderService.js` | Cron job for 1-hour reminders |
| `controllers/appointmentController.js` | CRUD logic |
| `routes/appointments.js` | API endpoint definitions |

### Frontend

| File | Purpose |
|------|---------|
| `App.jsx` | Main component, routing |
| `components/AppointmentForm.jsx` | Booking form |
| `components/Dashboard.jsx` | Appointment list & search |
| `components/Navbar.jsx` | Navigation bar |
| `index.css` | All styling |

---

## 🎓 Learning Resources

- **Express.js:** https://expressjs.com
- **React:** https://react.dev
- **Firebase:** https://firebase.google.com/docs
- **Twilio:** https://www.twilio.com/docs/sms
- **Vite:** https://vitejs.dev

---

## ✨ Next Steps

1. ✅ Get system running (you are here!)
2. 📊 Add real Firebase/Twilio credentials
3. 🚀 Deploy to Vercel + Render (see DEPLOYMENT.md)
4. 🔐 Add authentication & security
5. 💰 Add payment integration
6. 📱 Add mobile app

---

**Enjoy! The system is production-ready and can be extended with additional features.** 🎉
