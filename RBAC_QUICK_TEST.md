# RBAC Testing Quick Start

## 🚀 Quick Test Guide (2 minutes)

### Step 1: Start Servers ✅
Both servers should be running:
- Backend: `http://localhost:5001`
- Frontend: `http://localhost:5175`

### Step 2: Test Admin Login
1. Open browser: `http://localhost:5175/login`
2. Enter:
   - Email: `admin@example.com`
   - Password: `admin123`
3. Click "Login"

**Expected:** Redirect to dashboard with admin features

---

### Step 3: Verify Admin Features
✅ Dashboard visible with statistics  
✅ Navbar shows "🔐 ADMIN" badge  
✅ Can view all appointments  
✅ Can cancel/reschedule appointments  

---

### Step 4: Test User Experience
1. Click logout button in navbar
2. Navigate to `/book`
3. Create a test appointment
4. Click "My Appointments"

**Expected:** See only your appointments

---

### Step 5: Verify Access Control
1. Try to access `/dashboard` without login
2. Try to access `/admin/dashboard` without login

**Expected:** Redirected to login page with "Access Denied"

---

## 🧪 API Testing (Using curl)

### Get Admin Token
```bash
curl -X POST http://localhost:5001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

**Response:** Get the `token` value

---

### Test Protected Endpoint
```bash
curl -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  http://localhost:5001/api/appointments
```

**Expected:** Returns list of all appointments

---

### Test Without Token (Should Fail)
```bash
curl http://localhost:5001/api/appointments
```

**Expected:** 401 Unauthorized error

---

## 🎯 Key Features to Test

| Feature | How to Test | Expected |
|---------|-------------|----------|
| Admin Login | Login with credentials | Redirect to dashboard |
| Role Badge | Look at navbar | Shows "🔐 ADMIN" for admin |
| Logout | Click logout button | Returns to home |
| Access Denied | Visit `/dashboard` as user | Shows access denied message |
| My Appointments | Click link in navbar (user) | Shows user's appointments |
| Admin Dashboard | Visit `/dashboard` as admin | Shows all statistics |
| Cancel Own APT | User's MyAppointments page | Can cancel own APT |
| Cancel Any APT | Admin Dashboard | Can cancel any APT |

---

## 🔍 Debugging

### Check Auth Token
Open browser DevTools → Application → localStorage  
Look for `authToken` key

### Check User Info
Open browser DevTools → Application → localStorage  
Look for `user` key, should show:
```json
{
  "id": "admin1",
  "email": "admin@example.com",
  "role": "admin"
}
```

### Check Backend Logs
Terminal with backend should show:
```
[2026-06-04T...] POST /api/auth/login    ← Login request
[2026-06-04T...] GET /api/appointments   ← Get all appointments
```

---

## ❌ Common Issues

### "Invalid email or password"
→ Check spelling of `admin@example.com` and `admin123`

### "Cannot read property 'role' of null"
→ You're not logged in, clear localStorage and login again

### "Access Denied" on dashboard
→ You're logged in as user, not admin. Logout and login with admin creds.

### CORS error on login
→ Check frontend URL in backend `.env` includes `http://localhost:5175`

### Token not persisting
→ Clear browser cache, logout, and login again

---

## ✨ Success Indicators

You'll know RBAC is working when:

1. ✅ Admin can login with correct credentials
2. ✅ Regular users see "Access Denied" on admin pages
3. ✅ Users can only see their own appointments
4. ✅ Admin can see all appointments
5. ✅ Navbar shows correct role badge (ADMIN/USER)
6. ✅ Logout button works and clears session
7. ✅ Protected API endpoints return 401 without token
8. ✅ Protected API endpoints return 403 with user token
9. ✅ Users can create appointments without login
10. ✅ Admin dashboard shows full statistics

---

## 📍 Access Map

```
Public (No Login Required)
├── /                          → Home page
├── /book                       → Booking page
├── /support                    → Support
├── /success                    → Success page
├── /login                      → Admin login
└── /api/appointments/availability → Get slots

User Only (After Login as User)
├── /my-appointments           → User's appointments
└── /api/appointments/my-appointments → User's APT API

Admin Only (After Login as Admin)
├── /dashboard                 → Admin dashboard
├── /admin/dashboard           → Admin dashboard (alt)
└── /api/appointments/*        → All admin APIs
```

---

## 🎓 What Each File Does

**AuthContext.jsx**
- Stores login/logout logic
- Manages user state globally
- Provides `useAuth()` hook

**LoginPage.jsx**
- Admin login interface
- Form validation
- Token handling

**ProtectedRoute.jsx**
- Guards routes from unauthorized access
- Shows "Access Denied" if not admin

**MyAppointmentsPage.jsx**
- Shows user's own appointments
- Allows canceling own APT

**authMiddleware.js**
- Verifies JWT tokens
- Checks admin role

**authController.js**
- Generates tokens on login
- Validates credentials

---

## 🚨 Important Security Notes

⚠️ **Before Production:**
1. Change admin password from `admin123`
2. Change `JWT_SECRET` to strong random string
3. Move credentials to database (not hardcoded)
4. Hash passwords with bcrypt
5. Use HTTPS only
6. Set secure cookie flags
7. Implement rate limiting
8. Add audit logging

---

**Last Updated:** June 4, 2026  
**Status:** Ready for Testing ✅
