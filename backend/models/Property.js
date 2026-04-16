const mongoose = require('mongoose');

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
    trim: true
  },
  propertyType: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  
  // ✅ FIXED: Added default value and made it required
  price: {
    type: Number,
    required: true,
    default: 0
  },
  
  location: {
    address: {
      type: String,
      required: true
    },
    area: {
      type: String,
      required: true
    },
    city: {
      type: String,
      required: true
    },
    state: {
      type: String,
      required: true
    },
    pincode: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  images: [{
    url: String,
    thumbnail: String,
    alt: String
  }],
  
  accommodationFor: {
    type: String,
    enum: ['male', 'female', 'both'],
    required: true
  },
  
  rooms: [{
    roomType: String,
    price: {
      type: Number,
      required: true
    },
    available: {
      type: Boolean,
      default: true
    },
    capacity: Number,
    amenities: [String],
    images: [String],
    description: String
  }],
  
  amenities: [{
    name: String,
    available: {
      type: Boolean,
      default: true
    },
    icon: String
  }],
  
  policies: [{
    policy: String,
    available: {
      type: Boolean,
      default: true
    }
  }],
  
  reviews: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Review',
    default: []
  }],
  
  priceRange: {
    min: {
      type: Number,
      required: true,
      default: 0
    },
    max: {
      type: Number,
      default: 0
    }
  },
  
  breakfast: {
    included: {
      type: Boolean,
      default: false
    },
    price: Number
  },
  
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  
  isVerified: {
    type: Boolean,
    default: false
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  isPremium: {
    type: Boolean,
    default: false
  },
  
  views: {
    type: Number,
    default: 0
  },
  
  featured: {
    type: Boolean,
    default: false
  },

  // Optional short-stay / hourly configuration (additive, non-breaking)
  shortStayEnabled: {
    type: Boolean,
    default: false
  },
  shortStayConfig: {
    minHours: {
      type: Number,
      default: 1
    },
    maxHours: {
      type: Number,
      default: 24
    },
    slotSizeMinutes: {
      type: Number,
      default: 60
    },
    hourlyRate: {
      type: Number,
      default: 50 // used only if no explicit mapping
    },
    oneDayRate: {
      type: Number,
      default: 600
    }
  }
}, {
  timestamps: true,
  strictPopulate: false
});

// ===========================================
// ✅ MIDDLEWARE
// ===========================================

// Generate slug before saving
propertySchema.pre('save', async function(next) {
  if ((this.isModified('title') || !this.slug) && this.title) {
    try {
      const baseSlug = this.title.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      
      // Ensure slug is unique by appending number if needed
      let slug = baseSlug;
      let counter = 1;
      const Property = this.constructor; // Use constructor to avoid circular reference
      
      // Check if slug exists (only for string slugs, ignore null)
      let existing = await Property.findOne({ 
        slug: slug,
        _id: { $ne: this._id } // Exclude current document if updating
      });
      
      while (existing) {
        slug = `${baseSlug}-${counter}`;
        existing = await Property.findOne({ 
          slug: slug,
          _id: { $ne: this._id }
        });
        counter++;
        // Safety limit to prevent infinite loop
        if (counter > 100) {
          slug = `${baseSlug}-${Date.now()}`;
          break;
        }
      }
      
      this.slug = slug;
    } catch (error) {
      // Fallback: use base slug or generate from title + timestamp
      const baseSlug = this.title.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      this.slug = baseSlug || `property-${Date.now()}`;
    }
  }
  next();
});

// Generate property ID and set default prices
propertySchema.pre('save', async function(next) {
  try {
    // Generate property ID if not exists
    if (!this.propertyId) {
      const Property = mongoose.model('Property');
      const lastProperty = await Property.findOne({}, {}, { sort: { createdAt: -1 } });
      
      let nextNumber = 1;
      if (lastProperty && lastProperty.propertyId) {
        const match = lastProperty.propertyId.match(/PROP(\d+)/);
        if (match) {
          nextNumber = parseInt(match[1]) + 1;
        }
      }
      
      this.propertyId = `PROP${String(nextNumber).padStart(6, '0')}`;
    }
    
    // ✅ FIX: Set price if not provided
    if (!this.price || this.price === 0) {
      // Set default price based on property type
      switch(this.propertyType) {
        case 'pg':
          this.price = 12000;
          break;
        case 'hostel':
          this.price = 8000;
          break;
        case 'corporate_pg':
          this.price = 15000;
          break;
        case 'studio':
          this.price = 18000;
          break;
        case 'apartment':
          this.price = 25000;
          break;
        case 'house':
          this.price = 35000;
          break;
        default:
          this.price = 10000;
      }
    }
    
    // ✅ FIX: Set priceRange if not provided
    if (!this.priceRange || !this.priceRange.min || this.priceRange.min === 0) {
      this.priceRange = {
        min: this.price,
        max: this.price + 5000
      };
    }
    
    next();
  } catch (error) {
    console.error('Property pre-save error:', error);
    // Set fallback values
    if (!this.propertyId) {
      this.propertyId = `PROP${Date.now()}`;
    }
    if (!this.price || this.price === 0) {
      this.price = 10000;
    }
    if (!this.priceRange || !this.priceRange.min || this.priceRange.min === 0) {
      this.priceRange = {
        min: this.price,
        max: this.price + 5000
      };
    }
    next();
  }
});

// Update price and priceRange when rooms are updated
propertySchema.pre('save', function(next) {
  if (this.isModified('rooms') && this.rooms && this.rooms.length > 0) {
    const roomPrices = this.rooms.map(room => room.price).filter(price => price > 0);
    if (roomPrices.length > 0) {
      this.price = Math.min(...roomPrices);
      this.priceRange = {
        min: Math.min(...roomPrices),
        max: Math.max(...roomPrices)
      };
    }
  }
  next();
});

// ===========================================
// ✅ VIRTUALS
// ===========================================

// Virtual for formatted address
propertySchema.virtual('formattedAddress').get(function() {
  const loc = this.location;
  let address = '';
  if (loc.address) address += loc.address;
  if (loc.area) address += ', ' + loc.area;
  if (loc.city) address += ', ' + loc.city;
  if (loc.state) address += ', ' + loc.state;
  if (loc.pincode) address += ' - ' + loc.pincode;
  return address;
});

// Virtual for minimum price (compatibility)
propertySchema.virtual('minPrice').get(function() {
  return this.price || this.priceRange?.min || 0;
});

// Virtual for display price
propertySchema.virtual('displayPrice').get(function() {
  if (this.price) return this.price;
  if (this.priceRange && this.priceRange.min) return this.priceRange.min;
  if (this.rooms && this.rooms.length > 0) {
    const roomPrices = this.rooms.map(room => room.price).filter(p => p > 0);
    if (roomPrices.length > 0) return Math.min(...roomPrices);
  }
  return 0;
});

// Virtual for thumbnail image
propertySchema.virtual('thumbnail').get(function() {
  if (this.images && this.images.length > 0) {
    return this.images[0].thumbnail || this.images[0].url || '';
  }
  return '';
});

// Virtual for main image
propertySchema.virtual('mainImage').get(function() {
  if (this.images && this.images.length > 0) {
    return this.images[0].url || '';
  }
  return '';
});

// ===========================================
// ✅ METHODS
// ===========================================

// Method to increment views
propertySchema.methods.incrementViews = async function() {
  this.views += 1;
  await this.save();
};

// Method to update rating
propertySchema.methods.updateRating = async function(newRating) {
  const totalRating = this.rating.average * this.rating.count;
  this.rating.count += 1;
  this.rating.average = (totalRating + newRating) / this.rating.count;
  await this.save();
};

// Method to check availability
propertySchema.methods.isAvailable = function() {
  if (this.rooms && this.rooms.length > 0) {
    return this.rooms.some(room => room.available);
  }
  return this.isActive;
};

// ===========================================
// ✅ STATICS
// ===========================================

// Static method to find featured properties
propertySchema.statics.findFeatured = function(limit = 6) {
  return this.find({ featured: true, isActive: true })
    .populate('owner', 'name email phone')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to find latest properties
propertySchema.statics.findLatest = function(limit = 6) {
  return this.find({ isActive: true })
    .populate('owner', 'name email phone')
    .sort({ createdAt: -1 })
    .limit(limit);
};

// Static method to search properties
propertySchema.statics.search = function(query, limit = 20) {
  return this.find({
    $text: { $search: query },
    isActive: true
  })
  .populate('owner', 'name email phone')
  .limit(limit);
};

// ===========================================
// ✅ CONFIGURATION
// ===========================================

// Enable virtuals in JSON and Object output
propertySchema.set('toJSON', { 
  virtuals: true,
  transform: function(doc, ret) {
    // Remove sensitive/duplicate fields
    delete ret.__v;
    delete ret._id;
    return ret;
  }
});

propertySchema.set('toObject', { 
  virtuals: true,
  transform: function(doc, ret) {
    delete ret.__v;
    return ret;
  }
});

// Indexes for better query performance
// Slug must be unique only when it's a real string (avoid dup key on null/missing).
propertySchema.index(
  { slug: 1 },
  { unique: true, partialFilterExpression: { slug: { $type: 'string' } } }
);
propertySchema.index({ title: 'text', description: 'text', 'location.city': 'text', 'location.area': 'text' });
propertySchema.index({ 'location.city': 1 });
propertySchema.index({ 'location.state': 1 });
propertySchema.index({ propertyType: 1 });
propertySchema.index({ accommodationFor: 1 });
propertySchema.index({ price: 1 });
propertySchema.index({ 'priceRange.min': 1 });
propertySchema.index({ isActive: 1 });
propertySchema.index({ isPremium: 1 });
propertySchema.index({ featured: 1 });
propertySchema.index({ createdAt: -1 });
propertySchema.index({ rating: -1 });
propertySchema.index({ views: -1 });

module.exports = mongoose.model('Property', propertySchema);