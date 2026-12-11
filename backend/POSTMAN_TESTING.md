# Smart Service Booking — Postman API Testing Guide

Base URL (Local Development): `http://localhost:5000`

> **Before Testing:**
> 1. Start the backend server: `cd backend && npm run dev`
> 2. Ensure `Content-Type: application/json` is set in **Headers** for all `POST` / `PUT` requests.
> 3. For protected booking routes, register or log in first to copy your JWT token, then set header:
>    `Authorization: Bearer <YOUR_JWT_TOKEN>`

---

## Quick Auth Setup (Needed for Booking Endpoints)

### 1. Register Customer
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "password": "Password123!",
  "phone": "555-0101",
  "address": "221B Baker Street",
  "role": "customer"
}
```
- **Expected Response (`201 Created`):** Returns `{ "success": true, "data": { "token": "...", "user": { ... } } }`. Copy `data.token`.

### 2. Login Customer / Provider / Admin
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/auth/login`
- **Body:**
```json
{
  "email": "jane@example.com",
  "password": "Password123!"
}
```

### 3. Get Available Services (to copy a real `serviceId`)
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/services`

---

## AI Endpoints

### 1. AI Health Check
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/ai/health`
- **Auth Required:** No
- **Expected Success Response (`200 OK`):**
```json
{
  "success": true,
  "configured": true,
  "provider": "openai",
  "model": "gpt-4o-mini",
  "mode": "openai",
  "fallbackAvailable": true,
  "knowledgeBaseCount": 31,
  "status": "operational"
}
```

### 2. AI Service Classification
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/ai/classify`
- **Headers:** `Content-Type: application/json`
- **Auth Required:** Optional (`Bearer <token>` logs the request to your account)
- **Request Body:**
```json
{
  "request": "My AC is not cooling properly.",
  "userId": "USER001"
}
```
- **Example Plumbing Request:**
```json
{
  "request": "I have a leaking kitchen tap. I need someone to repair it tomorrow.",
  "userId": "USER001"
}
```
- **Expected Success Response (`200 OK`):**
```json
{
  "success": true,
  "category": "AC Servicing",
  "service": "AC General Service & Cooling Check",
  "priority": "Medium",
  "urgency": "Normal",
  "description": "Customer needs AC cooling inspection and service.",
  "confidence": 0.92,
  "recommendations": [
    {
      "serviceId": "<mongodb_service_id>",
      "serviceName": "AC General Service & Cooling Check",
      "category": "AC Servicing",
      "price": 70,
      "duration": 75,
      "reason": "Matches your AC cooling issue."
    }
  ],
  "source": "openai"
}
```
- **Expected Error Response (`400 Bad Request` - empty or missing `request`):**
```json
{
  "success": false,
  "message": "Request text is required",
  "errors": [
    {
      "field": "request",
      "message": "Request text is required"
    }
  ]
}
```

### 3. AI Service Recommendation
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/ai/recommend`
- **Headers:** `Content-Type: application/json`
- **Auth Required:** Optional
- **Request Body:**
```json
{
  "request": "I need to clean my house.",
  "category": "Cleaning"
}
```
- **Expected Success Response (`200 OK`):**
```json
{
  "success": true,
  "category": "Cleaning",
  "priority": "Low",
  "urgency": "Low",
  "summary": "I need to clean my house.",
  "recommendations": [
    {
      "_id": "<mongodb_service_id>",
      "name": "Full Home Deep Cleaning",
      "category": "Home Cleaning",
      "price": 120,
      "duration": 180,
      "isAvailable": true,
      "reason": "Matched from available Home Cleaning services."
    }
  ],
  "source": "openai"
}
```
- **Expected Error Response (`400 Bad Request`):** Missing or empty `request`.

### 4. AI Customer Assistant
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/ai/assistant`
- **Headers:** `Content-Type: application/json`
- **Auth Required:** Optional
- **Request Body:**
```json
{
  "question": "How can I cancel my booking?",
  "userId": "USER001"
}
```
- **Expected Success Response (`200 OK`):**
```json
{
  "success": true,
  "answer": "You can cancel a booking from \"My Bookings\" as long as it has not started yet (Pending, Confirmed, Accepted, or Assigned status).",
  "relatedServices": [],
  "source": "openai"
}
```
- **Expected Error Response (`400 Bad Request`):** Missing or empty `question`.

---

## Booking Endpoints (JWT Required)

For all routes below, add header:
`Authorization: Bearer <YOUR_JWT_TOKEN>`

### 5. Create Booking
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/bookings`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: Bearer <YOUR_JWT_TOKEN>`
- **Request Body:**
```json
{
  "serviceId": "<REPLACE_WITH_REAL_SERVICE_ID_FROM_GET_SERVICES>",
  "problemDescription": "My kitchen tap is leaking under the sink.",
  "appointmentDate": "2026-12-20",
  "appointmentTime": "10:00",
  "address": "221B Baker Street, Apt 4"
}
```
- **Expected Success Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Booking created successfully.",
  "data": {
    "booking": {
      "_id": "<booking_id>",
      "bookingCode": "SSB-20261211-1234",
      "price": 55,
      "status": "Pending",
      "appointmentTime": "10:00"
    }
  }
}
```
- **Expected Error Responses:**
  - `400 Bad Request`: Invalid `serviceId`, invalid date/time format (`HH:MM`), or short description/address.
  - `401 Unauthorized`: Missing or invalid JWT token.
  - `409 Conflict`: Duplicate booking or provider slot conflict.

### 6. Get Bookings (Role-Scoped)
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/bookings`
- **Headers:** `Authorization: Bearer <YOUR_JWT_TOKEN>`
- **Optional Query Params:** `?status=Pending&page=1&limit=20`
- **Expected Success Response (`200 OK`):** Returns bookings owned by the logged-in customer (or assigned/available for provider, or all bookings for admin).
- **Expected Error Response (`401 Unauthorized`):** Missing token.

### 7. Update / Reschedule Booking
- **Method:** `PUT`
- **URL:** `http://localhost:5000/api/bookings/<BOOKING_ID>`
- **Headers:**
  - `Content-Type: application/json`
  - `Authorization: Bearer <YOUR_JWT_TOKEN>`
- **Request Body (Reschedule Example):**
```json
{
  "appointmentDate": "2026-12-21",
  "appointmentTime": "14:00",
  "address": "221B Baker Street, Apt 4"
}
```
- **Expected Success Response (`200 OK`):** Returns updated booking with new entry in `statusHistory`.
- **Expected Error Responses:**
  - `400 Bad Request`: Invalid date/time or attempting to edit a `Completed`/`Cancelled` booking.
  - `403 Forbidden`: Attempting to modify another user's booking.
  - `404 Not Found`: Booking ID does not exist.

### 8. Delete / Cancel Booking
- **Method:** `DELETE`
- **URL:** `http://localhost:5000/api/bookings/<BOOKING_ID>`
- **Headers:** `Authorization: Bearer <YOUR_JWT_TOKEN>`
- **Expected Success Response (`200 OK`):**
  - Customer: Cancels eligible booking (`status: "Cancelled"`).
  - Admin: Deletes booking record from database.
- **Expected Error Responses:**
  - `401 Unauthorized`: Missing token.
  - `403 Forbidden`: Not booking owner or admin.
  - `404 Not Found`: Booking ID not found.

