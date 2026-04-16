# 🖼️ Image Field - Quick Reference

## ✅ **YES, Images ARE Stored in MongoDB!**

The `images` field **IS part of the Property schema** and **IS stored in MongoDB**.

---

## 📋 **Complete JSON Format WITH Images:**

```json
{
  "propertyId": "PROP000001",
  "title": "Property Title",
  "propertyType": "pg",
  "description": "Description...",
  "price": 12000,
  "location": {
    "address": "Street Address",
    "area": "Area Name",
    "city": "City Name",
    "state": "State Name"
  },
  "accommodationFor": "female",
  "owner": "ObjectId('...')",
  
  "images": [
    {
      "url": "/uploads/property-image-1.jpg",
      "thumbnail": "/uploads/property-image-1-thumb.jpg",
      "alt": "Property main image"
    },
    {
      "url": "/uploads/property-bedroom.jpg",
      "thumbnail": "/uploads/property-bedroom-thumb.jpg",
      "alt": "Bedroom image"
    }
  ],
  
  "priceRange": {
    "min": 12000
  },
  "isActive": true
}
```

---

## 🔄 **How Images Work:**

### **1. Admin Uploads Images:**
- Admin selects images in dashboard
- Images uploaded to `backend/uploads/` folder (filesystem)
- Image paths saved to MongoDB `images` array

### **2. Storage:**
- **Physical files:** `backend/uploads/images-1234567890.jpg` (filesystem)
- **Paths in MongoDB:** `"/uploads/images-1234567890.jpg"` (database)

### **3. Display on Homepage:**
- Homepage fetches properties from MongoDB
- Gets `property.images` array from MongoDB
- Converts paths to full URLs: `http://localhost:5000/uploads/images-1234567890.jpg`
- Displays images on homepage

---

## 📝 **Images Field Structure:**

```json
"images": [
  {
    "url": "/uploads/filename.jpg",        // Full image path
    "thumbnail": "/uploads/filename.jpg",  // Thumbnail path (can be same or different)
    "alt": "Image description"             // Alt text for accessibility
  }
]
```

---

## 🎯 **Key Points:**

✅ **Images field exists** in MongoDB `properties` collection  
✅ **Physical files** stored in `backend/uploads/` folder  
✅ **Image paths** stored in MongoDB `images` array  
✅ **Homepage displays** images from MongoDB `images` field  
✅ **Backend serves** images via `/uploads` route  

---

## 📚 **See Also:**

- `IMAGE_STORAGE_EXPLANATION.md` - Complete detailed explanation
- `MONGODB_PROPERTIES_COLLECTION_JSON_FORMAT.md` - Full JSON format guide
- `property-example.json` - Complete example with images
- `property-minimal-example.json` - Minimal example with images
