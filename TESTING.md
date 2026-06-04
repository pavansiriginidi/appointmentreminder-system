# 🧪 Testing Guide

Complete testing guide for the Appointment Reminder System.

## 📋 Test Categories

1. **Unit Tests** - Individual functions
2. **Integration Tests** - API endpoints
3. **UI Tests** - Frontend components
4. **End-to-End Tests** - Full workflows
5. **Performance Tests** - Speed and load

---

## 🚀 Setup for Testing

```bash
# Backend
cd server
npm install
npm run dev
# Runs on http://localhost:5000

# Frontend
cd client
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## ✅ Backend API Tests

### 1. Health Check

**Test:** Server is running

```bash
curl http://localhost:5000/health
```

**Expected:** `200 OK` with success message

### 2. Create Valid Appointment

**Test:** Valid appointment creation

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-25T15:00:00Z"
  }'
```

**Expected:** `201 Created` with appointment data

**Check:**
- ✅ Response has `id`
- ✅ Response has `createdAt`
- ✅ Status is "confirmed"
- ✅ `reminderSent` is `false`

### 3. Validation Tests

#### Missing Required Field

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe"
  }'
```

**Expected:** `400 Bad Request` with validation error

#### Invalid Phone Number

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "invalid",
    "appointmentTime": "2024-01-25T15:00:00Z"
  }'
```

**Expected:** `400 Bad Request` - "Invalid phone number format"

#### Past Appointment Time

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+1234567890",
    "appointmentTime": "2020-01-01T15:00:00Z"
  }'
```

**Expected:** `400 Bad Request` - "Appointment time must be in the future"

#### Name Too Short

```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "J",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-25T15:00:00Z"
  }'
```

**Expected:** `400 Bad Request` - "Name must be at least 2 characters"

### 4. Get All Appointments

```bash
curl http://localhost:5000/api/appointments
```

**Expected:** `200 OK` with array of appointments

### 5. Get Specific Appointment

```bash
# Replace {id} with actual appointment ID
curl http://localhost:5000/api/appointments/{id}
```

**Expected:** `200 OK` with single appointment or `404 Not Found`

### 6. Update Appointment

```bash
curl -X PUT http://localhost:5000/api/appointments/{id} \
  -H "Content-Type: application/json" \
  -d '{
    "notes": "Updated notes"
  }'
```

**Expected:** `200 OK` with updated appointment

### 7. Delete Appointment

```bash
curl -X DELETE http://localhost:5000/api/appointments/{id}
```

**Expected:** `200 OK` with success message

### 8. Search Appointments

```bash
curl "http://localhost:5000/api/appointments/search?query=John"
```

**Expected:** `200 OK` with matching appointments

### 9. Get Upcoming Appointments

```bash
curl http://localhost:5000/api/appointments/upcoming/today
```

**Expected:** `200 OK` with appointments in next 24 hours

---

## 🎨 Frontend UI Tests

### 1. Appointment Form Validation

| Scenario | Expected |
|----------|----------|
| Submit empty form | See error messages |
| Enter short name | See "Name must be at least 2 characters" |
| Enter invalid phone | See "Invalid phone number format" |
| Select past date | See "Appointment time must be in the future" |
| Fill valid form | See success message |

**Test Steps:**
1. Go to http://localhost:5173
2. Try each scenario above
3. Verify error or success message appears

### 2. Form Submission

**Test:**
1. Fill form with valid data
2. Click "Book Appointment"
3. Wait for response

**Expected:**
- ✅ Success message appears
- ✅ Form resets
- ✅ Message disappears after 5 seconds

### 3. Dashboard Display

**Test:**
1. Go to Dashboard tab
2. See all appointments listed

**Expected:**
- ✅ Table shows appointments
- ✅ Shows name, phone, time, status
- ✅ Shows "Confirmed" badge
- ✅ Shows reminder status

### 4. Search Functionality

**Test:**
1. Go to Dashboard
2. Type name in search box
3. See filtered results

**Expected:**
- ✅ Results filter as you type
- ✅ Empty search shows all
- ✅ Searches by name and phone

### 5. Sort Functionality

**Test:**
1. Go to Dashboard
2. Click column header to sort

**Expected:**
- ✅ Data sorted by that column
- ✅ Click again to reverse order
- ✅ Arrow indicator shows direction

### 6. Delete Functionality

**Test:**
1. Go to Dashboard
2. Click delete button on appointment
3. Confirm deletion

**Expected:**
- ✅ Confirmation dialog appears
- ✅ Appointment removed after confirmation
- ✅ Appointment list updates

### 7. Refresh Button

**Test:**
1. Go to Dashboard
2. Click refresh button
3. Wait for data to reload

**Expected:**
- ✅ Data reloads
- ✅ Latest appointments shown
- ✅ No errors in console

### 8. Responsive Design

**Test on different screen sizes:**
- Desktop (1920px)
- Tablet (768px)
- Mobile (375px)

**Expected:**
- ✅ Layout adapts
- ✅ Text readable
- ✅ Buttons clickable
- ✅ No horizontal scroll

---

## 🔄 End-to-End Workflows

### Workflow 1: Complete Booking Journey

```
1. User visits http://localhost:5173
2. Fills appointment form with valid data
3. Clicks "Book Appointment"
4. Sees success message
5. Goes to Dashboard
6. Sees appointment in list
7. Appointment status shows "Confirmed"
```

**Check Points:**
- ✅ Form validates input
- ✅ Appointment saves to database
- ✅ Confirmation message sent
- ✅ Dashboard shows updated list
- ✅ Search finds the appointment

### Workflow 2: Appointment Reminder

```
1. Create appointment for 1 hour from now
2. Wait (or manually trigger reminder check)
3. Check backend logs
4. See reminder message sent
5. Dashboard shows reminderSent: true
```

**Check Points:**
- ✅ Cron job runs every minute
- ✅ Reminder sent at right time
- ✅ Reminder flag updated
- ✅ No duplicate reminders

### Workflow 3: Cancel Appointment

```
1. Go to Dashboard
2. Find appointment to cancel
3. Click delete button
4. Confirm deletion
5. Appointment removed from list
```

**Check Points:**
- ✅ Cancellation message sent
- ✅ Appointment deleted from database
- ✅ List updates immediately
- ✅ Can't find deleted appointment

### Workflow 4: Search and Filter

```
1. Create multiple appointments
2. Go to Dashboard
3. Search by name → See filtered results
4. Search by phone → See filtered results
5. Clear search → See all appointments
```

**Check Points:**
- ✅ Search works for name
- ✅ Search works for phone
- ✅ Search is case-insensitive
- ✅ Partial matches work

---

## 📊 Data Testing

### Valid Phone Numbers

Test these should be accepted:
- ✅ `+1234567890` (USA)
- ✅ `+447911123456` (UK)
- ✅ `+33123456789` (France)
- ✅ `+971501234567` (UAE)

### Invalid Phone Numbers

Test these should be rejected:
- ❌ `1234567890` (missing +)
- ❌ `+1 (234) 567-8900` (spaces/brackets)
- ❌ `+abc` (letters)
- ❌ `+1` (too short)

### Valid Appointment Times

Test these should be accepted:
- ✅ Tomorrow at 3 PM
- ✅ Next week
- ✅ Next month
- ✅ Future ISO8601 date

### Invalid Appointment Times

Test these should be rejected:
- ❌ Yesterday
- ❌ Today (past times only)
- ❌ Now (current time)
- ❌ Invalid format

---

## 🔌 Integration with External Services

### Firebase Testing

```bash
# Check connection
cd server
node -e "import('./config/firebase.js').then(() => console.log('✓ Firebase connected'))"

# Create test document
# Use Firebase Console to verify
```

### Twilio Testing (if configured)

```bash
# Test SMS (if credentials available)
# 1. Create appointment
# 2. Check Twilio console logs
# 3. Verify SMS sent to phone
```

### Without External Services

```bash
# 1. Run without Firebase credentials
   # Expected: Firestore connection error, but can still test locally

# 2. Run without Twilio credentials
   # Expected: SMS messages logged to console instead of sent
```

---

## 📈 Performance Testing

### Load Testing

Test with multiple simultaneous appointments:

```bash
# Create 100 appointments
for i in {1..100}; do
  curl -X POST http://localhost:5000/api/appointments \
    -H "Content-Type: application/json" \
    -d "{
      \"name\": \"User $i\",
      \"phone\": \"+1234567890\",
      \"appointmentTime\": \"2024-01-25T$(printf '%02d' $((i % 24))):00:00Z\"
    }"
done

# Check response times
# Dashboard should still load quickly
```

### Response Time Checks

| Endpoint | Expected Time |
|----------|----------------|
| `GET /api/appointments` | < 200ms |
| `POST /api/appointments` | < 500ms |
| `DELETE /api/appointments/:id` | < 300ms |

---

## 🐛 Error Handling Testing

### Test Error Scenarios

| Scenario | Expected Behavior |
|----------|-------------------|
| Server offline | See connection error |
| Invalid API URL | 404 Not Found |
| Bad JSON | 400 Bad Request |
| Duplicate phone | Still accepted (no uniqueness) |
| Very long name | Rejected (>100 chars) |
| Special characters | Accepted in name |

---

## 🔐 Security Testing

### CORS Testing

```bash
# Should work (same origin)
curl http://localhost:5173

# Should be blocked (different origin)
curl http://different-domain:3000
```

### SQL Injection Test (Not applicable - NoSQL)

Firebase Firestore is NoSQL, so traditional SQL injection doesn't apply.

### XSS Testing

Try entering:
```
<script>alert('XSS')</script>
```

**Expected:** Rendered as text, not executed

### Input Sanitization

Test special characters are handled safely:
- `'; DROP TABLE --`
- `<iframe>`
- `" onload="`
- `../../../etc/passwd`

---

## ✨ Browser Compatibility

Test on:
- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge

**Check:**
- ✅ Form works
- ✅ Styling renders correctly
- ✅ No console errors

---

## 📝 Test Checklist

### Before Deployment

- [ ] All API endpoints tested
- [ ] Form validation working
- [ ] Dashboard displays correctly
- [ ] Search functionality works
- [ ] Delete functionality works
- [ ] Refresh button works
- [ ] Mobile responsive
- [ ] No console errors
- [ ] No security vulnerabilities
- [ ] Performance acceptable

### After Deployment

- [ ] Frontend loads from Vercel
- [ ] Backend running on Render
- [ ] API endpoints accessible
- [ ] Can create appointments
- [ ] Can view appointments
- [ ] Firebase storage working
- [ ] Twilio messages sending (if configured)
- [ ] Reminders executing

---

## 🎯 Automated Testing (Future)

Consider adding:
- Jest for unit tests
- Vitest for React component testing
- Cypress for E2E testing
- Playwright for browser testing

---

**Questions?** Check console logs, browser DevTools, and backend logs for debugging information.
