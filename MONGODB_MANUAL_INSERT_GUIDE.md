# 📝 MongoDB Manual Insert Guide - PropertyId Management

## 🎯 **Problem Solved:**

When inserting properties **directly into MongoDB**, you must use **unique `propertyId` values**. Each property must have a different `propertyId` (e.g., `PROP000001`, `PROP000002`, `PROP000003`, etc.).

---

## 🔍 **Step 1: Find Next Available PropertyId**

Before inserting, run this in **MongoDB shell** to find the highest existing `propertyId`:

```javascript
use intellihost

// Find the highest propertyId number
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

**Or use this simpler query:**

```javascript
// Get all propertyIds and find the max
db.properties.find({}, { propertyId: 1 }).sort({ propertyId: -1 }).limit(1)
```

**Example result:**
```json
{ "_id": ObjectId("..."), "propertyId": "PROP000015" }
```

**Next propertyId would be:** `PROP000016`

---

## 📋 **Step 2: Insert Properties with Sequential PropertyIds**

### **Example: Insert 3 Properties**

```javascript
use intellihost

// Property 1
db.properties.insertOne({
  "propertyId": "PROP000016",
  "title": "Luxury PG for Girls in Delhi",
  "propertyType": "pg",
  "description": "Beautiful PG with AC, WiFi, and food services.",
  "price": 12000,
  "location": {
    "address": "123, Safdarjung Enclave",
    "area": "Safdarjung Enclave",
    "city": "Delhi",
    "state": "Delhi"
  },
  "accommodationFor": "female",
  "owner": ObjectId("507f191e810c19729de860ea"),
  "images": [
    {
      "url": "/uploads/property1.jpg",
      "thumbnail": "/uploads/property1.jpg",
      "alt": "Property image"
    }
  ],
  "priceRange": {
    "min": 12000,
    "max": 20000
  },
  "isActive": true,
  "featured": false
})

// Property 2
db.properties.insertOne({
  "propertyId": "PROP000017",
  "title": "Boys Hostel in Jaipur",
  "propertyType": "hostel",
  "description": "Safe and affordable hostel accommodation.",
  "price": 7000,
  "location": {
    "address": "Malviya Nagar",
    "area": "Malviya Nagar",
    "city": "Jaipur",
    "state": "Rajasthan"
  },
  "accommodationFor": "male",
  "owner": ObjectId("507f191e810c19729de860ea"),
  "images": [
    {
      "url": "/uploads/hostel1.jpg",
      "thumbnail": "/uploads/hostel1.jpg",
      "alt": "Hostel image"
    }
  ],
  "priceRange": {
    "min": 7000,
    "max": 8500
  },
  "isActive": true,
  "featured": false
})

// Property 3
db.properties.insertOne({
  "propertyId": "PROP000018",
  "title": "Corporate PG in Noida",
  "propertyType": "corporate_pg",
  "description": "Premium corporate PG for professionals.",
  "price": 15000,
  "location": {
    "address": "Sector 62",
    "area": "Sector 62",
    "city": "Noida",
    "state": "Uttar Pradesh"
  },
  "accommodationFor": "both",
  "owner": ObjectId("507f191e810c19729de860ea"),
  "images": [
    {
      "url": "/uploads/corporate1.jpg",
      "thumbnail": "/uploads/corporate1.jpg",
      "alt": "Corporate PG image"
    }
  ],
  "priceRange": {
    "min": 15000,
    "max": 20000
  },
  "isActive": true,
  "featured": false
})
```

---

## 📝 **Insert Multiple Properties at Once**

```javascript
use intellihost

db.properties.insertMany([
  {
    "propertyId": "PROP000016",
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
  },
  {
    "propertyId": "PROP000017",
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
  },
  {
    "propertyId": "PROP000018",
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
  }
])
```

---

## ⚠️ **Important Notes:**

### **1. PropertyId Format:**
- Format: `PROP` + 6-digit zero-padded number
- Examples: `PROP000001`, `PROP000002`, `PROP000010`, `PROP000100`
- **Each propertyId MUST be unique**

### **2. Owner Field:**
- Must be a valid MongoDB ObjectId
- Find owner IDs: `db.users.find({}, { _id: 1, name: 1, email: 1 })`
- Example: `ObjectId("507f191e810c19729de860ea")`

### **3. Slug Field:**
- **Do NOT include `slug` field** when inserting manually
- Slug will be auto-generated from `title` when you update via admin dashboard
- Or MongoDB will handle it via the pre-save hook

### **4. Images:**
- Use paths like `/uploads/filename.jpg`
- Make sure files exist in `backend/uploads/` folder
- Or use public images: `/images/p1.jpg`

---

## 🔧 **Quick Script: Generate Next PropertyId**

Save this as `get-next-propertyid.js`:

```javascript
// Connect to MongoDB
use intellihost

// Find max propertyId number
var maxProperty = db.properties.aggregate([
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
]).toArray();

var nextNumber = 1;
if (maxProperty.length > 0 && maxProperty[0].number) {
  nextNumber = maxProperty[0].number + 1;
}

var nextPropertyId = "PROP" + String(nextNumber).padStart(6, '0');
print("Next PropertyId: " + nextPropertyId);
```

**Run it:**
```bash
mongosh intellihost get-next-propertyid.js
```

---

## ✅ **Updated JSON Format (For Manual Insert)**

See `MONGODB_MANUAL_INSERT_JSON_EXAMPLES.json` for complete examples.

---

## 🎯 **Summary:**

1. ✅ **Find highest propertyId** before inserting
2. ✅ **Use sequential propertyIds**: `PROP000016`, `PROP000017`, `PROP000018`, etc.
3. ✅ **Each propertyId must be unique**
4. ✅ **Don't include `slug` field** (auto-generated)
5. ✅ **Use valid `owner` ObjectId**
6. ✅ **Set `isActive: true`** to show on homepage

---

**Last Updated:** $(date)  
**Database:** intellihost  
**Collection:** properties
