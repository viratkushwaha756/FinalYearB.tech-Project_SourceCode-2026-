# IntelliHOST – Implementation Plan

**Env for chatbot:** In backend `.env` add `GROQ_API_KEY=your_key` (from [console.groq.com](https://console.groq.com)) or `OPENAI_API_KEY=...`. Install: `cd backend && npm install groq-sdk` (or `openai`). Then the chatbot will use the AI API; otherwise it falls back to the built-in rule-based replies.

---

## 1. Agentic Chatbot (Groq API / ChatGPT API)

### Current state
- **Frontend:** `Chatbot.jsx` uses a **local rule-based** `getResponse()` (no API). Messages are static keyword matching (greetings, booking, pricing, contact, etc.).
- **Backend:** No chat or AI route.

### What to build

| Item | Description |
|------|-------------|
| **Backend** | New route `POST /api/chat` that accepts `{ message, conversationId? }`, calls **Groq** (or OpenAI) API with a system prompt + conversation history, returns `{ reply }`. |
| **Groq** | Use `groq-sdk` and model e.g. `llama-3-70b-8192` or `mixtral-8x7b`. Get API key from [console.groq.com](https://console.groq.com). |
| **OpenAI** | Alternatively use `openai` npm package and `gpt-4` / `gpt-3.5-turbo`. |
| **Frontend** | In `Chatbot.jsx`, replace local `getResponse()` with `api.post('/chat', { message: inputValue })` and show the API `reply`. Keep quick actions and UI as is. |
| **Agentic** | To make it “agentic”, the backend can (1) use a system prompt that defines the bot’s role (IntelliHOST assistant, booking/property/requirements help), and (2) optionally add tools (e.g. search properties, post requirement) later where the model decides to call an API and you execute it. |

### Steps (summary)
1. Backend: `npm install groq-sdk` (or `openai`). Add `GROQ_API_KEY` (or `OPENAI_API_KEY`) in `.env`.
2. Backend: Create `routes/chat.js` with `POST /` that calls Groq/OpenAI and returns the reply.
3. Backend: In `server.js`, `app.use('/api/chat', chatRoutes)`.
4. Frontend: In `Chatbot.jsx`, call `api.post('/chat', { message })` and display the returned `reply` instead of `getResponse()`.

---

## 2. MongoDB – What Is Connected vs What Is Left

### Already connected to MongoDB

| Component / Page | Backend route(s) | Model(s) | Notes |
|------------------|------------------|----------|--------|
| **Signup (User)** | `POST /api/auth/register` | User | ✅ |
| **Login (User)** | `POST /api/auth/login` | User | ✅ |
| **Profile (User)** | `GET/PUT /api/users/profile` | User | ✅ |
| **Favorites** | `POST/GET/DELETE /api/users/favorite/:id` | User | ✅ |
| **Contact requests (user)** | `GET/PUT /api/users/contact-requests` | ContactRequest | ✅ (enquiry per property) |
| **Bookings** | `POST/GET/PUT/DELETE /api/bookings/*` | Booking | ✅ |
| **Requirements** | `POST /api/requirements`, `GET /api/requirements/*` | Requirement | ✅ |
| **Packages** | `GET /api/packages`, `POST /api/packages/purchase` | Package | ✅ |
| **Partner profile** | `GET/PUT /api/partners/profile` | Partner | ✅ |
| **Partner’s list of properties** | `GET /api/partners/properties` | Property | ✅ (read only from partner) |
| **Properties (public list/detail)** | `GET /api/properties`, `GET /api/properties/:id` | Property | ✅ |
| **Admin bookings** | `GET /api/bookings/admin/all`, `PUT /api/bookings/:id` | Booking | ✅ |

### Not connected / partially connected (remaining)

| # | Component / Page | What’s missing | Priority |
|---|------------------|----------------|----------|
| 1 | **Contact Us (public form)** | Backend only sends email (nodemailer). **Not stored in MongoDB.** Need: `Contact` or `Enquiry` model, save in `POST /api/contact`, optional GET for admin. | High |
| 2 | **List Property (Post Property)** | Frontend calls `POST /api/properties` but backend has **no** `POST /` on properties (only `POST /create-test`). Need: `POST /api/properties` (protected, partner) that creates a Property in MongoDB. | High |
| 3 | **Partner login / register** | Frontend calls `POST /api/auth/partner/login` and `POST /api/auth/partner/register`. These routes are **not** present in `auth.js`. Need: add partner auth routes that use `Partner` model and return token + partner. | High (if partner flow is used) |
| 4 | **Home – latest properties** | Frontend **blocks** GET list in `api.js` interceptor and uses hardcoded data. To use DB: remove or relax interceptor and use `GET /api/properties/latest`. | Medium |
| 5 | **Image upload for properties** | `upload.js` exists (multer). Need: ensure uploads are either stored in MongoDB (e.g. as base64 or link) or in cloud and **link saved in Property**. Currently Property has `images[]`; backend create-property must accept/upload images. | Medium |
| 6 | **Reviews** | `reviews.js` and `Review` model exist. Check if frontend Property detail page calls review APIs; if not, connect. | Low |
| 7 | **Forgot / Reset password** | Frontend calls `POST /api/auth/forgot-password` and `POST /api/auth/reset-password/:token`. Confirm these exist in backend; if not, add and connect to User (tokens in MongoDB). | Medium |

### Summary – remaining to connect (list)
1. **Contact Us page** – ✅ **Done.** Contact form now saves to MongoDB via new `Contact` model and updated `POST /api/contact`. Optional email still sent if env is set. `GET /api/contact` returns list (add admin auth when you add dashboard).
2. **List Property (Create Property)** – Backend still has **no** `POST /api/properties` for partners. Add `router.post('/', protect, ...)` in `properties.js` that creates a Property (owner = req.user._id or partner id).
3. **Partner login / register** – Frontend calls `/auth/partner/login` and `/auth/partner/register`; these routes are **not** in `auth.js`. Add them using the `Partner` model (and JWT with role `partner`).
4. **Home page** – Currently uses hardcoded list (API list blocked in frontend interceptor). To use DB: remove or change the interceptor and use `GET /api/properties/latest`.
5. **Images** – Property create/update should accept image uploads (multer already in `upload.js`); store URLs in `Property.images`.
6. **Reviews / Forgot password** – Verify backend routes exist and frontend uses them.

---

## 3. Admin Dashboard for Owner (Full Site Control)

### Goal
One **owner/admin dashboard** to:
- Update / remove / create / delete content.
- Upload and manage images (stored or linked in MongoDB).
- Control **Home**, **Services**, **List of properties**, **Requirements**, **Contact** (and related data) so the site content and data are manageable from one place.

### Suggested modules (all backed by MongoDB where applicable)

| Module | What owner can do | Backend / DB |
|--------|-------------------|--------------|
| **Dashboard home** | Stats: total properties, bookings, contact requests, requirements, contact form submissions. | Aggregation APIs + counts from existing models. |
| **Properties** | CRUD properties (create, read, update, delete). Upload images (multer + save URL or ref in Property). Toggle active/featured. | Use/extend `Property` model; `POST/PUT/DELETE /api/properties` (admin-only or owner role). |
| **Bookings** | List all bookings; filter; update status; cancel. | Already: `GET /api/bookings/admin/all`, `PUT /api/bookings/:id`. |
| **Contact form submissions** | List, read, delete (and optionally mark as handled). | New: `Contact` model, `GET /api/contact` (admin), already add `POST /api/contact` save to DB. |
| **Requirements** | List all requirements; delete; optionally mark as fulfilled/closed. | Extend: `GET /api/requirements` (admin list), `PUT/DELETE /api/requirements/:id` (admin). |
| **Contact requests (enquiries)** | List enquiries per property; update status. | Already under users/partners; add admin view if needed: e.g. `GET /api/admin/contact-requests`. |
| **Home page content** | Manage hero text, featured properties, banners. Options: (1) New model `SiteContent` or `HomeSection` (hero title, subtitle, featured IDs); (2) Or only “featured” flags on Property. | New model or reuse Property.featured + new “content” collection. |
| **Services page content** | Manage service titles, descriptions, icons. | New model e.g. `Service` or `PageSection`; CRUD APIs (admin). |
| **Packages** | CRUD packages (for partners). | Extend `GET/POST/PUT/DELETE /api/packages` (admin). |
| **Media / uploads** | Upload images (property, services, banners). Store file path or URL in MongoDB. | Use existing `upload.js`; ensure admin routes and link to Property / Service / SiteContent. |

### Tech outline
- **Role:** Ensure one role e.g. `admin` or `owner` in User (or Partner) and protect all admin routes with `authorize('admin')` (or similar).
- **Frontend:** New section: `/admin` (or `/owner`) with sidebar: Dashboard, Properties, Bookings, Requirements, Contact submissions, Services, Home content, Packages, Media. Use existing `AdminBookings.jsx` as the start; add new pages for each module.
- **Backend:** New route group e.g. `/api/admin/*` (or reuse existing routes with admin checks): properties CRUD, contact list, requirements list/update, site content CRUD, packages CRUD.

### Order of implementation (suggested)
1. **Contact form → MongoDB** (model + save in `POST /api/contact`).
2. **POST /api/properties** (partner create property) and **partner auth** routes if missing.
3. **Admin dashboard UI** (layout + Dashboard home with stats).
4. **Admin – Properties** (full CRUD + image upload).
5. **Admin – Contact submissions** (list/read/delete).
6. **Admin – Requirements** (list/update/delete).
7. **Home / Services content** (models + admin CRUD).
8. **Chatbot** (Groq/OpenAI) as in section 1.

---

## Quick reference – files to add or change

| Task | Files |
|------|--------|
| Contact → MongoDB | `backend/models/Contact.js` (new), `backend/routes/contact.js` (save to DB + optional email). |
| POST /properties | `backend/routes/properties.js` (add `router.post('/', protect, ...)` with partner check). |
| Partner auth | `backend/routes/auth.js` (add `router.post('/partner/register', ...)`, `router.post('/partner/login', ...)` using Partner model). |
| Chat (Groq) | `backend/routes/chat.js` (new), `server.js` (use chatRoutes), `Chatbot.jsx` (call API). |
| Admin dashboard | New pages under `frontend/src/pages/Admin/` (Dashboard, Properties, ContactList, Requirements, etc.); new or extended admin APIs. |
