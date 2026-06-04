# Environment Setup

This file lists the required environment variables and quick setup steps to run the Appointment Reminder System locally and in CI.

## Required environment variables (server)

- `PORT` (optional) — default `5001` for backend.
- `NODE_ENV` — `development` or `production`.
- `FRONTEND_URL` — comma-separated allowed frontend origins (e.g. `http://localhost:5173`).

### Firebase Admin
- `FIREBASE_PROJECT_ID` — GCP project id.
- `FIREBASE_PRIVATE_KEY` — service account private key. Replace newlines with `\n` when storing in `.env`.
- `FIREBASE_CLIENT_EMAIL` — service account client email.

### Twilio (optional, for real sending)
- `TWILIO_ACCOUNT_SID`
- `TWILIO_AUTH_TOKEN`
- `TWILIO_PHONE_NUMBER` — for SMS sending (E.164 format, e.g. `+12025550123`).
- `TWILIO_WHATSAPP_NUMBER` — WhatsApp-enabled Twilio sender (e.g. `whatsapp:+14155238886`).
- `TWILIO_CONTENT_SID` — (optional) Twilio Content SID for WhatsApp templates.

If Twilio credentials are not set the app will simulate sends and log them.

## Local dev quick start

1. Copy example `.env.example` to `.env` and populate required values.
2. Start backend:

```powershell
cd server
npm install
npm run dev
```

3. Start frontend:

```powershell
cd client
npm install
npm run dev
```

4. The frontend runs on `http://localhost:5173` and backend on `http://localhost:5001` by default.

## Notes
- When storing `FIREBASE_PRIVATE_KEY` in environment files, replace actual newlines with `\n`. The Firebase initializer in `server/config/firebase.js` will convert them back.
- For Twilio WhatsApp templates, create and approve templates in the Twilio Console and set `TWILIO_CONTENT_SID` accordingly.
# 📋 Environment Variables Setup Guide

Complete guide for configuring environment variables for development and production.

## 🔐 Server Environment (.env)

Location: `server/.env`

### Required Variables

```env
###############################################
# Server Configuration
###############################################
PORT=5000
NODE_ENV=development

###############################################
# Firebase Configuration
# Get these from Firebase Console > Settings > Service Accounts
###############################################
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvQ...\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

###############################################
# Twilio Configuration (SMS/WhatsApp)
# Get these from Twilio Console
###############################################
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your-auth-token-here
TWILIO_PHONE_NUMBER=+1234567890

###############################################
# Frontend Configuration (CORS)
###############################################
FRONTEND_URL=http://localhost:5173

###############################################
# Messaging Options
###############################################
USE_WHATSAPP=false

###############################################
# Reminder Settings (in milliseconds)
###############################################
REMINDER_CHECK_INTERVAL=60000
REMINDER_ADVANCE_TIME=3600000
```

---

## 🔐 Client Environment (.env)

Location: `client/.env`

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📝 Step-by-Step Setup

### Step 1: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create Project" (or use existing)
3. Enable Firestore Database
4. Go to Project Settings:
   - Click "Settings" ⚙️
   - Select "Service Accounts" tab
   - Click "Generate New Private Key"
5. Download JSON file
6. Open downloaded JSON and copy:

```json
{
  "type": "service_account",
  "project_id": "COPY_THIS",
  "private_key_id": "...",
  "private_key": "COPY_THIS",
  "client_email": "COPY_THIS",
  ...
}
```

7. Add to `server/.env`:

```env
FIREBASE_PROJECT_ID=firebase-project-id
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvAIBA...\n-----END PRIVATE KEY-----\n
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@project-id.iam.gserviceaccount.com
```

**⚠️ IMPORTANT:**
- Keep `\n` in private key (it represents line breaks)
- Don't add extra quotes
- Private key must start with `-----BEGIN` and end with `-----END`

### Step 2: Twilio Setup (Optional)

1. Go to [Twilio Console](https://www.twilio.com/console)
2. Log in
3. Copy from Dashboard:
   - **Account SID**
   - **Auth Token** (click to show)
4. Get a phone number:
   - Phone Numbers → Active Numbers (or Buy a Number)
   - Copy your phone number in E.164 format: `+1234567890`
5. Add to `server/.env`:

```env
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=auth-token-from-console
TWILIO_PHONE_NUMBER=+1234567890
USE_WHATSAPP=false
```

**Optional: WhatsApp Instead of SMS**

```env
USE_WHATSAPP=true
```

For WhatsApp setup, see Twilio docs.

### Step 3: Frontend Setup

1. Copy `client/.env.example` to `client/.env`:

```bash
cp client/.env.example client/.env
```

2. Update API URL:

```env
VITE_API_URL=http://localhost:5000/api
```

For production:

```env
VITE_API_URL=https://your-backend.onrender.com/api
```

---

## 🔄 Development vs Production

### Development (`NODE_ENV=development`)

```env
# Use local URLs
FRONTEND_URL=http://localhost:5173
VITE_API_URL=http://localhost:5000/api

# More detailed errors
NODE_ENV=development

# Can skip Twilio (messages simulated)
TWILIO_ACCOUNT_SID=(optional)
```

### Production (`NODE_ENV=production`)

```env
# Use live URLs
FRONTEND_URL=https://your-app.vercel.app
VITE_API_URL=https://your-api.onrender.com/api

# Less logging
NODE_ENV=production

# Twilio required for real messages
TWILIO_ACCOUNT_SID=required
TWILIO_AUTH_TOKEN=required
TWILIO_PHONE_NUMBER=required
```

---

## 🔑 Getting Credentials

### Firebase Private Key Format

Raw from JSON:
```
-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC2K3
...many lines...
1k2d+3X4Y5Z6a7B8c9D0E1F2G3H4I5J6K7L8M9N0O1P2Q3R4S5T6
-----END PRIVATE KEY-----
```

For `.env` file (replace actual newlines with `\n`):
```env
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG...\n1k2d+3X4Y5Z6a7B8c9D0...\n-----END PRIVATE KEY-----\n
```

**Tools to help:**
- Use VS Code to replace actual newlines with `\n`
- Use online JSON formatter to verify format

### Twilio Account SID Format

Example: `AC[32-character-alphanumeric-string]`

Starts with `AC` followed by 32 characters.

### Twilio Auth Token Format

Example: `8a1234567890abcdef1234567890abcd`

32 character alphanumeric string.

### Phone Number Format

Must be E.164 format:
- ✅ `+1234567890`
- ✅ `+441234567890`
- ❌ `(123) 456-7890`
- ❌ `123-456-7890`

---

## ✅ Verification Checklist

After setting up `.env` files:

### Backend
```bash
# Test Firebase connection
node -e "import('./server/config/firebase.js').then(() => console.log('✓ Firebase OK'))"

# Test Twilio connection (if configured)
curl -u "$TWILIO_ACCOUNT_SID:$TWILIO_AUTH_TOKEN" \
  "https://api.twilio.com/2010-04-01/Accounts/$TWILIO_ACCOUNT_SID.json"
```

### Frontend
```bash
# Verify API URL is correct
grep VITE_API_URL client/.env
```

### Full System
```bash
# Start both servers
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev

# Terminal 3
curl http://localhost:5000/health
# Should output: {"success":true,"message":"Server is running"...}
```

---

## 🚨 Common Mistakes

### Mistake 1: Extra Quotes

❌ Wrong:
```env
FIREBASE_PROJECT_ID="your-project-id"
```

✅ Correct:
```env
FIREBASE_PROJECT_ID=your-project-id
```

### Mistake 2: Real Newlines in Private Key

❌ Wrong:
```env
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG...
-----END PRIVATE KEY-----
```

✅ Correct:
```env
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG...\n-----END PRIVATE KEY-----\n
```

### Mistake 3: Forgotten \n at End

❌ Wrong:
```env
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG...\n-----END PRIVATE KEY-----
```

✅ Correct:
```env
FIREBASE_PRIVATE_KEY=-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG...\n-----END PRIVATE KEY-----\n
```

### Mistake 4: Wrong Phone Format

❌ Wrong:
```env
TWILIO_PHONE_NUMBER=(123) 456-7890
TWILIO_PHONE_NUMBER=123-456-7890
TWILIO_PHONE_NUMBER=1234567890
```

✅ Correct:
```env
TWILIO_PHONE_NUMBER=+1234567890
```

### Mistake 5: Frontend API URL Mismatch

After deployment, if messages don't send:
- Check `VITE_API_URL` in Vercel matches your Render backend URL
- Check `FRONTEND_URL` in Render matches your Vercel frontend URL

---

## 🔄 Updating Variables

### During Development

1. Edit `.env` file
2. Restart the server (`npm run dev`)
3. Changes take effect immediately

### In Production (Vercel/Render)

1. **Vercel:**
   - Go to Project Settings
   - Environment Variables
   - Update value
   - Redeploy

2. **Render:**
   - Go to Web Service Settings
   - Environment Variables
   - Update value
   - Redeployment automatic

---

## 🔐 Security Tips

1. **Never commit `.env` files** - Already in `.gitignore`
2. **Use long, random secrets** - Especially for tokens
3. **Rotate tokens regularly** - In production
4. **Use different credentials** - For dev and prod
5. **Limit IAM permissions** - In Firebase
6. **Monitor API usage** - Check Twilio/Firebase logs
7. **Don't share credentials** - Via email or chat
8. **Use secret manager** - In production

---

## 📚 References

- [Firebase Service Account](https://firebase.google.com/docs/admin/setup)
- [Twilio Phone Numbers](https://www.twilio.com/docs/phone-numbers)
- [Twilio SMS](https://www.twilio.com/docs/sms)
- [Twilio WhatsApp](https://www.twilio.com/docs/whatsapp)
- [dotenv Documentation](https://github.com/motdotla/dotenv)

---

**Need help?** Check console logs for error messages that indicate which variable is misconfigured.
