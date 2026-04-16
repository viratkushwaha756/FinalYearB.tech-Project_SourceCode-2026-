# IntelliHost – Backend, Frontend & MongoDB Structure

This document describes the full structure of the IntelliHost application for use with MongoDB (Compass, scripts, or other tools).

---

## 1. Backend structure

### 1.1 Folder layout

```
backend/
├── server.js                 # Express app, CORS, route mounting, DB connect
├── .env                      # MONGO_URI, PORT, JWT_SECRET, etc.
├── package.json
├── middleware/
│   ├── auth.js               # protect, optional auth; userType (user|admin|host)
│   ├── config/
│   │   └── database.js       # DB config if used
│   └── upload.js             # Multer/file upload
├── models/
│   ├── Booking.js
│   ├── Property.js
│   ├── User.js
│   ├── ContactRequest.js
│   ├── Requirement.js
│   ├── Review.js
│   ├── Partner.js
│   └── Package.js
├── routes/
│   ├── auth.js
│   ├── properties.js
│   ├── bookings.js          # monthly + short-stay (price, availability, availability-by-date, create)
│   ├── users.js
│   ├── contact.js
│   ├── requirements.js
│   ├── reviews.js
│   ├── partners.js
│   ├── packages.js
│   ├── payments.js
│   └── upload.js
└── utils/
    └── generateToken.js
```

**Mounted in `server.js` (active):**

- `app.use("/api/auth", authRoutes);`
- `app.use("/api/properties", propertyRoutes);`
- `app.use("/api/bookings", bookingRoutes);`

Other route files exist but are not mounted in the current `server.js` (users, contact, requirements, etc.). To use them, add `app.use("/api/...", ...)` in `server.js`.

---

### 1.2 Models (Mongoose → MongoDB collections)

#### User (`users` collection)

| Field | Type | Notes |
|-------|------|--------|
| name | String | required |
| email | String | required, unique, lowercase |
| phone | String | required |
| password | String | required, min 6, hashed, select: false |
| gender | String | enum: male, female, other |
| role | String | enum: user, admin, host, default: user |
| isVerified | Boolean | default: false |
| profileImage | String | default '' |
| favoriteProperties | [ObjectId] | ref: Property |
| lastLogin | Date | |
| createdAt, updatedAt | Date | timestamps |

#### Property (`properties` collection)

| Field | Type | Notes |
|-------|------|--------|
| propertyId | String | unique, required (e.g. PROP000001) |
| title | String | required |
| slug | String | unique, lowercase, auto from title |
| propertyType | String | enum: pg, hostel, corporate_pg, studio, apartment, house |
| description | String | required |
| price | Number | required, default 0 |
| location | Object | address, area, city, state, pincode, coordinates |
| owner | ObjectId | ref: User, required |
| images | [{ url, thumbnail, alt }] | |
| accommodationFor | String | enum: male, female, both |
| rooms | [{ roomType, price, available, capacity, amenities, images, description }] | |
| amenities | [{ name, available, icon }] | |
| policies | [{ policy, available }] | |
| reviews | [ObjectId] | ref: Review |
| priceRange | { min, max } | min required, default 0 |
| breakfast | { included, price } | |
| rating | { average, count } | 0–5 |
| isVerified, isActive, isPremium | Boolean | |
| views | Number | |
| featured | Boolean | |
| **shortStayEnabled** | Boolean | default: false |
| **shortStayConfig** | Object | minHours, maxHours, slotSizeMinutes, hourlyRate, oneDayRate (defaults: 1, 24, 60, 50, 600) |
| timestamps | | createdAt, updatedAt |

#### Booking (`bookings` collection)

| Field | Type | Notes |
|-------|------|--------|
| user | ObjectId | ref: User, required |
| property | Mixed | ObjectId or String (ref: Property), required |
| room | { roomType, roomId } | |
| **bookingType** | String | enum: monthly, short_stay, default: monthly |
| **shortStay** | Object | isShortStay (bool), from (Date), to (Date), durationHours, pricingMode (hourly|daily|custom) |
| checkIn | Date | required |
| checkOut | Date | required |
| guests | Number | default 1 |
| totalAmount | Number | required |
| status | String | enum: pending, confirmed, cancelled, completed |
| payment | { status, method, transactionId, paidAt, ... } | |
| contactInfo | { name, phone, email } | |
| remarks | String | |
| qrCode | { data, token, generatedAt } | |
| bookingReference | String | unique, sparse |
| isConfirmed | Boolean | default false |
| confirmedAt | Date | |
| receiptGenerated | Boolean | default false |
| createdAt, updatedAt | Date | |

#### ContactRequest (`contactrequests` collection)

| Field | Type | Notes |
|-------|------|--------|
| user | ObjectId | ref: User |
| property | ObjectId | ref: Property |
| owner | ObjectId | ref: Partner |
| status | String | pending, viewed, contacted, rejected |
| message | String | |
| viewedAt, contactedAt, createdAt | Date | |

#### Requirement (`requirements` collection)

| Field | Type | Notes |
|-------|------|--------|
| user | ObjectId | ref: User |
| name, email, phone | String | required |
| propertyType | String | pg, hostel, corporate_pg, studio, all |
| location | { city, area, state } | |
| budget | { min, max } | |
| accommodationFor | String | male, female, both |
| requirements | String | |
| status | String | pending, matched, completed, cancelled |
| matchedProperties | [ObjectId] | ref: Property |
| timestamps | | |

Other models (Review, Partner, Package) exist in `models/`; structure is similar (refs and enums as per code).

---

### 1.3 Bookings API (short-stay and monthly)

All under base path: **`/api/bookings`**.

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /short-stay/availability-by-date | Public | Query: `propertyId`, `date` (YYYY-MM-DD). Returns `{ slots, capacity }` for chart (e.g. 4×6h slots with available/occupied per slot). |
| POST | /short-stay/price | Public | Body: `property`, `from`, `to`. Returns `{ hours, amount }`. |
| POST | /short-stay/check-availability | Public | Body: `property`, `from`, `to`. Returns `{ status, capacity, booked }` (status: available | limited | full). |
| POST | /short-stay | Private | Body: property, room, from, to, guests, contactInfo, remarks, propertyData. Creates short-stay booking; QR/receipt flow same as monthly. |
| POST | / | Private | Monthly booking (checkIn, checkOut, room, guests, contactInfo, etc.). |
| GET | /:id | Private | Get one booking. |
| GET | /:id/receipt | Private | Get receipt PDF. |
| POST | /verify-qr | Private | Verify QR (token, bookingReference). |

Short-stay logic:

- **Price:** `calculateShortStayPrice()` – ≤6h → 6h rate (default ₹300), ≤24h → one-day rate (default ₹600), else multiple of one-day; overridable by `property.shortStayConfig` (hourlyRate, oneDayRate).
- **Availability:** `getShortStayAvailability()` – capacity from property rooms (or 5); overlapping short-stay bookings counted; status = available | limited | full.
- **Chart:** `getAvailabilityByDate()` – for a given date, 4 slots of 6 hours (00–06, 06–12, 12–18, 18–24); each slot returns `label`, `from`, `to`, `available`, `occupied`, `capacity`.

---

## 2. Frontend structure

### 2.1 Folder layout

```
frontend/src/
├── main.jsx
├── App.jsx                 # Router, AuthProvider, ToastProvider, routes
├── index.css
├── styles/
│   └── brand.css           # --brand-primary, --brand-bg, etc.
├── context/
│   ├── AuthContext.jsx     # user, userType (user|admin|host), login/logout
│   └── ToastContext.jsx
├── utils/
│   ├── api.js              # axios instance baseURL: http://localhost:5000/api, Bearer token
│   └── imageUtils.js
├── components/
│   ├── Header/
│   ├── Footer/
│   ├── LoginModal/
│   ├── PropertyCard/
│   ├── ProtectedRoute/
│   ├── Chatbot/
│   ├── Loading/
│   └── ...
└── pages/
    ├── Home/                # Short Stay modal + availability chart
    ├── Booking/             # Monthly vs Short Stay; chart after “Check Price & Availability”
    ├── PropertyDetail/
    ├── Properties/
    ├── User/                # UserProfile, Bookings, ContactRequests, FavoriteProperties
    ├── Partner/             # PartnerProfile, PartnerProperties, PostProperty
    ├── Auth/                # Login, Register, PartnerLogin, PartnerRegister
    ├── ContactUs/
    ├── PostRequirement/
    ├── AboutUs/
    ├── OurServices/
    └── ...
```

### 2.2 API usage (baseURL = `/api`)

- **Auth:** `/auth/login`, `/auth/register`, etc. (via AuthContext).
- **Properties:** `GET /properties`, `GET /properties/:id` (Booking uses `GET /api/properties/:id` with full path in one place; elsewhere paths are relative to baseURL).
- **Bookings:**  
  - Short-stay (no auth): `POST /bookings/short-stay/price`, `POST /bookings/short-stay/check-availability`, `GET /bookings/short-stay/availability-by-date?propertyId=&date=`.  
  - Short-stay create: `POST /bookings/short-stay` (with token).  
  - Monthly: `POST /bookings`, `GET /bookings/:id`, `GET /bookings/:id/receipt`, `POST /bookings/verify-qr`.
- **Users:** e.g. `/users/favorites`, `/users/favorite/:id` (add/remove), `/api/users/profile`, `/api/users/contact-requests` – require backend users route to be mounted.
- **Others:** `/api/requirements`, `/api/contact`, `/api/partners/properties` – require corresponding routes mounted.

### 2.3 Short-stay and availability chart (frontend)

- **Home:** “Short Stay” on each property card opens a modal. User sets Start/End date-time → “Check Price & Availability” → calls price + check-availability (public). Then frontend calls `GET /bookings/short-stay/availability-by-date?propertyId=&date=` (start date) and shows **Room availability on [date]** with a bar chart (per-slot available vs occupied). “Book This Short Stay” → `navigate(/booking/:id?mode=short&from=&to=)`.
- **Booking page:** Stay Type “One-Day / Hourly Stay” shows Start/End datetime. “Check Price & Availability” → same price + check-availability + availability-by-date; chart shown below with same slot bars (available/occupied). Submit → `POST /bookings/short-stay` (logged-in only).

Chart data shape: `{ slots: [{ label, from, to, available, occupied, capacity }], capacity }`. Slots are 6-hour blocks for the selected day.

---

## 3. MongoDB collections summary (for Compass / scripts)

| Collection | Main identifiers | Key fields for short-stay / bookings |
|------------|-------------------|--------------------------------------|
| **users** | _id, email | name, phone, role, favoriteProperties |
| **properties** | _id, propertyId | title, propertyType, location, rooms, priceRange, shortStayEnabled, shortStayConfig |
| **bookings** | _id, bookingReference | user, property, bookingType, shortStay (from, to, isShortStay), checkIn, checkOut, totalAmount, status, qrCode |
| **contactrequests** | _id | user, property, owner, status |
| **requirements** | _id | user, propertyType, location, budget, status |

Indexes (from models): Property has text index on title/description/location; Booking has unique sparse on bookingReference; User has unique on email.

---

## 4. Fix applied: “Not authorized, no token provided”

- **Cause:** Short-stay **price** and **check-availability** were protected; guests got 401 when clicking “Check Price & Availability”.
- **Change:** In `backend/routes/bookings.js`, `protect` was removed from:
  - `POST /short-stay/price`
  - `POST /short-stay/check-availability`  
  So both are **public**. `POST /short-stay` (create booking) remains **protected** (login required).

---

## 5. Availability chart (backend + frontend)

- **Backend:** `GET /api/bookings/short-stay/availability-by-date?propertyId=&date=YYYY-MM-DD` returns `{ slots, capacity }`. Each slot: 6-hour window with `available`, `occupied`, `capacity` for that property/date.
- **Frontend:** After “Check Price & Availability” (when a start date exists), the app fetches the above and renders a bar chart (e.g. green = available, gray = occupied) per time slot for the selected day, on both Home Short Stay modal and Booking page short-stay section.

This gives you the full backend and frontend structure and how it maps to MongoDB for use with MongoDB Compass or any script.
