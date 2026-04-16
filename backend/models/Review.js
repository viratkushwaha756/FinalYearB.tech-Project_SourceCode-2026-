const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  property: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Property',
    required: true,
    index: true
  },
  booking: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Booking',
    index: true
  },
  rating: {
    type: Number,
    required: [true, 'Please provide a rating'],
    min: [1, 'Rating must be at least 1'],
    max: [5, 'Rating cannot exceed 5'],
    validate: {
      validator: Number.isInteger,
      message: 'Rating must be a whole number (1, 2, 3, 4, or 5)'
    }
  },
  title: {
    type: String,
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  comment: {
    type: String,
    required: [true, 'Please provide a comment'],
    trim: true,
    minlength: [10, 'Comment must be at least 10 characters long'],
    maxlength: [1000, 'Comment cannot exceed 1000 characters']
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  helpful: {
    count: {
      type: Number,
      default: 0,
      min: 0
    },
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  // ✅ ADDED: Reply from property owner
  reply: {
    comment: {
      type: String,
      trim: true,
      maxlength: [500, 'Reply cannot exceed 500 characters']
    },
    repliedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Partner'
    },
    repliedAt: Date
  },
  // ✅ ADDED: Status tracking
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'flagged'],
    default: 'approved'
  },
  // ✅ ADDED: Images for review
  images: [{
    url: String,
    thumbnail: String,
    alt: String,
    uploadedAt: {
      type: Date,
      default: Date.now
    }
  }],
  // ✅ ADDED: Reported flag
  reported: {
    type: Boolean,
    default: false
  },
  reportReasons: [{
    reason: String,
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    reportedAt: {
      type: Date,
      default: Date.now
    },
    notes: String
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  // ✅ ADDED: Enable automatic timestamps
  timestamps: true,
  // ✅ ADDED: Enable toJSON transformations
  toJSON: {
    virtuals: true,
    transform: function(doc, ret) {
      delete ret.__v;
      delete ret.helpful.users; // Hide user list in public responses
      delete ret.reportReasons; // Hide report details
      return ret;
    }
  },
  toObject: {
    virtuals: true
  }
});

// ✅ ADDED: Virtual for formatted date
reviewSchema.virtual('formattedDate').get(function() {
  return this.createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
});

// ✅ ADDED: Virtual for time ago
reviewSchema.virtual('timeAgo').get(function() {
  const seconds = Math.floor((new Date() - this.createdAt) / 1000);
  
  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' minutes ago';
  
  return Math.floor(seconds) + ' seconds ago';
});

// ✅ IMPROVED: Update property rating when review is saved/updated
reviewSchema.post('save', async function() {
  try {
    const Property = mongoose.model('Property');
    const Review = mongoose.model('Review');
    
    // Get all approved reviews for this property
    const reviews = await Review.find({ 
      property: this.property,
      status: 'approved'
    });
    
    if (reviews.length > 0) {
      const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / reviews.length;
      
      // Update property with calculated rating
      await Property.findByIdAndUpdate(this.property, {
        'rating.average': parseFloat(averageRating.toFixed(1)),
        'rating.count': reviews.length
      }, { new: true });
      
      console.log(`✅ Updated property ${this.property} rating: ${averageRating.toFixed(1)} (${reviews.length} reviews)`);
    }
  } catch (error) {
    console.error('❌ Error updating property rating:', error.message);
  }
});

// ✅ ADDED: Also update on delete
reviewSchema.post('findOneAndDelete', async function(doc) {
  if (doc) {
    try {
      const Property = mongoose.model('Property');
      const Review = mongoose.model('Review');
      
      const reviews = await Review.find({ 
        property: doc.property,
        status: 'approved'
      });
      
      if (reviews.length > 0) {
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = totalRating / reviews.length;
        
        await Property.findByIdAndUpdate(doc.property, {
          'rating.average': parseFloat(averageRating.toFixed(1)),
          'rating.count': reviews.length
        });
      } else {
        // No reviews left, reset rating
        await Property.findByIdAndUpdate(doc.property, {
          'rating.average': 0,
          'rating.count': 0
        });
      }
    } catch (error) {
      console.error('Error updating property rating after delete:', error);
    }
  }
});

// ✅ ADDED: Update property rating when review status changes
reviewSchema.post('findOneAndUpdate', async function() {
  try {
    const Property = mongoose.model('Property');
    const Review = mongoose.model('Review');
    
    // Get the updated document
    const filter = this.getFilter();
    const review = await Review.findOne(filter);
    
    if (review) {
      const reviews = await Review.find({ 
        property: review.property,
        status: 'approved'
      });
      
      if (reviews.length > 0) {
        const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
        const averageRating = totalRating / reviews.length;
        
        await Property.findByIdAndUpdate(review.property, {
          'rating.average': parseFloat(averageRating.toFixed(1)),
          'rating.count': reviews.length
        });
      }
    }
  } catch (error) {
    console.error('Error updating property rating on review update:', error);
  }
});

// ✅ ADDED: Validation for one review per user per property
reviewSchema.index({ user: 1, property: 1 }, { unique: true });

// ✅ ADDED: Compound indexes for better query performance
reviewSchema.index({ property: 1, rating: 1 });
reviewSchema.index({ property: 1, createdAt: -1 });
reviewSchema.index({ user: 1, createdAt: -1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ status: 1 });
reviewSchema.index({ isVerified: 1 });
reviewSchema.index({ createdAt: -1 });
reviewSchema.index({ 'helpful.count': -1 });

// ✅ ADDED: Middleware to update updatedAt on save
reviewSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// ✅ ADDED: Static method to get property reviews with pagination
reviewSchema.statics.getPropertyReviews = async function(propertyId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc',
    minRating = 0,
    maxRating = 5,
    status = 'approved'
  } = options;
  
  const skip = (page - 1) * limit;
  
  const query = {
    property: propertyId,
    status: status,
    rating: { $gte: minRating, $lte: maxRating }
  };
  
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
  
  const [reviews, total] = await Promise.all([
    this.find(query)
      .populate('user', 'name email profilePicture')
      .populate('reply.repliedBy', 'name businessName')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query)
  ]);
  
  return {
    reviews,
    total,
    page,
    pages: Math.ceil(total / limit),
    limit
  };
};

// ✅ ADDED: Static method to get user reviews
reviewSchema.statics.getUserReviews = async function(userId, options = {}) {
  const {
    page = 1,
    limit = 10,
    sortBy = 'createdAt',
    sortOrder = 'desc'
  } = options;
  
  const skip = (page - 1) * limit;
  
  const query = { user: userId };
  
  const sort = {};
  sort[sortBy] = sortOrder === 'desc' ? -1 : 1;
  
  const [reviews, total] = await Promise.all([
    this.find(query)
      .populate('property', 'title images location priceRange')
      .populate('booking', 'checkIn checkOut')
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    this.countDocuments(query)
  ]);
  
  return {
    reviews,
    total,
    page,
    pages: Math.ceil(total / limit),
    limit
  };
};

module.exports = mongoose.model('Review', reviewSchema);