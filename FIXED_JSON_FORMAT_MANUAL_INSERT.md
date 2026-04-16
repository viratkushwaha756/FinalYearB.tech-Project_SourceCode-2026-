# ✅ Fixed JSON Format - For Manual MongoDB Insert

## 🎯 **Problem Fixed:**

**Error:** `E11000 duplicate key error collection: intellihost.properties index: propertyId_1 dup key: { propertyId: "PROP000001" }`

**Solution:** Each property must have a **unique `propertyId`**. Use sequential IDs: `PROP000001`, `PROP000002`, `PROP000003`, etc.

---

## 📋 **Complete JSON Format (Manual Insert):**

```json
{
  "propertyId": "PROP000001",
  "title": "Property Title",
  "propertyType": "pg",
  "description": "Property description here",
  "price": 12000,
  "location": {
    "address": "Street Address",
    "area": "Area Name",
    "city": "City Name",
    "state": "State Name",
    "pincode": "110029"
  },
  "accommodationFor": "female",
  "owner": "507f191e810c19729de860ea",
  "images": [
    {
      "url": "/uploads/property-image-1.jpg",
      "thumbnail": "/uploads/property-image-1.jpg",
      "alt": "Property image"
    },
    {
      "url": "/uploads/property-bedroom.jpg",
      "thumbnail": "/uploads/property-bedroom.jpg",
      "alt": "Bedroom image"
    }
  ],
  "rooms": [
    {
      "roomType": "Single Room",
      "price": 12000,
      "available": true,
      "capacity": 1,
      "amenities": ["WiFi", "AC", "Attached Bathroom"],
      "images": ["/uploads/room1.jpg"],
      "description": "Single room description"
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
    }
  ],
  "policies": [
    {
      "policy": "No smoking in rooms",
      "available": true
    }
  ],
  "priceRange": {
    "min": 12000,
    "max": 20000
  },
  "breakfast": {
    "included": false,
    "price": 50
  },
  "rating": {
    "average": 0,
    "count": 0
  },
  "isVerified": false,
  "isActive": true,
  "isPremium": false,
  "views": 0,
  "featured": false,
  "shortStayEnabled": false,
  "shortStayConfig": {
    "minHours": 1,
    "maxHours": 24,
    "slotSizeMinutes": 60,
    "hourlyRate": 50,
    "oneDayRate": 600
  }
}
```

---

## 🔢 **PropertyId Format:**

- **Format:** `PROP` + 6-digit zero-padded number
- **Examples:**
  - `PROP000001` ✅
  - `PROP000002` ✅
  - `PROP000010` ✅
  - `PROP000100` ✅
- **Each propertyId MUST be unique!**

---

## 📝 **Example: Insert Multiple Properties**

```javascript
use intellihost

// Property 1
db.properties.insertOne({
  "propertyId": "PROP000001",
  "title": "Property 1",
  "propertyType": "pg",
  "description": "Description 1",
  "price": 12000,
  "location": {
    "address": "Address 1",
    "area": "Area 1",
    "city": "City 1",
    "state": "State 1"
  },
  "accommodationFor": "female",
  "owner": ObjectId("507f191e810c19729de860ea"),
  "images": [
    {
      "url": "/uploads/image1.jpg",
      "thumbnail": "/uploads/image1.jpg",
      "alt": "Property image"
    }
  ],
  "priceRange": { "min": 12000 },
  "isActive": true
})

// Property 2 (DIFFERENT propertyId!)
db.properties.insertOne({
  "propertyId": "PROP000002",  // ← Changed!
  "title": "Property 2",
  "propertyType": "hostel",
  "description": "Description 2",
  "price": 7000,
  "location": {
    "address": "Address 2",
    "area": "Area 2",
    "city": "City 2",
    "state": "State 2"
  },
  "accommodationFor": "male",
  "owner": ObjectId("507f191e810c19729de860ea"),
  "images": [
    {
      "url": "/uploads/image2.jpg",
      "thumbnail": "/uploads/image2.jpg",
      "alt": "Property image"
    }
  ],
  "priceRange": { "min": 7000 },
  "isActive": true
})

// Property 3 (DIFFERENT propertyId!)
db.properties.insertOne({
  "propertyId": "PROP000003",  // ← Changed!
  "title": "Property 3",
  "propertyType": "pg",
  "description": "Description 3",
  "price": 10000,
  "location": {
    "address": "Address 3",
    "area": "Area 3",
    "city": "City 3",
    "state": "State 3"
  },
  "accommodationFor": "both",
  "owner": ObjectId("507f191e810c19729de860ea"),
  "images": [
    {
      "url": "/uploads/image3.jpg",
      "thumbnail": "/uploads/image3.jpg",
      "alt": "Property image"
    }
  ],
  "priceRange": { "min": 10000 },
  "isActive": true
})
```

---

## 🔍 **Find Next Available PropertyId:**

Before inserting, run this to find the highest existing `propertyId`:

```javascript
use intellihost

// Method 1: Simple query
db.properties.find({}, { propertyId: 1 }).sort({ propertyId: -1 }).limit(1)

// Method 2: Get max number
db.properties.aggregate([
  {
    $match: {
      propertyId: { $regex: /^PROP\d+$/ }
    }
  },
  {
    $project: {
      propertyId: 1,
      number: {
        $toInt: {
          $substr: ["$propertyId", 4, -1]
        }
      }
    }
  },
  {
    $sort: { number: -1 }
  },
  {
    $limit: 1
  }
])
```

**Example result:**
```json
{ "_id": ObjectId("..."), "propertyId": "PROP000015" }
```

**Next propertyId:** `PROP000016`

---

## ⚠️ **Important Notes:**

1. ✅ **Each `propertyId` must be unique** - Don't reuse the same ID
2. ✅ **Don't include `slug` field** - It will be auto-generated
3. ✅ **Use valid `owner` ObjectId** - Find owner IDs: `db.users.find({}, { _id: 1 })`
4. ✅ **Set `isActive: true`** - To show property on homepage
5. ✅ **Use sequential IDs** - `PROP000001`, `PROP000002`, `PROP000003`, etc.

---

## 📚 **Related Files:**

- `MONGODB_MANUAL_INSERT_GUIDE.md` - Complete guide for manual insertion
- `MONGODB_MANUAL_INSERT_JSON_EXAMPLES.json` - Multiple property examples
- `property-example.json` - Single property example
- `property-minimal-example.json` - Minimal example

---

## ✅ **Summary:**

**Problem:** Duplicate `propertyId` error  
**Solution:** Use unique sequential `propertyId` values (`PROP000001`, `PROP000002`, etc.)  
**When using admin dashboard:** `propertyId` will be auto-generated (no need to set it manually)

---

**Last Updated:** $(date)  
**Database:** intellihost  
**Collection:** properties
