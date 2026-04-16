# Data Source for Property Types and Locations

## Where Data Comes From (Based on Image)

### Frontend Files:

1. **`frontend/src/pages/Home/Home.jsx`** (Lines 95-208)
   - **Property Types**: Hardcoded dropdown options (`pg`, `hostel`, `other`) - Line 879-881
   - **Locations**: Extracted from hardcoded properties array - Line 893
   - **Current Implementation**: Uses hardcoded `hardcodedProperties` array
   - **Location Dropdown**: Dynamically extracts unique cities from properties:
     ```javascript
     {[...new Set(properties.map(p => p.location?.city).filter(Boolean))].sort().map(city => (
       <option key={city} value={city}>{city}</option>
     ))}
     ```

2. **`frontend/src/pages/Home/Home.jsx`** (Lines 20-30)
   - **Short Stay Dialog State**: Manages property type and location filters
   - **State Variables**: `shortStayDialog.propertyType` and `shortStayDialog.location`

### Backend Files:

1. **`backend/routes/properties.js`**
   - **`GET /api/properties/meta/types`** - Returns all property types from database
   - **`GET /api/properties/meta/locations`** - Returns unique cities and states from database
   - **`GET /api/properties`** - Returns all properties with filters (propertyType, location.city)

2. **`backend/models/Property.js`**
   - Defines schema for properties including `propertyType` and `location` fields
   - Property types: `pg`, `hostel`, `corporate_pg`, `studio`, `apartment`, `house`

### Current Data Flow:

**Short Stay Modal (Image shows):**
1. User selects Property Type: "PG" (from hardcoded dropdown)
2. User selects Location: "Mumbai" (from hardcoded properties array)
3. Modal filters properties from `hardcodedProperties` array in `Home.jsx`
4. Shows matching property: "Luxury PG for Girls" in Mumbai

**Available Locations (from hardcoded data):**
- Bangalore
- Gurgaon
- Hyderabad
- Mumbai
- Nanded
- Nashik
- Pune
- Satara

## Admin Panel Management

### Admin Properties Page:
- **File**: `frontend/src/pages/Admin/AdminProperties.jsx`
- **Features**:
  - Add properties with any city/state
  - Filter by property type and location
  - Edit/Delete properties
  - Locations dropdown populated from backend API

### Backend API Endpoints:
- **`GET /api/admin/properties`** - List all properties (admin)
- **`POST /api/admin/properties`** - Create new property
- **`PUT /api/admin/properties/:id`** - Update property
- **`DELETE /api/admin/properties/:id`** - Delete property
- **`GET /api/properties/meta/locations`** - Get all unique cities/states

## How to Add Properties with All Locations

1. **Via Admin Dashboard:**
   - Navigate to `/admin/properties`
   - Click "Add Property"
   - Fill in:
     - Title
     - Property Type (PG, Hostel, Corporate PG, Studio, etc.)
     - City (can type new city or select from existing)
     - State (can type new state or select from existing)
     - Address
     - Price
     - Other details
   - Click "Create Property"

2. **Locations Auto-Populate:**
   - When you add a property with a new city/state, it automatically becomes available in location dropdowns
   - Backend API `/api/properties/meta/locations` returns all unique cities/states from database
   - Frontend dropdowns use this API to show available locations

3. **Property Types:**
   - Currently: `pg`, `hostel`, `corporate_pg`, `studio`, `apartment`, `house`
   - Defined in `backend/models/Property.js` schema
   - Can be extended by modifying the enum in the schema

## Summary

**Data Source Files:**
- **Frontend Display**: `frontend/src/pages/Home/Home.jsx` (hardcoded for now)
- **Backend API**: `backend/routes/properties.js`
- **Database Model**: `backend/models/Property.js`
- **Admin Management**: `frontend/src/pages/Admin/AdminProperties.jsx`

**To Add Properties with All Locations:**
- Use Admin Dashboard at `/admin/properties`
- Add properties with any city/state combination
- Locations will automatically appear in dropdowns after being added
