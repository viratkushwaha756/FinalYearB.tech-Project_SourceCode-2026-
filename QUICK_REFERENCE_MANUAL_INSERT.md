# ⚡ Quick Reference - Manual MongoDB Insert

## 🎯 **The Problem:**

**Error:** `E11000 duplicate key error collection: intellihost.properties index: propertyId_1 dup key: { propertyId: "PROP000001" }`

**Cause:** You're using the same `propertyId` for multiple properties.

**Solution:** Each property must have a **unique `propertyId`**.

---

## ✅ **Quick Fix:**

### **Step 1: Find Next PropertyId**

```javascript
use intellihost
db.properties.find({}, { propertyId: 1 }).sort({ propertyId: -1 }).limit(1)
```

**Result:** `{ "propertyId": "PROP000015" }`  
**Next ID:** `PROP000016`

### **Step 2: Insert with Unique PropertyId**

```json
{
  "propertyId": "PROP000016",  // ← Must be unique!
  "title": "Property Title",
  "propertyType": "pg",
  "description": "Description",
  "price": 12000,
  "location": {
    "address": "Street",
    "area": "Area",
    "city": "City",
    "state": "State"
  },
  "accommodationFor": "female",
  "owner": "507f191e810c19729de860ea",
  "images": [
    {
      "url": "/uploads/image.jpg",
      "thumbnail": "/uploads/image.jpg",
      "alt": "Property image"
    }
  ],
  "priceRange": { "min": 12000 },
  "isActive": true
}
```

---

## 📋 **PropertyId Rules:**

✅ **Format:** `PROP` + 6-digit number  
✅ **Examples:** `PROP000001`, `PROP000002`, `PROP000010`  
✅ **Must be unique** - No duplicates!  
✅ **Sequential:** Use `PROP000016`, `PROP000017`, `PROP000018`, etc.

---

## ⚠️ **Don't Include:**

❌ **`slug` field** - Auto-generated from `title`  
❌ **Same `propertyId`** - Each property needs unique ID

---

## 📝 **Insert Multiple Properties:**

```javascript
// Property 1
db.properties.insertOne({ "propertyId": "PROP000016", ... })

// Property 2 (DIFFERENT ID!)
db.properties.insertOne({ "propertyId": "PROP000017", ... })

// Property 3 (DIFFERENT ID!)
db.properties.insertOne({ "propertyId": "PROP000018", ... })
```

---

## 🎯 **When Using Admin Dashboard:**

✅ **Don't set `propertyId`** - It will be auto-generated  
✅ **Just fill the form** - Backend handles everything

---

**See `FIXED_JSON_FORMAT_MANUAL_INSERT.md` for complete examples!**
