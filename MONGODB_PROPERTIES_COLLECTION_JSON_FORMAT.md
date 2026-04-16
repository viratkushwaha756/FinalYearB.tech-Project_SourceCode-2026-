# MongoDB Properties Collection - Complete JSON Format

**Database:** `intellihost`  
**Collection:** `properties`  
**Connection:** `localhost:27017`

---

## 📋 Complete JSON Document Structure

Use this JSON format when inserting/updating property documents directly in MongoDB. All fields are compatible with the existing admin dashboard and home page UI.

```json
{
  "_id": "ObjectId('507f1f77bcf86cd799439011')",
  "propertyId": "PROP000001",
  "title": "Luxury PG for Girls in South Delhi",
  "slug": "luxury-pg-for-girls-in-south-delhi",
  "propertyType": "pg",
  "description": "Beautiful PG with AC, WiFi, and food services. Located near metro station.",
  "price": 12000,
  "location": {
    "address": "123, Safdarjung Enclave, South Delhi",
    "area": "Safdarjung Enclave",
    "city": "Delhi",
    "state": "Delhi",
    "pincode": "110029",
    "coordinates": {
      "latitude": 28.5355,
      "longitude": 77.2120
    }
  },
  "owner": "ObjectId('507f191e810c19729de860ea')",
  "images": [
    {
      "url": "/uploads/property1-main.jpg",
      "thumbnail": "/uploads/property1-thumb.jpg",
      "alt": "Property main image"
    },
    {
      "url": "/uploads/property1-bedroom.jpg",
      "thumbnail": "/uploads/property1-bedroom-thumb.jpg",
      "alt": "Bedroom image"
    },
    {
      "url": "/uploads/property1-kitchen.jpg",
      "thumbnail": "/uploads/property1-kitchen-thumb.jpg",
      "alt": "Kitchen image"
    }
  ],
  "accommodationFor": "female",
  "rooms": [
    {
      "roomType": "Single Room",
      "price": 12000,
      "available": true,
      "capacity": 1,
      "amenities": ["WiFi", "AC", "Attached Bathroom"],
      "images": ["/uploads/room1.jpg"],
      "description": "Spacious single room with attached bathroom"
    },
    {
      "roomType": "Double Room",
      "price": 20000,
      "available": true,
      "capacity": 2,
      "amenities": ["WiFi", "AC", "Attached Bathroom"],
      "images": ["/uploads/room2.jpg"],
      "description": "Comfortable double sharing room"
    }
  ],
  "amenities": [
    {
      "name": "WiFi",
      "available": true,
      "icon": "fa-wifi"
    },
    {
      "name": "AC",
      "available": true,
      "icon": "fa-snowflake"
    },
    {
      "name": "Food",
      "available": true,
      "icon": "fa-utensils"
    },
    {
      "name": "Laundry",
      "available": true,
      "icon": "fa-tshirt"
    },
    {
      "name": "Security",
      "available": true,
      "icon": "fa-shield-alt"
    },
    {
      "name": "Parking",
      "available": true,
      "icon": "fa-parking"
    }
  ],
  "policies": [
    {
      "policy": "No smoking in rooms",
      "available": true
    },
    {
      "policy": "No pets allowed",
      "available": true
    },
    {
      "policy": "Visitors allowed till 10 PM",
      "available": true
    },
    {
      "policy": "Maintain cleanliness",
      "available": true
    }
  ],
  "reviews": [],
  "priceRange": {
    "min": 12000,
    "max": 20000
  },
  "breakfast": {
    "included": false,
    "price": 50
  },
  "rating": {
    "average": 4.5,
    "count": 12
  },
  "isVerified": true,
  "isActive": true,
  "isPremium": false,
  "views": 150,
  "featured": true,
  "shortStayEnabled": false,
  "shortStayConfig": {
    "minHours": 1,
    "maxHours": 24,
    "slotSizeMinutes": 60,
    "hourlyRate": 50,
    "oneDayRate": 600
  },
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:30:00.000Z"
}
```

---

## 📝 Field Descriptions & Requirements

### **Required Fields** (Must be provided)

| Field Name | Type | Example | Description |
|------------|------|---------|-------------|
| `propertyId` | String | `"PROP000001"` | Unique property identifier (auto-generated if not provided) |
| `title` | String | `"Luxury PG for Girls"` | Property title |
| `propertyType` | String | `"pg"` | Type: `pg`, `hostel`, `corporate_pg`, `studio`, `apartment`, `house` |
| `description` | String | `"Beautiful PG..."` | Property description |
| `price` | Number | `12000` | Base price (required, default: 0) |
| `location.address` | String | `"123, Safdarjung Enclave"` | Street address |
| `location.area` | String | `"Safdarjung Enclave"` | Area/neighborhood |
| `location.city` | String | `"Delhi"` | City name |
| `location.state` | String | `"Delhi"` | State name |
| `accommodationFor` | String | `"female"` | Enum: `"male"`, `"female"`, `"both"` |
| `owner` | ObjectId | `ObjectId('...')` | Reference to User document (required) |
| `priceRange.min` | Number | `12000` | Minimum price (required, default: 0) |

### **Optional Fields** (Can be omitted, defaults will be applied)

| Field Name | Type | Default | Description |
|------------|------|---------|-------------|
| `slug` | String | Auto-generated | URL-friendly slug (auto from title) |
| `location.pincode` | String | `null` | Postal code |
| `location.coordinates.latitude` | Number | `null` | GPS latitude |
| `location.coordinates.longitude` | Number | `null` | GPS longitude |
| `images` | Array | `[]` | Array of image objects |
| `rooms` | Array | `[]` | Array of room objects |
| `amenities` | Array | `[]` | Array of amenity objects |
| `policies` | Array | `[]` | Array of policy objects |
| `reviews` | Array | `[]` | Array of Review ObjectIds |
| `priceRange.max` | Number | `0` | Maximum price |
| `breakfast.included` | Boolean | `false` | Breakfast included |
| `breakfast.price` | Number | `null` | Breakfast price if not included |
| `rating.average` | Number | `0` | Average rating (0-5) |
| `rating.count` | Number | `0` | Number of ratings |
| `isVerified` | Boolean | `false` | Verification status |
| `isActive` | Boolean | `true` | **IMPORTANT:** Set to `false` to hide from home page |
| `isPremium` | Boolean | `false` | Premium listing flag |
| `views` | Number | `0` | View count |
| `featured` | Boolean | `false` | Featured property flag |
| `shortStayEnabled` | Boolean | `false` | Short-stay booking enabled |
| `shortStayConfig` | Object | See defaults below | Short-stay configuration |
| `createdAt` | Date | Auto | Creation timestamp |
| `updatedAt` | Date | Auto | Update timestamp |

---

## 🖼️ Image Field Structure

```json
"images": [
  {
    "url": "/uploads/property-image-1.jpg",
    "thumbnail": "/uploads/property-image-1-thumb.jpg",
    "alt": "Property bedroom image"
  },
  {
    "url": "/uploads/property-image-2.jpg",
    "thumbnail": "/uploads/property-image-2-thumb.jpg",
    "alt": "Property kitchen image"
  }
]
```

**Note:** 
- Use `/uploads/` prefix for backend-served images
- Use `/images/` prefix for frontend public folder images
- Both `url` and `thumbnail` are optional, but at least one should be provided
- Images are displayed in carousel on PropertyDetail page

---

## 🏠 Room Field Structure

```json
"rooms": [
  {
    "roomType": "Single Room",
    "price": 12000,
    "available": true,
    "capacity": 1,
    "amenities": ["WiFi", "AC", "Attached Bathroom"],
    "images": ["/uploads/room1.jpg", "/uploads/room2.jpg"],
    "description": "Spacious single room with attached bathroom"
  }
]
```

**Note:**
- If `rooms` array is empty, booking form will show default room option
- `price` is required for each room
- `available` defaults to `true`

---

## ⚙️ Amenities Field Structure

```json
"amenities": [
  {
    "name": "WiFi",
    "available": true,
    "icon": "fa-wifi"
  },
  {
    "name": "AC",
    "available": true,
    "icon": "fa-snowflake"
  }
]
```

**Common Amenity Names:**
- WiFi, AC, Food, Laundry, Security, Parking, Gym, Study Room, Library, Common Room, CCTV, Power Backup, Housekeeping, Medical Facility, etc.

---

## 📋 Policies Field Structure

```json
"policies": [
  {
    "policy": "No smoking in rooms",
    "available": true
  },
  {
    "policy": "No pets allowed",
    "available": true
  }
]
```

---

## 💰 Short Stay Configuration

```json
"shortStayConfig": {
  "minHours": 1,
  "maxHours": 24,
  "slotSizeMinutes": 60,
  "hourlyRate": 50,
  "oneDayRate": 600
}
```

**Defaults:**
- `minHours`: 1
- `maxHours`: 24
- `slotSizeMinutes`: 60
- `hourlyRate`: 50
- `oneDayRate`: 600

---

## 📊 Example: Minimal Required Document

```json
{
  "propertyId": "PROP000001",
  "title": "Girls Hostel Jaipur",
  "propertyType": "hostel",
  "description": "Safe hostel for girls.",
  "price": 7000,
  "location": {
    "address": "Malviya Nagar",
    "area": "Malviya Nagar",
    "city": "Jaipur",
    "state": "Rajasthan"
  },
  "accommodationFor": "female",
  "owner": "ObjectId('507f191e810c19729de860ea')",
  "priceRange": {
    "min": 7000,
    "max": 8500
  },
  "isActive": true,
  "featured": false
}
```

---

## 📊 Example: Complete Document with All Fields

```json
{
  "propertyId": "PROP000002",
  "title": "Corporate PG for Professionals",
  "slug": "corporate-pg-for-professionals",
  "propertyType": "corporate_pg",
  "description": "Premium corporate PG with modern amenities including high-speed WiFi, AC rooms, daily housekeeping, and 24/7 security. Perfect for working professionals.",
  "price": 15000,
  "location": {
    "address": "Sector 62, Noida",
    "area": "Sector 62",
    "city": "Noida",
    "state": "Uttar Pradesh",
    "pincode": "201309",
    "coordinates": {
      "latitude": 28.6139,
      "longitude": 77.2090
    }
  },
  "owner": "ObjectId('507f191e810c19729de860ea')",
  "images": [
    {
      "url": "/uploads/corporate-pg-main.jpg",
      "thumbnail": "/uploads/corporate-pg-main-thumb.jpg",
      "alt": "Corporate PG main image"
    },
    {
      "url": "/uploads/corporate-pg-bedroom.jpg",
      "thumbnail": "/uploads/corporate-pg-bedroom-thumb.jpg",
      "alt": "Bedroom image"
    },
    {
      "url": "/uploads/corporate-pg-common.jpg",
      "thumbnail": "/uploads/corporate-pg-common-thumb.jpg",
      "alt": "Common area image"
    }
  ],
  "accommodationFor": "both",
  "rooms": [
    {
      "roomType": "Single Occupancy",
      "price": 15000,
      "available": true,
      "capacity": 1,
      "amenities": ["WiFi", "AC", "Attached Bathroom", "Work Desk"],
      "images": ["/uploads/room-single.jpg"],
      "description": "Single occupancy room with work desk"
    },
    {
      "roomType": "Double Occupancy",
      "price": 25000,
      "available": true,
      "capacity": 2,
      "amenities": ["WiFi", "AC", "Attached Bathroom"],
      "images": ["/uploads/room-double.jpg"],
      "description": "Double sharing room"
    }
  ],
  "amenities": [
    {
      "name": "WiFi",
      "available": true,
      "icon": "fa-wifi"
    },
    {
      "name": "AC",
      "available": true,
      "icon": "fa-snowflake"
    },
    {
      "name": "Food",
      "available": true,
      "icon": "fa-utensils"
    },
    {
      "name": "Housekeeping",
      "available": true,
      "icon": "fa-broom"
    },
    {
      "name": "Security",
      "available": true,
      "icon": "fa-shield-alt"
    },
    {
      "name": "Parking",
      "available": true,
      "icon": "fa-parking"
    },
    {
      "name": "Gym",
      "available": true,
      "icon": "fa-dumbbell"
    }
  ],
  "policies": [
    {
      "policy": "No smoking in rooms",
      "available": true
    },
    {
      "policy": "No pets allowed",
      "available": true
    },
    {
      "policy": "Visitors allowed till 10 PM",
      "available": true
    },
    {
      "policy": "Maintain cleanliness",
      "available": true
    },
    {
      "policy": "Study room timings: 6 AM - 11 PM",
      "available": true
    }
  ],
  "reviews": [],
  "priceRange": {
    "min": 15000,
    "max": 25000
  },
  "breakfast": {
    "included": true,
    "price": 0
  },
  "rating": {
    "average": 4.8,
    "count": 25
  },
  "isVerified": true,
  "isActive": true,
  "isPremium": true,
  "views": 350,
  "featured": true,
  "shortStayEnabled": true,
  "shortStayConfig": {
    "minHours": 1,
    "maxHours": 24,
    "slotSizeMinutes": 60,
    "hourlyRate": 75,
    "oneDayRate": 800
  },
  "createdAt": "2024-01-20T08:00:00.000Z",
  "updatedAt": "2024-01-20T08:00:00.000Z"
}
```

---

## 🔑 Important Notes

### 1. **Owner Field**
- Must be a valid MongoDB ObjectId referencing a User document
- Example: `"owner": ObjectId('507f191e810c19729de860ea')`
- You can find user IDs from the `users` collection

### 2. **Property ID**
- Auto-generated if not provided (format: `PROP000001`, `PROP000002`, etc.)
- Must be unique
- Can be manually set if needed

### 3. **Images**
- Store image paths relative to backend uploads folder
- Format: `"/uploads/filename.jpg"`
- Frontend will automatically prepend backend URL (`http://localhost:5000`)
- For public images: `"/images/filename.jpg"`

### 4. **isActive Field**
- **CRITICAL:** Set to `true` for property to appear on home page and admin dashboard
- Set to `false` to hide property (soft delete)
- Deleted properties (hard delete) are completely removed from MongoDB

### 5. **Property Types**
Valid values (lowercase):
- `"pg"` - Paying Guest
- `"hostel"` - Hostel
- `"corporate_pg"` - Corporate PG
- `"studio"` - Studio Apartment
- `"apartment"` - Apartment
- `"house"` - House
- Any custom type (no enum restriction)

### 6. **Accommodation For**
Must be one of:
- `"male"`
- `"female"`
- `"both"`

---

## 📥 MongoDB Insert Commands

### Insert Single Property:
```javascript
db.properties.insertOne({
  "propertyId": "PROP000003",
  "title": "Studio Apartment in Mumbai",
  "propertyType": "studio",
  "description": "Fully furnished studio apartment near Andheri metro station.",
  "price": 18000,
  "location": {
    "address": "Andheri West, Near Metro Station",
    "area": "Andheri West",
    "city": "Mumbai",
    "state": "Maharashtra",
    "pincode": "400053"
  },
  "accommodationFor": "both",
  "owner": ObjectId("507f191e810c19729de860ea"),
  "images": [
    {
      "url": "/uploads/studio-main.jpg",
      "thumbnail": "/uploads/studio-main-thumb.jpg",
      "alt": "Studio apartment main image"
    }
  ],
  "amenities": [
    { "name": "WiFi", "available": true, "icon": "fa-wifi" },
    { "name": "AC", "available": true, "icon": "fa-snowflake" },
    { "name": "Kitchen", "available": true, "icon": "fa-utensils" }
  ],
  "priceRange": {
    "min": 18000,
    "max": 20000
  },
  "isActive": true,
  "featured": true
})
```

### Insert Multiple Properties:
```javascript
db.properties.insertMany([
  {
    "propertyId": "PROP000004",
    "title": "Boys PG in Bangalore",
    "propertyType": "pg",
    "description": "Affordable PG for boys near IT park.",
    "price": 9000,
    "location": {
      "address": "Koramangala, Near Forum Mall",
      "area": "Koramangala",
      "city": "Bangalore",
      "state": "Karnataka"
    },
    "accommodationFor": "male",
    "owner": ObjectId("507f191e810c19729de860ea"),
    "priceRange": { "min": 9000, "max": 12000 },
    "isActive": true
  },
  {
    "propertyId": "PROP000005",
    "title": "Girls Hostel in Pune",
    "propertyType": "hostel",
    "description": "Safe and secure girls hostel.",
    "price": 6000,
    "location": {
      "address": "Near FC Road, Shivajinagar",
      "area": "Shivajinagar",
      "city": "Pune",
      "state": "Maharashtra"
    },
    "accommodationFor": "female",
    "owner": ObjectId("507f191e810c19729de860ea"),
    "priceRange": { "min": 6000, "max": 8000 },
    "isActive": true
  }
])
```

---

## 🔍 Query Examples

### Find All Active Properties:
```javascript
db.properties.find({ "isActive": true })
```

### Find Properties by City:
```javascript
db.properties.find({ "location.city": "Delhi", "isActive": true })
```

### Find Properties by Type:
```javascript
db.properties.find({ "propertyType": "pg", "isActive": true })
```

### Find Featured Properties:
```javascript
db.properties.find({ "featured": true, "isActive": true })
```

---

## ✅ Validation Checklist

Before inserting, ensure:
- [ ] `propertyId` is unique (or let it auto-generate)
- [ ] `title` is provided
- [ ] `propertyType` is lowercase string
- [ ] `description` is provided
- [ ] `price` is a number (required)
- [ ] `location.address`, `location.area`, `location.city`, `location.state` are provided
- [ ] `accommodationFor` is one of: `"male"`, `"female"`, `"both"`
- [ ] `owner` is a valid ObjectId from `users` collection
- [ ] `priceRange.min` is provided (or will default to `price`)
- [ ] `isActive` is set to `true` (if you want it visible)

---

**Last Updated:** $(date)  
**Database:** intellihost  
**Collection:** properties  
**Connection:** localhost:27017
