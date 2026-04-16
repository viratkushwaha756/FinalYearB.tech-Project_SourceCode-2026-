# Data Flow and Admin Dashboard Documentation

## Data Source for Short Stay Modal

### Property Type "hostel" and Location "Nanded"

**Current Implementation:**
- **Frontend File:** `frontend/src/pages/Home/Home.jsx`
- **Data Source:** **Hardcoded** in the component (lines 95-208)
- **Property:** "Modern Boys Hostel" with `propertyType: 'hostel'` and `location: { city: 'Nanded' }`

**How it works:**
1. The Short Stay modal filters properties from a hardcoded array in `Home.jsx`
2. Property type dropdown options are hardcoded: `pg`, `hostel`, `other`
3. Location dropdown extracts unique cities from the hardcoded properties array:
   ```javascript
   {[...new Set(properties.map(p => p.location?.city).filter(Boolean))].sort().map(city => (
     <option key={city} value={city}>{city}</option>
   ))}
   ```
4. The `getEffectiveShortStayProperty()` function filters by `propertyType` and `location` from the hardcoded list

**Backend Alternative:**
- Backend route `GET /api/properties` exists and filters by `propertyType` and `location.city` from MongoDB
- However, `Home.jsx` uses hardcoded data instead of fetching from the backend
- This is intentional (possibly for performance or demo purposes)

### Files Involved:

1. **Frontend:**
   - `frontend/src/pages/Home/Home.jsx` - Contains hardcoded properties and Short Stay modal
   - `frontend/src/pages/ShortStayBooking/ShortStayBooking.jsx` - Full booking page
   - `frontend/src/pages/Booking/Booking.jsx` - Booking component

2. **Backend:**
   - `backend/routes/properties.js` - `GET /api/properties` filters from MongoDB
   - `backend/models/Property.js` - Property schema

## Admin Dashboard

### Overview

The Admin Dashboard allows the owner to manage all website content and data through a centralized interface.

### Features

1. **Dashboard Overview** (`/admin`)
   - Statistics cards: Properties, Bookings, Contacts, Requirements, Users
   - Quick action buttons

2. **Properties Management** (`/admin/properties`)
   - View all properties with filters (search, type, city, status)
   - Create new properties
   - Edit existing properties
   - Delete properties
   - Control property type, location, pricing, and status

3. **Contact Submissions** (`/admin/contacts`)
   - View all contact form submissions
   - Update status (new, read, replied, archived)
   - Delete submissions

4. **Requirements Management** (`/admin/requirements`)
   - View all property requirements posted by users
   - Delete requirements

5. **Bookings Management** (`/admin/bookings`)
   - Existing bookings management page

### Backend Routes

**Base:** `/api/admin` (requires admin authentication)

- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/properties` - List properties (with filters)
- `POST /api/admin/properties` - Create property
- `PUT /api/admin/properties/:id` - Update property
- `DELETE /api/admin/properties/:id` - Delete property
- `GET /api/admin/contacts` - List contact submissions
- `PUT /api/admin/contacts/:id` - Update contact status
- `DELETE /api/admin/contacts/:id` - Delete contact
- `GET /api/admin/requirements` - List requirements
- `DELETE /api/admin/requirements/:id` - Delete requirement

### Frontend Routes

**Base:** `/admin` (protected, admin role only)

- `/admin` - Dashboard home
- `/admin/properties` - Properties CRUD
- `/admin/contacts` - Contact submissions
- `/admin/requirements` - Requirements management
- `/admin/bookings` - Bookings management

### Property Management Features

**Add/Edit Property Form:**
- Property Title
- Property Type (PG, Hostel, Corporate PG, Studio, Apartment, House)
- Location (City, State, Address, Pincode)
- Price
- Accommodation For (Male, Female, Both)
- Description
- Active/Inactive status
- Featured status

**Filters:**
- Search by title/location
- Filter by property type
- Filter by city
- Filter by active status

### How to Use

1. **Access Admin Dashboard:**
   - Login as admin user
   - Navigate to `/admin`

2. **Add Property:**
   - Go to Properties page
   - Click "Add Property"
   - Fill in the form
   - Click "Create Property"

3. **Edit Property:**
   - Find property in list
   - Click "Edit"
   - Modify fields
   - Click "Update Property"

4. **Manage Locations:**
   - Properties added through admin will automatically populate location dropdowns
   - Unique cities are extracted from all properties in the database

### Future Enhancements

- Image upload for properties
- Bulk import/export
- Content management for Home, Services pages
- Analytics and reporting
- User management
