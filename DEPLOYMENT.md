# 🚀 Deployment Guide

Complete step-by-step guide to deploy the Appointment Reminder System to production.

## 📋 Prerequisites

- GitHub account and repository
- Render account (free tier available)
- Firebase account
- Twilio account

## 🚀 Automated CD with GitHub Actions

A production-ready deployment workflow is available in `.github/workflows/deploy.yml`.

This workflow performs the following steps on `push` to `main` or via manual dispatch:

- installs server and client dependencies
- runs backend tests
- runs frontend unit tests
- runs frontend browser e2e tests
- builds the frontend app
- deploys the frontend to GitHub Pages
- optionally triggers a backend deployment on Render

### Required GitHub Secrets

- `RENDER_API_KEY` — Render API key for backend deploy
- `RENDER_SERVICE_ID` — Render service ID for the backend web service

If `RENDER_API_KEY` and `RENDER_SERVICE_ID` are not set, the workflow will still build and deploy the frontend.

## 🌐 Frontend Deployment (Vercel)

### Step 1: Prepare Frontend Code

```bash
cd client
npm run build
# Verify build output in client/dist/
```

### Step 2: Push to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### Step 3: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Select the project
5. Configure build settings:
   - **Framework Preset:** Vite
   - **Build Command:** `cd client && npm run build`
   - **Output Directory:** `client/dist`
   - **Install Command:** `npm install`

### Step 4: Environment Variables

In Vercel dashboard, set these variables:

```
VITE_API_URL=https://your-render-backend.onrender.com/api
```

### Step 5: Deploy

- Click "Deploy"
- Wait for build to complete
- Your frontend will be live at: `https://your-project.vercel.app`

### Step 6: Custom Domain (Optional)

1. Go to Project Settings → Domains
2. Add your domain
3. Update DNS records as per Vercel instructions

---

## 🔧 Backend Deployment (Render)

### Step 1: Prepare Backend Code

Ensure your `server/` folder has:
- ✅ `package.json` with all dependencies
- ✅ `.env` file (will be set in Render)
- ✅ `server.js` as entry point

### Step 2: Push to GitHub

```bash
# Same repo as frontend
git add .
git commit -m "Backend configuration"
git push origin main
```

### Step 3: Connect to Render

1. Go to [render.com](https://render.com)
2. Click "New +"
3. Select "Web Service"
4. Connect GitHub account
5. Select your repository
6. Configure service:
   - **Name:** `appointment-reminder-api`
   - **Environment:** `Node`
   - **Build Command:** `cd server && npm install`
   - **Start Command:** `cd server && npm start`
   - **Plan:** Free (or Starter for always-on)

### Step 4: Environment Variables

In Render dashboard, add these variables:

```env
PORT=5000
NODE_ENV=production

# Firebase
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-email@firebase.gserviceaccount.com

# Twilio
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Frontend URL
FRONTEND_URL=https://your-frontend.vercel.app

# Reminders
USE_WHATSAPP=false
REMINDER_CHECK_INTERVAL=60000
REMINDER_ADVANCE_TIME=3600000
```

**Important:** Multi-line values like `FIREBASE_PRIVATE_KEY` should NOT include quotes in Render.

### Step 5: Deploy

- Click "Create Web Service"
- Wait for build and deployment
- Your backend will be live at: `https://your-project.onrender.com`

### Step 6: Update Frontend

Update `VITE_API_URL` in Vercel to point to your Render backend:

```
VITE_API_URL=https://your-project.onrender.com/api
```

---

## 🔥 Firebase Setup

### Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Click "Create Project"
3. Enable Firestore when asked

### Step 2: Get Service Account Key

1. Go to Project Settings
2. Select "Service Accounts" tab
3. Click "Generate New Private Key"
4. Download JSON file

### Step 3: Extract Credentials

From the downloaded JSON file, get:

```json
{
  "project_id": "FIREBASE_PROJECT_ID",
  "private_key": "FIREBASE_PRIVATE_KEY",
  "client_email": "FIREBASE_CLIENT_EMAIL"
}
```

### Step 4: Add to Environment

Set these in Render dashboard (copy exact values from JSON):

```
FIREBASE_PROJECT_ID=<project_id>
FIREBASE_PRIVATE_KEY=<private_key>  # Don't add quotes
FIREBASE_CLIENT_EMAIL=<client_email>
```

### Step 5: Configure Firestore Security Rules

1. Go to Firestore → Rules
2. Replace with:

```firestore
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /appointments/{appointment=**} {
      allow read, write: if request.auth == null;
    }
  }
}
```

**Note:** For production, add proper authentication.

---

## 📱 Twilio Setup

### Step 1: Get Credentials

1. Go to [Twilio Console](https://www.twilio.com/console)
2. Copy Account SID and Auth Token
3. Get your Twilio phone number (or set up WhatsApp sandbox)

### Step 2: Enable WhatsApp (Optional)

For WhatsApp instead of SMS:

1. Go to Programmable Messaging → WhatsApp
2. Set up WhatsApp Business Account
3. Get WhatsApp phone number ID
4. Set `USE_WHATSAPP=true` in environment

### Step 3: Add to Environment

```
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
USE_WHATSAPP=false  # or true for WhatsApp
```

---

## ✅ Deployment Checklist

### Before Deploying

- [ ] All files committed to GitHub
- [ ] Environment variables set in all services
- [ ] Firebase Firestore created
- [ ] Twilio account active (or simulated messaging OK)
- [ ] Database schema understood

### After Deploying

- [ ] Frontend loads without errors
- [ ] Backend health check: `GET /health`
- [ ] Create test appointment from dashboard
- [ ] Check Render logs for reminder job starting
- [ ] Verify message sending (check Twilio logs)
- [ ] Test dashboard search and filters
- [ ] Delete and create test appointments

---

## 🔄 Continuous Deployment

### Automatic Updates

Once set up, any push to main branch will:

1. Trigger Vercel build (frontend)
2. Trigger Render build (backend)
3. Automatically deploy if successful

### Rollback

If something breaks:

1. **Vercel:** Go to Deployments → select previous version
2. **Render:** Go to Build History → select previous version

---

## 📊 Monitoring & Logs

### Vercel Logs

1. Go to Project Settings → Logs
2. View real-time logs
3. Search for errors

### Render Logs

1. Go to Web Service → Logs
2. View real-time logs
3. Check for reminder job execution

### Firebase Logs

1. Go to Firebase Console → Firestore
2. View database activity
3. Check security rule violations

### Twilio Logs

1. Go to Twilio Console → Message Logs
2. Verify messages sent/failed

---

## 🆘 Troubleshooting Deployment

### Frontend Build Fails

**Check:**
- Node version: `node --version` (should be 16+)
- Dependencies: `npm install` errors
- Build config in vite.config.js

**Fix:**
```bash
npm ci  # Clean install
npm run build  # Test locally
```

### Backend Won't Start

**Check:**
- `npm start` works locally
- All environment variables are set
- Node version compatible

**Fix in Render:**
- Check build logs
- Verify start command is: `cd server && npm start`
- Ensure `server.js` exists

### Appointments Not Saving

**Check:**
- Firebase credentials correct
- Firestore database exists
- No security rule errors in Firebase logs

**Test:**
```bash
curl http://localhost:5000/health
```

### Messages Not Sending

**Check:**
- Twilio credentials are valid
- Account has balance
- Phone numbers in correct format

**Debug:**
- Check Render logs for message logs
- Enable verbose logging in smsService.js

### CORS Errors

**Check:**
- `FRONTEND_URL` matches actual frontend URL in backend
- Backend `FRONTEND_URL` env variable is set

**Fix:**
```env
FRONTEND_URL=https://your-frontend.vercel.app
```

---

## 💰 Cost Estimate (Monthly)

| Service | Free Tier | Pro Tier |
|---------|-----------|----------|
| **Vercel** | ✅ (up to 100GB) | $20+ |
| **Render** | ✅ (limited, sleeps) | $7+ |
| **Firebase** | ✅ (limited) | Pay-as-you-go |
| **Twilio** | $0.0075 per SMS | Same |
| **Total** | ~$0 (with free tiers) | $30-50+ |

---

## 📈 Performance Tips

### Frontend
- Use Vercel Analytics
- Monitor Core Web Vitals
- Enable caching for static assets

### Backend
- Use Render Web Service
- Monitor response times
- Optimize Firestore queries

### Database
- Create indexes on frequently queried fields
- Set up auto-delete for old data
- Monitor collection sizes

### Messages
- Batch message sending if possible
- Implement retry logic
- Monitor Twilio costs

---

## 🔐 Security Checklist

- [ ] No API keys in version control
- [ ] Environment variables all set
- [ ] Firestore security rules configured
- [ ] HTTPS enabled on all services
- [ ] CORS configured for frontend only
- [ ] Rate limiting implemented
- [ ] Input validation on backend
- [ ] Error messages don't leak sensitive data

---

## 🎓 Next Steps

1. **Add Authentication** - Firebase Auth or JWT
2. **Add Admin Panel** - Manage appointments, view statistics
3. **Add Email Notifications** - SendGrid integration
4. **Add Payment** - Stripe for paid bookings
5. **Add Notifications** - Push notifications
6. **Add Calendar Integration** - Google Calendar sync
7. **Add Analytics** - Track appointments, no-shows
8. **Add Mobile App** - React Native version

---

**Questions?** Check logs, verify environment variables, and test locally first.
