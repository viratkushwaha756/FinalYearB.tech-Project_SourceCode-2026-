# IntelliHost – Project Structure & MongoDB Dependency

This document lists the **full project structure**, which **code files are compulsory for MongoDB**, and how frontend/backend connect to the database.

---

## 1. MongoDB connection – compulsory files

### 1.1 Backend (MongoDB is required)

| File | Role | MongoDB usage |
|------|------|----------------|
| **server.js** | Express app, CORS, route mounting, **MongoDB connect** | `mongoose.connect(MONGODB_URI)` – app will exit if DB fails |
| **models/User.js** | User schema | Mongoose → `users` collection |
| **models/Property.js** | Property schema | Mongoose → `properties` collection |
| **models/Booking.js** | Booking schema | Mongoose → `bookings` collection |
| **models/ContactRequest.js** | Contact request schema | Mongoose → `contactrequests` collection |
| **models/Requirement.js** | Requirement schema | Mongoose → `requirements` collection |
| **models/Review.js** | Review schema | Mongoose → `reviews` collection |
| **models/Partner.js** | Partner schema | Mongoose → `partners` collection |
| **models/Package.js** | Package schema | Mongoose → `packages` collection |
| **routes/auth.js** | Login, register, /me | Uses **User** model (find, create, etc.) |
| **routes/properties.js** | CRUD properties, list, search | Uses **Property** (and optionally User) |
| **routes/bookings.js** | Create/get/update/delete bookings, short-stay, receipt | Uses **Booking**, **Property** |

**Currently mounted in server.js (active with MongoDB):**

- `app.use("/api/auth", authRoutes);`
- `app.use("/api/properties", propertyRoutes);`
- `app.use("/api/bookings", bookingRoutes);`

**Not mounted (present in codebase but not used until you add them in server.js):**

- `routes/users.js` – would use User (favorites, profile, contact-requests)
- `routes/contact.js` – would use ContactRequest (and Property/User)
- `routes/requirements.js` – would use Requirement
- `routes/partners.js` – would use Partner, Property
- `routes/packages.js` – would use Package
- `routes/reviews.js` – would use Review
- `routes/payments.js` – would use Booking (payment status)
- `routes/upload.js` – file upload (can store path in MongoDB via other routes)

So: **server.js + all models + auth + properties + bookings** are the **compulsory backend pieces that connect to MongoDB** for the app to run as currently configured.

---

### 1.2 Frontend – pages/components that depend on backend (and thus MongoDB)

These call `api.get/post/put/delete`. If the backend uses MongoDB for that route, the page/component **indirectly depends on MongoDB** for that feature.

| File | API calls | Backend route (MongoDB) |
|------|-----------|--------------------------|
| **context/AuthContext.jsx** | GET /auth/me, POST /auth/login, POST /auth/register | auth (User) |
| **pages/Booking/Booking.jsx** | GET /api/properties/:id, POST /bookings, POST /bookings/short-stay, GET /bookings/:id, GET /bookings/:id/receipt, POST /bookings/verify-qr, POST short-stay price/check/availability-by-date | properties, bookings |
| **pages/User/Bookings.jsx** | GET /bookings, GET /bookings/:id/receipt, DELETE /bookings/:id | bookings |
| **pages/ShortStayBooking/ShortStayBooking.jsx** | GET /properties/:id, POST /bookings/short-stay/price, POST /bookings/short-stay/check-availability, GET /bookings/short-stay/availability-by-date, POST /bookings/short-stay | properties, bookings |
| **pages/Home/Home.jsx** | POST /bookings/short-stay/price, POST /bookings/short-stay/check-availability, GET /bookings/short-stay/availability-by-date | bookings |
| **pages/PropertyDetail/PropertyDetail.jsx** | POST /bookings | bookings |
| **pages/VerifyPayment/VerifyPayment.jsx** | GET /bookings/verify-payment/:token/:ref, GET /bookings/:id/receipt | bookings |
| **components/PaymentModal/PaymentModal.jsx** | GET /bookings/:id/receipt, POST /bookings/:id/verify-payment | bookings |
| **components/PropertyCard/PropertyCard.jsx** | POST /users/favorite/:id, DELETE /users/favorite/:id | **users** (not mounted – will 404 unless you mount users route) |
| **pages/User/FavoriteProperties.jsx** | GET /users/favorites | **users** (not mounted) |
| **pages/User/UserProfile.jsx** | PUT /api/users/profile | **users** (not mounted) |
| **pages/User/ContactRequests.jsx** | GET /api/users/contact-requests, PUT /api/users/contact-requests/:id | **users** (not mounted) |
| **pages/PostRequirement/PostRequirement.jsx** | POST /api/requirements | **requirements** (not mounted) |
| **pages/ContactUs/ContactUs.jsx** | POST /api/contact | **contact** (not mounted) |
| **pages/Partner/PostProperty.jsx** | POST /api/properties | **properties** (mounted) |
| **pages/Partner/PartnerProperties.jsx** | GET /api/partners/properties | **partners** (not mounted) |
| **pages/Partner/PartnerProfile.jsx** | PUT /api/partners/profile | **partners** (not mounted) |
| **pages/Admin/AdminBookings.jsx** | GET /api/bookings/admin/all, PUT /api/bookings/:id, GET /api/bookings/:id/receipt | bookings |
| **pages/Packages/Packages.jsx** | GET /api/packages | **packages** (not mounted) |
| **pages/Payment/PackagePurchase.jsx** | GET /packages/:id, POST /packages/purchase | **packages** (not mounted) |
| **pages/ForgotPassword/ForgotPassword.jsx** | POST /api/auth/forgot-password | auth (if implemented) |
| **pages/ResetPassword/ResetPassword.jsx** | POST /api/auth/reset-password/:token | auth (if implemented) |
| **components/LocationSelect/LocationSelect.jsx** | POST /properties/localities/ajax | properties (if route exists) |

**Summary – compulsory for “app that uses MongoDB”:**

- **Backend:** `server.js`, all **models/** files, **routes/auth.js**, **routes/properties.js**, **routes/bookings.js**, and **middleware/auth.js** (used by routes).
- **Frontend:** **AuthContext.jsx** (login/register), **utils/api.js** (axios + base URL), and every **page/component** that calls the above APIs. For currently working features: **Booking**, **ShortStayBooking**, **Home** (short-stay), **Bookings**, **PropertyDetail** (book), **VerifyPayment**, **PaymentModal**, **AdminBookings**, and **PostProperty** (post property).  
  Favorites, Contact Requests, User/Partner profile, Requirements, Contact form, Packages, and Partner properties depend on **mounting** the corresponding backend routes (users, contact, requirements, partners, packages).

---

## 2. Full project structure (with file roles)

### 2.1 Backend

```
backend/
├── server.js                    # Express app, CORS, mount routes, mongoose.connect(MONGODB_URI)
├── .env                         # MONGODB_URI, PORT, JWT_SECRET (required for DB and auth)
├── package.json
├── middleware/
│   ├── auth.js                  # protect, optional auth; sets req.user, req.userType (MongoDB via User)
│   ├── config/database.js       # Optional DB config
│   └── upload.js                # Multer file upload
├── models/                      # All Mongoose schemas → MongoDB collections
│   ├── Booking.js               # bookings
│   ├── Property.js              # properties
│   ├── User.js                  # users
│   ├── ContactRequest.js        # contactrequests
│   ├── Requirement.js           # requirements
│   ├── Review.js                # reviews
│   ├── Partner.js               # partners
│   └── Package.js              # packages
├── routes/
│   ├── auth.js                  # /api/auth – login, register, /me (User)
│   ├── properties.js            # /api/properties – CRUD, list (Property)
│   ├── bookings.js              # /api/bookings – CRUD, short-stay, receipt (Booking, Property)
│   ├── users.js                 # Not mounted – favorites, profile, contact-requests (User)
│   ├── contact.js               # Not mounted – contact form (ContactRequest)
│   ├── requirements.js          # Not mounted – post requirement (Requirement)
│   ├── partners.js              # Not mounted – partner profile, properties (Partner, Property)
│   ├── packages.js              # Not mounted – packages, purchase (Package)
│   ├── reviews.js               # Not mounted – reviews (Review)
│   ├── payments.js              # Not mounted – payment callbacks (Booking)
│   └── upload.js                # Not mounted – file upload
├── utils/
│   └── generateToken.js         # JWT sign (used by auth)
├── uploads/                     # Uploaded files (e.g. property images)
├── seedFinal.js                 # Seed script (uses MongoDB)
└── seedProperties.js            # Seed script (uses MongoDB)
```

### 2.2 Frontend

```
frontend/src/
├── main.jsx                     # React entry, renders App
├── index.jsx                    # Optional wrapper
├── index.css                    # Global styles
├── App.jsx                      # Router, routes, AuthProvider, ToastProvider
├── App.css
├── styles/
│   └── brand.css                # :root brand vars, shared page/card/button styles (professional)
├── context/
│   ├── AuthContext.jsx          # user, login, register, fetchUser – calls /auth (MongoDB)
│   └── ToastContext.jsx         # Toasts (no API)
├── utils/
│   ├── api.js                   # Axios instance baseURL=/api, Bearer token (all API calls)
│   └── imageUtils.js            # Fallback images (no API)
├── components/
│   ├── Header/Header.jsx        # Nav, auth links (no direct API)
│   ├── Footer/Footer.jsx
│   ├── LoginModal/LoginModal.jsx # Uses AuthContext (login/register → MongoDB)
│   ├── ProtectedRoute/ProtectedRoute.jsx # Uses AuthContext
│   ├── PropertyCard/PropertyCard.jsx # Favorites API (users – not mounted)
│   ├── PaymentModal/PaymentModal.jsx # Receipt, verify-payment (bookings → MongoDB)
│   ├── Chatbot/Chatbot.jsx
│   ├── Loading/Loading.jsx
│   ├── LocationSelect/LocationSelect.jsx # properties/localities (if exists)
│   ├── Modal, PackageModal, Toast, ToastContainer, ScrollToTop, ErrorBoundary, WhatsAppButton
│   └── ...
├── pages/
│   ├── Home/Home.jsx            # Short-stay price/availability (bookings → MongoDB)
│   ├── AboutUs/AboutUs.jsx      # Static content
│   ├── OurServices/OurServices.jsx # Static content
│   ├── ContactUs/ContactUs.jsx  # POST /api/contact (not mounted)
│   ├── Properties/Properties.jsx # List – may use API or hardcoded
│   ├── PropertyDetail/PropertyDetail.jsx # POST /bookings (MongoDB)
│   ├── Booking/Booking.jsx      # properties, bookings, short-stay, receipt (MongoDB)
│   ├── ShortStayBooking/ShortStayBooking.jsx # properties, bookings short-stay (MongoDB)
│   ├── User/
│   │   ├── UserProfile.jsx      # PUT /api/users/profile (not mounted)
│   │   ├── Bookings.jsx         # GET/DELETE /bookings, receipt (MongoDB)
│   │   ├── ContactRequests.jsx  # users/contact-requests (not mounted)
│   │   └── FavoriteProperties.jsx # users/favorites (not mounted)
│   ├── Partner/
│   │   ├── PartnerProfile.jsx   # partners/profile (not mounted)
│   │   ├── PartnerProperties.jsx # partners/properties (not mounted)
│   │   └── PostProperty.jsx     # POST /api/properties (MongoDB)
│   ├── Admin/AdminBookings.jsx  # GET/PUT /bookings (MongoDB)
│   ├── Auth/Login, Register, PartnerLogin, PartnerRegister
│   ├── PostRequirement/PostRequirement.jsx # POST /api/requirements (not mounted)
│   ├── Packages/Packages.jsx    # GET /api/packages (not mounted)
│   ├── Payment/PackagePurchase.jsx # packages (not mounted)
│   ├── VerifyPayment/VerifyPayment.jsx # bookings verify-payment, receipt (MongoDB)
│   ├── ForgotPassword, ResetPassword
│   ├── FAQ, Blog, Privacy, Terms, HowItWorks, MissionVision
│   └── NotFound
└── assets/css/responsive.css
```

---

## 3. Enabling more MongoDB-backed features

To make Favorites, Contact Requests, User/Partner profile, Requirements, Contact form, Packages, and Partner properties work:

1. In **backend/server.js**, add:
   - `app.use("/api/users", require("./routes/users"));`
   - `app.use("/api/contact", require("./routes/contact"));`
   - `app.use("/api/requirements", require("./routes/requirements"));`
   - `app.use("/api/partners", require("./routes/partners"));`
   - `app.use("/api/packages", require("./routes/packages"));`
   (and optionally reviews, payments, upload as needed.)

2. Ensure **MongoDB is running** and **MONGODB_URI** in `.env` is correct.

3. Frontend already calls these paths; once routes are mounted, they will use MongoDB through the corresponding models.

---

## 4. Summary table – compulsory for MongoDB

| Layer | Compulsory for MongoDB |
|-------|-------------------------|
| **Backend** | server.js (connect), middleware/auth.js, models/*.js, routes/auth.js, routes/properties.js, routes/bookings.js |
| **Frontend** | utils/api.js, context/AuthContext.jsx, and any page/component that calls the above three APIs (Booking, Bookings, ShortStayBooking, Home short-stay, PropertyDetail book, VerifyPayment, PaymentModal, AdminBookings, PostProperty). Other features become MongoDB-dependent once their routes are mounted. |

This document and `BACKEND_FRONTEND_MONGODB_STRUCTURE.md` together give you the full picture of project structure and MongoDB usage.
