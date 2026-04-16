# Hardcoded Property Types & Locations - Complete List

## Files with Hardcoded Property Types

### 1. `frontend/src/pages/Home/Home.jsx`
- **Lines 879-881**: Property type dropdown (`pg`, `hostel`, `other`)
- **Lines 407-410**: Search form property type dropdown
- **Action**: Update to use `usePropertyTypes()` hook

### 2. `frontend/src/pages/Partner/PostProperty.jsx`
- **Lines 45-49**: Property types array
- **Action**: Update to use `usePropertyTypes()` hook

### 3. `frontend/src/pages/PostRequirement/PostRequirement.jsx`
- **Lines 36-41**: Property types array
- **Action**: Update to use `usePropertyTypes()` hook

### 4. `frontend/src/pages/Properties/Properties.jsx`
- **Lines 457-492**: Property type filter checkboxes
- **Action**: Update to use `usePropertyTypes()` hook

### 5. `frontend/src/pages/Admin/AdminProperties.jsx`
- **Lines 160-163, 298-301**: Property type dropdown options
- **Action**: Update to use `usePropertyTypes()` hook

### 6. `frontend/src/pages/User/FavoriteProperties.jsx`
- **Lines 10-13**: Property type filter array
- **Action**: Update to use `usePropertyTypes()` hook

### 7. `frontend/src/components/PropertyCard/PropertyCard.jsx`
- **Lines 86-92**: Property type formatting function
- **Action**: Update to use `getPropertyTypeLabel()` from hook

## Files with Hardcoded Locations

### 1. `frontend/src/pages/Home/Home.jsx`
- **Lines 95-208**: Hardcoded properties array with locations
- **Lines 893-895**: Location dropdown extracts from hardcoded array
- **Action**: Update to use `useLocations()` hook and fetch from backend

### 2. `frontend/src/pages/PostRequirement/PostRequirement.jsx`
- **Lines 75-76**: Hardcoded cities array
- **Action**: Update to use `useLocations()` hook

### 3. `frontend/src/pages/PropertyDetail/PropertyDetail.jsx`
- **Line 227**: Hardcoded cities array
- **Action**: Update to use `useLocations()` hook

### 4. `frontend/src/pages/Properties/Properties.jsx`
- **Lines 33-229**: Hardcoded properties with locations
- **Action**: Update to fetch from backend API

### 5. `frontend/src/pages/Admin/AdminProperties.jsx`
- **Location dropdown**: Currently uses properties array
- **Action**: Already updated to use `useLocations()` hook

## Priority Update Order

### High Priority (User-facing):
1. ✅ `AdminProperties.jsx` - Already updated
2. `Home.jsx` - Short Stay modal dropdowns
3. `PostProperty.jsx` - Property type selection
4. `PostRequirement.jsx` - Property type and location dropdowns
5. `Properties.jsx` - Filter dropdowns

### Medium Priority:
6. `FavoriteProperties.jsx` - Filter tabs
7. `PropertyCard.jsx` - Type formatting

### Low Priority (Can keep hardcoded for now):
8. `PropertyDetail.jsx` - Demo data
9. `Properties.jsx` - Demo properties array (if using backend API)

## How to Update Each File

### Example: Update Home.jsx Short Stay Modal

**Before:**
```javascript
<select name="propertyType" value={shortStayDialog.propertyType}>
  <option value="pg">PG</option>
  <option value="hostel">Hostel</option>
  <option value="other">Other</option>
</select>
```

**After:**
```javascript
import usePropertyTypes from '../../hooks/usePropertyTypes';
import useLocations from '../../hooks/useLocations';

const { propertyTypes } = usePropertyTypes();
const { locations } = useLocations();

<select name="propertyType" value={shortStayDialog.propertyType}>
  <option value="">All Types</option>
  {propertyTypes.map(type => (
    <option key={type.value} value={type.value}>{type.label}</option>
  ))}
</select>

<select name="location" value={shortStayDialog.location}>
  <option value="">All locations</option>
  {locations.cities.map(city => (
    <option key={city} value={city}>{city}</option>
  ))}
</select>
```

## Testing Checklist

After updating each file:
- [ ] Property type dropdown shows all types from database
- [ ] Location dropdown shows all cities from database
- [ ] Adding new property type in admin appears in dropdowns
- [ ] Adding new location in admin appears in dropdowns
- [ ] Filtering/searching works with dynamic data
- [ ] No console errors

## Summary

**Total Files to Update:** ~9 files
**Estimated Time:** 2-3 hours
**Impact:** All property types and locations will be manageable from one admin page
