# 📅 WhatsApp Appointment Reminder System

A production-ready full-stack web application for managing appointments with automated WhatsApp/SMS reminders using Twilio integration.

## ✨ Features

- 📝 **Appointment Booking Form** - Customer-friendly interface to schedule appointments
- 💾 **Firestore Database** - Secure storage of appointment data with real-time synchronization
- 📱 **WhatsApp/SMS Integration** - Automated confirmation and reminder messages via Twilio
- 📊 **Appointment Dashboard** - View, search, and manage all appointments
- ⏰ **Automated Reminders** - Cron-based reminder system sends notifications 1 hour before appointments
- 📱 **Responsive Design** - Mobile-first design works on all devices
- ✅ **Form Validation** - Client and server-side validation
- 🔒 **Error Handling** - Comprehensive error handling and logging

## 🛠 Tech Stack

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **CSS3** - Responsive styling (no external CSS framework, custom design)

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Firebase Admin SDK** - Database and authentication
- **Twilio** - SMS/WhatsApp messaging
- **node-cron** - Task scheduling
- **express-validator** - Request validation

### Database
- **Firebase Firestore** - NoSQL database

### Messaging
- **Twilio** - SMS and WhatsApp messaging service

## 📋 Project Structure

```
appointment-reminder-system/
├── client/                          # React frontend
│   ├── public/
│   │   └── index.html              # HTML entry point
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx          # Navigation bar
│   │   │   ├── Navbar.css
│   │   │   ├── AppointmentForm.jsx # Booking form
│   │   │   ├── AppointmentForm.css
│   │   │   ├── Dashboard.jsx       # Appointments dashboard
│   │   │   └── Dashboard.css
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Home page
│   │   │   └── DashboardPage.jsx   # Dashboard page
│   │   ├── App.jsx                 # Main app component
│   │   ├── main.jsx                # React entry point
│   │   └── index.css               # Global styles
│   ├── .env.example                # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   └── vite.config.js              # Vite configuration
│
├── server/                          # Express backend
│   ├── config/
│   │   └── firebase.js             # Firebase initialization
│   ├── controllers/
│   │   └── appointmentController.js # Business logic
│   ├── middleware/
│   │   └── errorHandler.js         # Error handling
│   ├── routes/
│   │   └── appointments.js         # API routes
│   ├── services/
│   │   ├── smsService.js           # Twilio integration
│   │   └── reminderService.js      # Cron job scheduler
│   ├── .env.example                # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   └── server.js                   # Express server entry point
│
└── README.md                        # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- Firebase Firestore account
- Twilio account (for SMS/WhatsApp)

### 1. Setup Backend

```bash
cd server

# Copy environment template and fill in your credentials
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev
```

**Backend runs on:** `http://localhost:5000`

### 2. Setup Frontend

```bash
cd ../client

# Copy environment template
cp .env.example .env

# Install dependencies
npm install

# Start development server
npm run dev
```

**Frontend runs on:** `http://localhost:5173`

## ⚙️ Environment Configuration

### Backend (.env)

```env
# Server
PORT=5000
NODE_ENV=development

# Firebase (Create service account key from Firebase Console)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY=your-firebase-private-key
FIREBASE_CLIENT_EMAIL=your-firebase-client-email

# Twilio (Get from Twilio Console)
TWILIO_ACCOUNT_SID=your-account-sid
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# Frontend CORS
FRONTEND_URL=http://localhost:5173

# Messaging Options
USE_WHATSAPP=false  # Set to true to use WhatsApp instead of SMS

# Reminder Settings
REMINDER_CHECK_INTERVAL=60000          # Check every 1 minute
REMINDER_ADVANCE_TIME=3600000          # Send reminder 1 hour before
```

### Frontend (.env)

```env
VITE_API_URL=http://localhost:5000/api
```

## 📚 API Endpoints

### Appointments

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/appointments` | Create new appointment |
| GET | `/api/appointments` | Get all appointments |
| GET | `/api/appointments/:id` | Get appointment by ID |
| PUT | `/api/appointments/:id` | Update appointment |
| DELETE | `/api/appointments/:id` | Cancel appointment |
| GET | `/api/appointments/search?query=` | Search appointments |
| GET | `/api/appointments/upcoming/today` | Get appointments for next 24h |

### Request Body Example (POST /api/appointments)

```json
{
  "name": "John Doe",
  "phone": "+1234567890",
  "appointmentTime": "2024-01-15T14:30:00Z",
  "notes": "Please bring ID"
}
```

### Response Example

```json
{
  "success": true,
  "message": "Appointment created successfully",
  "data": {
    "id": "uuid-string",
    "name": "John Doe",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-15T14:30:00Z",
    "createdAt": "2024-01-15T10:00:00Z",
    "status": "confirmed",
    "reminderSent": false,
    "notes": "Please bring ID"
  }
}
```

## 🔧 Setup Instructions

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create a new project
3. Enable Firestore Database
4. Create a service account key:
   - Settings → Service Accounts → Generate New Private Key
   - Download JSON file and copy credentials to `.env`

### 2. Twilio Setup

1. Go to [Twilio Console](https://www.twilio.com/console)
2. Get your Account SID and Auth Token
3. Set up a Twilio phone number or WhatsApp sandbox
4. Add credentials to `.env`

**Without Twilio credentials:** The system will simulate message sending and log to console.

### 3. Database Schema

Firestore automatically creates the collection. Document structure:

```javascript
{
  id: "string",              // UUID
  name: "string",            // Customer name
  phone: "string",           // E.164 format (+1234567890)
  appointmentTime: Date,     // Appointment date/time
  createdAt: Date,           // Creation timestamp
  status: "confirmed",       // Status
  reminderSent: boolean,     // Reminder sent flag
  reminderSentAt: Date,      // When reminder was sent
  notes: "string"            // Optional notes
}
```

## 🎯 Features in Detail

### Appointment Booking

- Form validation (client & server)
- Phone number format validation (E.164)
- Future date/time only
- Confirmation message sent automatically

### Dashboard

- View all appointments
- Search by name or phone
- Sort by different columns
- Real-time status tracking
- One-click appointment cancellation
- Auto-refresh every 30 seconds

### Automated Reminders

- Checks every minute for upcoming appointments
- Sends reminder 1 hour before appointment time
- Marks reminder as sent to avoid duplicates
- Graceful error handling

### Message Sending

**When Twilio configured:**
- Actual SMS/WhatsApp messages sent
- Message SID tracked
- Sent timestamp recorded

**When Twilio not configured:**
- Messages logged to console
- Returns success response
- System ready for real integration

## 🧪 Testing

### Manual Testing

1. **Create Appointment:**
   - Go to `http://localhost:5173`
   - Fill in form with valid data
   - Should see success message

2. **View Dashboard:**
   - Go to `http://localhost:5173/dashboard`
   - All appointments should be listed

3. **Search:**
   - Use search box to filter appointments

4. **Delete:**
   - Click delete button to cancel appointment

### API Testing (cURL)

```bash
# Create appointment
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-20T15:00:00Z"
  }'

# Get all appointments
curl http://localhost:5000/api/appointments

# Get single appointment
curl http://localhost:5000/api/appointments/{id}

# Delete appointment
curl -X DELETE http://localhost:5000/api/appointments/{id}
```

## 📦 Building for Production

### Frontend Build

```bash
cd client
npm run build
# Output in: client/dist/
```

### Backend Build

No build step needed. Deploy `server/` directory as-is.

## 🚢 Deployment

### Frontend Deployment (Vercel)

1. Push code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Import project from GitHub
4. Set environment variables in Vercel dashboard
5. Deploy

### Backend Deployment (Render)

1. Push code to GitHub
2. Go to [Render](https://render.com)
3. Create new Web Service
4. Connect GitHub repository
5. Set environment variables
6. Deploy

### Firebase

- Already set up in cloud
- No additional deployment needed
- Ensure Firestore rules allow your domain

## 🔐 Security Considerations

- ✅ Input validation on all fields
- ✅ CORS configured
- ✅ Environment variables for sensitive data
- ✅ Error messages don't leak sensitive info
- ⚠️ Add authentication/authorization in production
- ⚠️ Enable Firestore security rules
- ⚠️ Use HTTPS in production
- ⚠️ Add rate limiting
- ⚠️ Implement user roles

## 📝 Code Quality

- **Clean Architecture** - Separation of concerns
- **Reusable Components** - React components
- **Error Handling** - Try-catch blocks everywhere
- **Logging** - Console logs for debugging
- **Comments** - JSDoc and inline comments
- **Async/Await** - Modern async syntax
- **Validation** - Client & server validation

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or use different port
PORT=5001 npm run dev
```

### Firebase Connection Error
- Check credentials in `.env`
- Verify Firebase project is active
- Ensure Firestore database is created

### Twilio Not Sending Messages
- Check account SID and auth token
- Verify Twilio phone number is active
- Check Twilio account balance
- Without credentials, messages are simulated (check console logs)

### CORS Errors
- Ensure `FRONTEND_URL` matches actual frontend URL
- Check proxy configuration in vite.config.js

## 📖 Additional Resources

- [Express.js Documentation](https://expressjs.com)
- [React Documentation](https://react.dev)
- [Firebase Documentation](https://firebase.google.com/docs)
- [Twilio Documentation](https://www.twilio.com/docs)
- [Vite Documentation](https://vitejs.dev)

## 📄 License

MIT

## 👤 Author

Created as a production-ready appointment reminder system.

---

**Questions or Issues?** Check the troubleshooting section or review console logs for error messages.
