# 📚 API Documentation

Complete REST API reference for the Appointment Reminder System.

## 🌐 Base URL

```
http://localhost:5000/api
```

## 📊 Health Check

### GET /health

Check if server is running.

**Request:**
```bash
curl http://localhost:5000/health
```

**Response:**
```json
{
  "success": true,
  "message": "Server is running",
  "timestamp": "2024-01-15T10:00:00.000Z"
}
```

---

## 📊 Status

### GET /api/status

Get server status and reminder scheduler info.

**Request:**
```bash
curl http://localhost:5000/api/status
```

**Response:**
```json
{
  "success": true,
  "environment": "development",
  "reminderScheduler": {
    "running": true,
    "advanceTime": 3600000,
    "checkInterval": "1 minute"
  },
  "timestamp": "2024-01-15T10:00:00.000Z"
}
```

---

## 📅 Appointments

### POST /api/appointments

Create a new appointment.

**Request:**
```bash
curl -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-20T15:00:00Z",
    "notes": "Optional notes"
  }'
```

**Request Body:**
```json
{
  "name": "string (required, 2-100 chars)",
  "phone": "string (required, E.164 format)",
  "appointmentTime": "string (required, ISO8601, future date)",
  "notes": "string (optional, max 500 chars)"
}
```

**Response (201 Created):**
```json
{
  "success": true,
  "message": "Appointment created successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-20T15:00:00.000Z",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "status": "confirmed",
    "reminderSent": false,
    "notes": "Optional notes"
  }
}
```

**Error Response (400):**
```json
{
  "success": false,
  "message": "Validation error",
  "errors": [
    {
      "field": "phone",
      "message": "Invalid phone number format"
    }
  ]
}
```

**Validation Rules:**
- `name`: Required, 2-100 characters
- `phone`: Required, E.164 format (e.g., +1234567890)
- `appointmentTime`: Required, ISO8601 format, must be future date
- `notes`: Optional, max 500 characters

---

### GET /api/appointments

Get all appointments with optional filtering and sorting.

**Request:**
```bash
# Get all appointments
curl http://localhost:5000/api/appointments

# Get appointments, sorted by name ascending
curl "http://localhost:5000/api/appointments?sortBy=name&order=asc"

# Get only confirmed appointments, sorted by date descending
curl "http://localhost:5000/api/appointments?status=confirmed&sortBy=appointmentTime&order=desc"
```

**Query Parameters:**
| Parameter | Type | Default | Values |
|-----------|------|---------|--------|
| `sortBy` | string | appointmentTime | name, phone, appointmentTime, createdAt, status |
| `order` | string | asc | asc, desc |
| `status` | string | - | confirmed, pending, cancelled |

**Response (200 OK):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "phone": "+1234567890",
      "appointmentTime": "2024-01-20T15:00:00.000Z",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "status": "confirmed",
      "reminderSent": false,
      "notes": "Optional notes"
    },
    {
      "id": "660e8400-e29b-41d4-a716-446655440001",
      "name": "Jane Smith",
      "phone": "+9876543210",
      "appointmentTime": "2024-01-21T14:00:00.000Z",
      "createdAt": "2024-01-15T11:00:00.000Z",
      "status": "confirmed",
      "reminderSent": false,
      "notes": ""
    }
  ]
}
```

---

### GET /api/appointments/:id

Get a specific appointment by ID.

**Request:**
```bash
curl http://localhost:5000/api/appointments/550e8400-e29b-41d4-a716-446655440000
```

**Response (200 OK):**
```json
{
  "success": true,
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Doe",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-20T15:00:00.000Z",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "status": "confirmed",
    "reminderSent": false,
    "notes": "Optional notes"
  }
}
```

**Error Response (404):**
```json
{
  "success": false,
  "statusCode": 404,
  "message": "Appointment not found"
}
```

---

### PUT /api/appointments/:id

Update an existing appointment.

**Request:**
```bash
curl -X PUT http://localhost:5000/api/appointments/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Smith",
    "appointmentTime": "2024-01-20T16:00:00Z"
  }'
```

**Request Body (all optional):**
```json
{
  "name": "string (optional, 2-100 chars)",
  "phone": "string (optional, E.164 format)",
  "appointmentTime": "string (optional, ISO8601, future date)",
  "status": "string (optional, confirmed/pending/cancelled)",
  "notes": "string (optional, max 500 chars)"
}
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Appointment updated successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "name": "John Smith",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-20T16:00:00.000Z",
    "createdAt": "2024-01-15T10:00:00.000Z",
    "updatedAt": "2024-01-15T10:05:00.000Z",
    "status": "confirmed",
    "reminderSent": false,
    "notes": "Optional notes"
  }
}
```

---

### DELETE /api/appointments/:id

Cancel and delete an appointment. Sends cancellation message to customer.

**Request:**
```bash
curl -X DELETE http://localhost:5000/api/appointments/550e8400-e29b-41d4-a716-446655440000
```

**Response (200 OK):**
```json
{
  "success": true,
  "message": "Appointment cancelled and deleted successfully"
}
```

**Error Response (404):**
```json
{
  "success": false,
  "statusCode": 404,
  "message": "Appointment not found"
}
```

---

### GET /api/appointments/search?query=

Search appointments by name or phone.

**Request:**
```bash
# Search by name
curl "http://localhost:5000/api/appointments/search?query=John"

# Search by phone
curl "http://localhost:5000/api/appointments/search?query=1234567890"
```

**Query Parameters:**
| Parameter | Type | Required |
|-----------|------|----------|
| `query` | string | Yes |

**Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "phone": "+1234567890",
      "appointmentTime": "2024-01-20T15:00:00.000Z",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "status": "confirmed",
      "reminderSent": false,
      "notes": "Optional notes"
    }
  ]
}
```

---

### GET /api/appointments/upcoming/today

Get all confirmed appointments for the next 24 hours.

**Request:**
```bash
curl http://localhost:5000/api/appointments/upcoming/today
```

**Response (200 OK):**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "name": "John Doe",
      "phone": "+1234567890",
      "appointmentTime": "2024-01-16T15:00:00.000Z",
      "createdAt": "2024-01-15T10:00:00.000Z",
      "status": "confirmed",
      "reminderSent": false,
      "notes": "Optional notes"
    }
  ]
}
```

---

## 🔐 HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created |
| 400 | Bad Request - Validation error |
| 404 | Not Found - Resource doesn't exist |
| 500 | Internal Server Error |

---

## ⏱️ Appointment Time Format

All times must be in **ISO8601 format** (RFC3339):

```
2024-01-20T15:30:00Z
```

**Valid examples:**
- `2024-01-20T15:30:00Z` ✅ UTC
- `2024-01-20T15:30:00.000Z` ✅ UTC with milliseconds
- `2024-01-20T15:30:00+05:00` ✅ With timezone offset
- `2024-01-20T15:30:00` ✅ Local time (browser uses)

**Invalid examples:**
- `01/20/2024 3:30 PM` ❌
- `2024-01-20` ❌ No time
- `15:30:00` ❌ No date

---

## 📱 Phone Number Format

All phone numbers must be in **E.164 format**:

```
+[country code][number]
```

**Valid examples:**
- `+1234567890` ✅ USA
- `+447911123456` ✅ UK
- `+33123456789` ✅ France
- `+971501234567` ✅ UAE

**Invalid examples:**
- `1234567890` ❌ Missing +
- `+1 (234) 567-8900` ❌ Spaces and brackets
- `+1-234-567-8900` ❌ Hyphens
- `001234567890` ❌ Wrong format

---

## 🔄 Appointment Lifecycle

```
1. CREATE (POST)
   ↓ Confirmation message sent
   
2. CONFIRM (status: "confirmed")
   ↓ Scheduled for reminders
   
3. REMINDER (1 hour before)
   ↓ Reminder message sent
   
4. DELETE (optional)
   ↓ Cancellation message sent
   ↓ Removed from database
```

---

## 📊 Database Schema

### Appointments Collection

```javascript
{
  // System Fields
  id: string,                    // UUID v4
  createdAt: Date,              // ISO8601
  updatedAt: Date,              // ISO8601 (optional)
  
  // Customer Information
  name: string,                 // 2-100 chars
  phone: string,                // E.164 format
  notes: string,                // 0-500 chars
  
  // Appointment Details
  appointmentTime: Date,        // ISO8601
  status: string,               // "confirmed", "pending", "cancelled"
  
  // Reminder Tracking
  reminderSent: boolean,        // true/false
  reminderSentAt: Date          // ISO8601 (optional)
}
```

---

## 🧪 Testing Examples

### Create Full Workflow

```bash
# 1. Create appointment
APPT=$(curl -s -X POST http://localhost:5000/api/appointments \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "phone": "+1234567890",
    "appointmentTime": "2024-01-20T15:00:00Z",
    "notes": "Test appointment"
  }' | jq -r '.data.id')

# 2. Get appointment
curl http://localhost:5000/api/appointments/$APPT | jq

# 3. Update appointment
curl -X PUT http://localhost:5000/api/appointments/$APPT \
  -H "Content-Type: application/json" \
  -d '{"notes": "Updated notes"}' | jq

# 4. Delete appointment
curl -X DELETE http://localhost:5000/api/appointments/$APPT | jq
```

---

## 🛠️ Useful Tools

- **Postman:** Visual API testing
- **cURL:** Command-line testing
- **REST Client:** VS Code extension
- **Thunder Client:** VS Code extension
- **Insomnia:** Alternative to Postman

---

**For more information, see README.md or DEPLOYMENT.md**
