# ✅ Schema Fix Summary - Duplicate Key Errors Resolved

## 🔧 **Fixed Schema:**

```javascript
const propertySchema = new mongoose.Schema({
  propertyId: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a property title'],
    trim: true
  },
  slug: {
    type: String,
    lowercase: true,
    trim: true,
    sparse: true,      // ✅ Allows multiple null/missing values
    index: false       // ✅ Partial unique index created manually
  },
  // ... other fields
});
```

---

## ✅ **Fixes Applied:**

### **1. Slug Field Fix:**

**Problem:** `E11000 duplicate key error collection: intellihost.properties index: slug_1 dup key: { slug: null }`

**Solution:**
- ✅ Removed `unique: true` from schema definition
- ✅ Added `sparse: true` to allow multiple null values
- ✅ Created **partial unique index** that only enforces uniqueness for string slugs
- ✅ Improved slug generation to ensure uniqueness (appends number if duplicate)

**Index:**
```javascript
propertySchema.index(
  { slug: 1 },
  { unique: true, partialFilterExpression: { slug: { $type: 'string' } } }
);
```

**Slug Generation:**
- Auto-generates from `title` if missing
- Ensures uniqueness by appending `-1`, `-2`, etc. if duplicate exists
- Handles null/missing slugs gracefully

---

### **2. PropertyId Field:**

**Already Correct:**
- ✅ `unique: true` - Ensures each property has unique ID
- ✅ `required: true` - Must be provided or auto-generated
- ✅ Auto-generation in pre-save hook if not provided

**Auto-Generation Logic:**
- Finds highest existing `propertyId` number
- Increments by 1
- Formats as `PROP000001`, `PROP000002`, etc.

---

## 📋 **Complete Fixed Schema:**

```javascript
const propertySchema = new mongoose.Schema({
  propertyId: {
    type: String,
    unique: true,
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a property title'],
    trim: true
  },
  slug: {
    type: String,
    lowercase: true,
    trim: true,
    sparse: true,      // ✅ FIX: Allows multiple null values
    index: false       // ✅ FIX: Partial index created manually
  },
  propertyType: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  // ... rest of fields
}, {
  timestamps: true,
  strictPopulate: false
});

// ✅ FIX: Partial unique index for slug (only enforces uniqueness for strings)
propertySchema.index(
  { slug: 1 },
  { unique: true, partialFilterExpression: { slug: { $type: 'string' } } }
);

// ✅ Slug generation with uniqueness check
propertySchema.pre('save', async function(next) {
  if ((this.isModified('title') || !this.slug) && this.title) {
    try {
      const baseSlug = this.title.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      
      let slug = baseSlug;
      let counter = 1;
      const Property = mongoose.model('Property');
      
      let existing = await Property.findOne({ 
        slug: slug,
        _id: { $ne: this._id }
      });
      
      while (existing) {
        slug = `${baseSlug}-${counter}`;
        existing = await Property.findOne({ 
          slug: slug,
          _id: { $ne: this._id }
        });
        counter++;
      }
      
      this.slug = slug;
    } catch (error) {
      const baseSlug = this.title.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      this.slug = baseSlug || `property-${Date.now()}`;
    }
  }
  next();
});
```

---

## 🔧 **MongoDB Index Update Required:**

After updating the code, you need to update the MongoDB index:

```javascript
use intellihost

// Drop old slug index (if exists)
try {
  db.properties.dropIndex("slug_1");
} catch(e) {
  print("Index may not exist:", e.message);
}

// Create new partial unique index
db.properties.createIndex(
  { slug: 1 },
  { unique: true, partialFilterExpression: { slug: { $type: "string" } } }
);
```

---

## ✅ **What's Fixed:**

1. ✅ **Slug duplicate key on null** - Resolved with partial index
2. ✅ **Slug uniqueness** - Auto-generates unique slugs
3. ✅ **PropertyId uniqueness** - Already enforced correctly
4. ✅ **PropertyId auto-generation** - Works correctly

---

## 🎯 **Result:**

- ✅ No more duplicate key errors on `slug: null`
- ✅ Slugs are automatically unique
- ✅ PropertyIds remain unique
- ✅ Both fields auto-generate if not provided

---

**Last Updated:** $(date)  
**File:** `backend/models/Property.js`
