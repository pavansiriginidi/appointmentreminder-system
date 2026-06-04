# Role-Based Access Control (RBAC) Implementation Guide

## Overview
The Appointment Management System now includes comprehensive Role-Based Access Control (RBAC) with admin and regular user roles.

## Features Implemented

### 1. **User Roles**
- **Admin**: Full access to dashboard, all appointments, and management features
- **User**: Can only book, view, and manage their own appointments

### 2. **Authentication System**
- JWT token-based authentication
- Secure admin login at `/login`
- Token stored in localStorage
- Session persistence across page reloads

### 3. **Admin Features**
- **Admin Dashboard** (`/dashboard`, `/admin/dashboard`): Statistics and overview
- **View All Appointments**: See all user appointments
- **Manage Appointments**: Cancel, reschedule, or delete appointments
- **Admin Badge**: Displayed in navbar

### 4. **User Features**
- **Book Appointment**: Create new appointments
- **My Appointments** (`/my-appointments`): View only their own appointments
- **Manage Own Appointments**: Cancel their own appointments
- **User Badge**: Displayed in navbar

### 5. **Protected Routes**
The following routes require admin authentication:
- `/dashboard` - Admin dashboard
- `/admin/dashboard` - Admin dashboard (alternate route)
- `/api/admin/*` - Admin API endpoints
- `/api/appointments/` (GET all) - List all appointments (admin only)
- `/api/appointments/search` - Search appointments (admin only)
- `/api/appointments/upcoming/today` - Get upcoming appointments (admin only)
- `/api/appointments/:id` (GET) - Get specific appointment (admin only)
- `/api/appointments/:id` (PUT) - Update appointment (admin only)
- `/api/appointments/:id/cancel` - Cancel appointment (admin only)
- `/api/appointments/:id` (DELETE) - Delete appointment (admin only)

### 6. **Public Routes**
- `/login` - Admin login page
- `/book` - Book appointment
- `/support` - Support page
- `/success` - Success page
- `/api/appointments` (POST) - Create appointment
- `/api/appointments/availability` - Get available slots
- `/api/auth/login` - Admin login endpoint

## Setup Instructions

### Backend Setup

1. **Install JWT Package**
```bash
cd server
npm install jsonwebtoken
```

2. **Configure Environment Variables** (if not already set)
Create a `.env` file in the server directory:
```
JWT_SECRET=your-secret-key-here
NODE_ENV=development
PORT=5001
```

### Frontend Setup

1. **Ensure API URL is Configured**
The system uses `VITE_API_URL` from `.env`:
```
VITE_API_URL=http://localhost:5001
```

If not set, it defaults to `http://localhost:5001`.

2. **Install Dependencies**
```bash
cd client
npm install
```

## Testing RBAC

### 1. Test Admin Login
1. Navigate to `http://localhost:5174/login`
2. Use demo credentials:
   - Email: `admin@example.com`
   - Password: `admin123`
3. Should redirect to `/admin/dashboard` after successful login

### 2. Test Admin Access
1. After login, you should see:
   - Dashboard with statistics
   - Admin badge in navbar (🔐 ADMIN)
   - All navigation links available

### 3. Test Regular User Access
1. From any page, click the logout button
2. Access booking page at `/book`
3. Verify you cannot access `/dashboard` (redirects with "Access Denied")
4. Verify you cannot access `/login` (redirects to dashboard if already logged in)

### 4. Test My Appointments Page
1. Logout as admin
2. Create a new appointment via `/book`
3. Navigate to `/my-appointments`
4. Should see only your appointments (for now, shows all appointments in demo)

### 5. Test API Protection
Use curl or Postman to test:

**Without token (should fail)**:
```bash
curl http://localhost:5001/api/appointments
# Returns 401 Unauthorized
```

**With valid admin token**:
```bash
curl -H "Authorization: Bearer <token>" http://localhost:5001/api/appointments
# Returns list of appointments
```

**With non-admin token (should fail)**:
```bash
# Token with role: "user"
curl -H "Authorization: Bearer <user-token>" http://localhost:5001/api/appointments
# Returns 403 Forbidden
```

## File Structure

### New Files Created
```
client/src/
├── context/
│   └── AuthContext.jsx          # Authentication context and hooks
├── pages/
│   ├── LoginPage.jsx            # Admin login page
│   └── MyAppointmentsPage.jsx   # User's appointments
├── components/
│   └── ProtectedRoute.jsx       # Route protection component
└── (Updated) components/Navbar.jsx, App.jsx

server/
├── middleware/
│   └── authMiddleware.js        # JWT verification middleware
├── controllers/
│   ├── authController.js        # Login and auth logic
│   └── (Updated) appointmentController.js
├── routes/
│   ├── auth.js                  # Authentication routes
│   └── (Updated) appointments.js
└── (Updated) server.js
```

## Admin Credentials (Demo)

**Default Admin User:**
- Email: `admin@example.com`
- Password: `admin123`

⚠️ **IMPORTANT**: In production, change these credentials and:
1. Store hashed passwords (use bcrypt)
2. Move credentials to a database
3. Implement password reset functionality
4. Use HTTPS only
5. Set strong JWT_SECRET

## API Changes

### New Endpoints

**POST /api/auth/login**
- Public endpoint for admin authentication
- Request: `{ email, password }`
- Response: `{ success, token, user }`

**GET /api/auth/verify**
- Protected endpoint to verify token validity
- Requires: Bearer token in Authorization header
- Response: `{ success, user }`

**GET /api/appointments/my-appointments**
- Protected endpoint for user's own appointments
- Requires: Bearer token
- Returns: User's appointments

### Protected Existing Endpoints
All admin endpoints now require valid JWT token with `role: "admin"`:
- `GET /api/appointments` - List all appointments
- `GET /api/appointments/search` - Search appointments
- `GET /api/appointments/upcoming/today` - Get upcoming
- `GET /api/appointments/:id` - Get specific appointment
- `PUT /api/appointments/:id` - Update appointment
- `POST /api/appointments/:id/cancel` - Cancel appointment
- `DELETE /api/appointments/:id` - Delete appointment
- `GET /api/appointments/message-history` - Get message history

## State Management

### AuthContext Provides
```javascript
{
  user: { id, email, role },    // Current user or null
  loading: boolean,              // Auth state loading
  error: string,                 // Auth error message
  login(email, password),        // Login function
  logout(),                      // Logout function
  isAdmin(),                     // Check if admin
  isLoggedIn(),                  // Check if authenticated
  getAuthToken(),                // Get JWT token
}
```

## Security Notes

1. **Token Storage**: Tokens are stored in localStorage
   - ⚠️ In production, consider using httpOnly cookies

2. **CORS**: Both localhost and configured FRONTEND_URL are allowed

3. **Middleware Chain**: 
   - Public endpoints: No middleware
   - Protected endpoints: `verifyToken` middleware
   - Admin endpoints: `verifyToken` + `requireAdmin` middleware

4. **Error Handling**:
   - 401: No token or invalid token
   - 403: Token valid but insufficient permissions

## Troubleshooting

### Issue: Login returns 401
- **Solution**: Verify credentials match ADMIN_USERS in authController.js
- **Solution**: Check JWT_SECRET is set in .env

### Issue: Admin can't access dashboard
- **Solution**: Check browser console for auth errors
- **Solution**: Verify token is stored in localStorage
- **Solution**: Try logging out and back in

### Issue: Regular user can access admin routes
- **Solution**: Ensure ProtectedRoute component is wrapping admin routes in App.jsx
- **Solution**: Check backend middleware is properly applied to admin endpoints

### Issue: CORS errors
- **Solution**: Ensure frontend URL is in allowedOrigins on backend
- **Solution**: Check FRONTEND_URL environment variable

## Future Enhancements

1. **Database User Management**: Store users and roles in database
2. **Role-Specific Dashboard**: Different dashboards for different admin roles
3. **Audit Logging**: Track who made what changes
4. **Password Reset**: Allow admins to reset password
5. **Multi-Admin**: Support multiple admin accounts
6. **Rate Limiting**: Prevent brute force attacks
7. **OAuth Integration**: Support Google/GitHub login
8. **Two-Factor Authentication**: Add 2FA for admin accounts

## Support

For issues or questions about RBAC implementation, check:
- `LOGIN_ERRORS.md` - Common login issues
- `API_DOCS.md` - API documentation
- Browser DevTools Console - Error messages
