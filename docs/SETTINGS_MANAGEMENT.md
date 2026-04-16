# Settings Management - Property Types & Locations

## Overview

A centralized admin page to manage all property types and locations used throughout the website. This replaces hardcoded values with database-driven settings.

## Admin Page

**URL:** `/admin/settings`

**Features:**
- Manage Property Types (PG, Hostel, Corporate PG, Studio, etc.)
- Manage Locations (Cities and States)
- Add, Edit, Delete property types and locations
- Activate/Deactivate items
- Set display order

## Backend API

### Property Types

- `GET /api/settings/property-types` - Get active property types (public)
- `GET /api/settings/property-types/all` - Get all property types (admin)
- `POST /api/settings/property-types` - Create property type (admin)
- `PUT /api/settings/property-types/:id` - Update property type (admin)
- `DELETE /api/settings/property-types/:id` - Delete property type (admin)

### Locations

- `GET /api/settings/locations` - Get active locations (public)
- `GET /api/settings/locations/all` - Get all locations (admin)
- `POST /api/settings/locations` - Create location (admin)
- `PUT /api/settings/locations/:id` - Update location (admin)
- `DELETE /api/settings/locations/:id` - Delete location (admin)

## Frontend Hooks

### usePropertyTypes

```javascript
import usePropertyTypes from '../hooks/usePropertyTypes';

const { propertyTypes, loading, getPropertyTypeLabel } = usePropertyTypes();
```

### useLocations

```javascript
import useLocations from '../hooks/useLocations';

const { locations, loading } = useLocations();
// locations.cities - array of cities
// locations.states - array of states
// locations.grouped - grouped by state
// locations.all - flat array
```

## Initial Setup

Run the seed script to populate initial data:

```bash
cd backend
node scripts/seedSettings.js
```

This will create:
- Property Types: PG, Hostel, Corporate PG, Studio, Apartment, House
- Locations: Mumbai, Bangalore, Hyderabad, Pune, Nanded, Gurgaon, Nashik, Satara, and more

## Files Created

**Backend:**
- `backend/models/PropertyType.js` - Property type model
- `backend/models/Location.js` - Location model
- `backend/routes/settings.js` - Settings API routes
- `backend/scripts/seedSettings.js` - Seed script

**Frontend:**
- `frontend/src/pages/Admin/AdminSettings.jsx` - Admin settings page
- `frontend/src/pages/Admin/AdminSettings.css` - Styles
- `frontend/src/hooks/usePropertyTypes.js` - Property types hook
- `frontend/src/hooks/useLocations.js` - Locations hook

## Next Steps

Update components to use hooks instead of hardcoded values:

1. `Home.jsx` - Short Stay modal dropdowns
2. `PostProperty.jsx` - Property type selection
3. `PostRequirement.jsx` - Property type and location dropdowns
4. `Properties.jsx` - Filter dropdowns
5. `AdminProperties.jsx` - Property type dropdown
6. Other components with hardcoded property types/locations

## Usage Example

```javascript
import usePropertyTypes from '../hooks/usePropertyTypes';
import useLocations from '../hooks/useLocations';

const MyComponent = () => {
  const { propertyTypes, loading: typesLoading } = usePropertyTypes();
  const { locations, loading: locsLoading } = useLocations();

  return (
    <select>
      {propertyTypes.map(type => (
        <option key={type.value} value={type.value}>
          {type.label}
        </option>
      ))}
    </select>
  );
};
```
