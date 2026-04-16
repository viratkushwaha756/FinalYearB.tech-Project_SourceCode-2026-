# MongoDB Collections - Complete Field Reference

This document lists all MongoDB collections in the IntelliHost project with their complete field names and data types.

---

## 📋 Collection List

### 1. **users** (Collection Name: `users`)
**Model File:** `backend/models/User.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `name` | String | Yes | - | User's full name |
| `email` | String | Yes | - | Unique email address (lowercase) |
| `phone` | String | Yes | - | Phone number |
| `password` | String | Yes | - | Hashed password (select: false) |
| `gender` | String | No | 'other' | Enum: 'male', 'female', 'other' |
| `role` | String | No | 'user' | Enum: 'user', 'admin', 'host' |
| `isVerified` | Boolean | No | false | Email verification status |
| `profileImage` | String | No | '' | Profile image URL |
| `favoriteProperties` | [ObjectId] | No | [] | Array of Property IDs (ref: Property) |
| `lastLogin` | Date | No | - | Last login timestamp |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 2. **properties** (Collection Name: `properties`)
**Model File:** `backend/models/Property.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `propertyId` | String | Yes | - | Unique property ID (e.g., PROP000001) |
| `title` | String | Yes | - | Property title |
| `slug` | String | No | Auto | URL-friendly slug (auto-generated) |
| `propertyType` | String | Yes | - | Property type (lowercase, no enum restriction) |
| `description` | String | Yes | - | Property description |
| `price` | Number | Yes | 0 | Base price |
| `location.address` | String | Yes | - | Street address |
| `location.area` | String | Yes | - | Area/neighborhood |
| `location.city` | String | Yes | - | City name |
| `location.state` | String | Yes | - | State name |
| `location.pincode` | String | No | - | Postal code |
| `location.coordinates.latitude` | Number | No | - | GPS latitude |
| `location.coordinates.longitude` | Number | No | - | GPS longitude |
| `owner` | ObjectId | Yes | - | Owner user ID (ref: User) |
| `images` | Array | No | [] | Array of image objects: `[{url, thumbnail, alt}]` |
| `images[].url` | String | No | - | Full image URL |
| `images[].thumbnail` | String | No | - | Thumbnail image URL |
| `images[].alt` | String | No | - | Alt text for image |
| `accommodationFor` | String | Yes | - | Enum: 'male', 'female', 'both' |
| `rooms` | Array | No | [] | Array of room objects |
| `rooms[].roomType` | String | No | - | Room type name |
| `rooms[].price` | Number | Yes | - | Room price |
| `rooms[].available` | Boolean | No | true | Room availability |
| `rooms[].capacity` | Number | No | - | Maximum occupancy |
| `rooms[].amenities` | [String] | No | [] | Room-specific amenities |
| `rooms[].images` | [String] | No | [] | Room image URLs |
| `rooms[].description` | String | No | - | Room description |
| `amenities` | Array | No | [] | Property amenities: `[{name, available, icon}]` |
| `amenities[].name` | String | No | - | Amenity name |
| `amenities[].available` | Boolean | No | true | Availability status |
| `amenities[].icon` | String | No | - | Icon class/name |
| `policies` | Array | No | [] | Property policies: `[{policy, available}]` |
| `policies[].policy` | String | No | - | Policy text |
| `policies[].available` | Boolean | No | true | Policy status |
| `reviews` | [ObjectId] | No | [] | Review IDs (ref: Review) |
| `priceRange.min` | Number | Yes | 0 | Minimum price |
| `priceRange.max` | Number | No | 0 | Maximum price |
| `breakfast.included` | Boolean | No | false | Breakfast included |
| `breakfast.price` | Number | No | - | Breakfast price if not included |
| `rating.average` | Number | No | 0 | Average rating (0-5) |
| `rating.count` | Number | No | 0 | Number of ratings |
| `isVerified` | Boolean | No | false | Property verification status |
| `isActive` | Boolean | No | true | Property active status |
| `isPremium` | Boolean | No | false | Premium listing flag |
| `views` | Number | No | 0 | View count |
| `featured` | Boolean | No | false | Featured property flag |
| `shortStayEnabled` | Boolean | No | false | Short-stay booking enabled |
| `shortStayConfig.minHours` | Number | No | 1 | Minimum booking hours |
| `shortStayConfig.maxHours` | Number | No | 24 | Maximum booking hours |
| `shortStayConfig.slotSizeMinutes` | Number | No | 60 | Time slot size in minutes |
| `shortStayConfig.hourlyRate` | Number | No | 50 | Default hourly rate |
| `shortStayConfig.oneDayRate` | Number | No | 600 | Default one-day rate |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 3. **bookings** (Collection Name: `bookings`)
**Model File:** `backend/models/Booking.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `user` | ObjectId | Yes | - | User ID (ref: User) |
| `property` | Mixed | Yes | - | Property ID (ObjectId or String, ref: Property) |
| `room.roomType` | String | No | - | Room type name |
| `room.roomId` | String | No | - | Room identifier |
| `bookingType` | String | No | 'monthly' | Enum: 'monthly', 'short_stay' |
| `shortStay.isShortStay` | Boolean | No | false | Short-stay flag |
| `shortStay.from` | Date | No | - | Start date-time |
| `shortStay.to` | Date | No | - | End date-time |
| `shortStay.durationHours` | Number | No | - | Duration in hours |
| `shortStay.pricingMode` | String | No | 'hourly' | Enum: 'hourly', 'daily', 'custom' |
| `checkIn` | Date | Yes | - | Check-in date |
| `checkOut` | Date | Yes | - | Check-out date |
| `guests` | Number | No | 1 | Number of guests |
| `totalAmount` | Number | Yes | - | Total booking amount |
| `status` | String | No | 'pending' | Enum: 'pending', 'confirmed', 'cancelled', 'completed' |
| `payment.status` | String | No | 'pending' | Enum: 'pending', 'paid', 'failed', 'refunded' |
| `payment.method` | String | No | - | Payment method |
| `payment.transactionId` | String | No | - | Transaction ID |
| `payment.paidAt` | Date | No | - | Payment timestamp |
| `payment.paymentId` | String | No | - | Payment gateway ID |
| `payment.paymentToken` | String | No | - | Payment token |
| `payment.upiString` | String | No | - | UPI payment string |
| `payment.qrCode` | String | No | - | QR code data |
| `payment.amount` | Number | No | - | Payment amount |
| `payment.generatedAt` | Date | No | - | Payment generation time |
| `contactInfo.name` | String | No | - | Contact name |
| `contactInfo.phone` | String | No | - | Contact phone |
| `contactInfo.email` | String | No | - | Contact email |
| `remarks` | String | No | - | Additional remarks |
| `qrCode.data` | String | No | - | QR code data |
| `qrCode.token` | String | No | - | QR code token |
| `qrCode.generatedAt` | Date | No | - | QR code generation time |
| `bookingReference` | String | No | - | Unique booking reference |
| `isConfirmed` | Boolean | No | false | Confirmation status |
| `confirmedAt` | Date | No | - | Confirmation timestamp |
| `receiptGenerated` | Boolean | No | false | Receipt generation flag |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 4. **reviews** (Collection Name: `reviews`)
**Model File:** `backend/models/Review.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `user` | ObjectId | Yes | - | User ID (ref: User) |
| `property` | ObjectId | Yes | - | Property ID (ref: Property) |
| `booking` | ObjectId | No | - | Booking ID (ref: Booking) |
| `rating` | Number | Yes | - | Rating (1-5, integer) |
| `title` | String | No | - | Review title (max 100 chars) |
| `comment` | String | Yes | - | Review comment (10-1000 chars) |
| `isVerified` | Boolean | No | false | Verified purchase flag |
| `helpful.count` | Number | No | 0 | Helpful vote count |
| `helpful.users` | [ObjectId] | No | [] | Users who marked helpful (ref: User) |
| `reply.comment` | String | No | - | Owner reply (max 500 chars) |
| `reply.repliedBy` | ObjectId | No | - | Partner who replied (ref: Partner) |
| `reply.repliedAt` | Date | No | - | Reply timestamp |
| `status` | String | No | 'approved' | Enum: 'pending', 'approved', 'rejected', 'flagged' |
| `images` | Array | No | [] | Review images: `[{url, thumbnail, alt, uploadedAt}]` |
| `images[].url` | String | No | - | Image URL |
| `images[].thumbnail` | String | No | - | Thumbnail URL |
| `images[].alt` | String | No | - | Alt text |
| `images[].uploadedAt` | Date | No | Date.now | Upload timestamp |
| `reported` | Boolean | No | false | Reported flag |
| `reportReasons` | Array | No | [] | Report reasons: `[{reason, reportedBy, reportedAt, notes}]` |
| `reportReasons[].reason` | String | No | - | Report reason |
| `reportReasons[].reportedBy` | ObjectId | No | - | User who reported (ref: User) |
| `reportReasons[].reportedAt` | Date | No | Date.now | Report timestamp |
| `reportReasons[].notes` | String | No | - | Additional notes |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 5. **requirements** (Collection Name: `requirements`)
**Model File:** `backend/models/Requirement.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `user` | ObjectId | No | - | User ID (ref: User) |
| `name` | String | Yes | - | Requester name |
| `email` | String | Yes | - | Requester email |
| `phone` | String | Yes | - | Requester phone |
| `propertyType` | String | Yes | - | Enum: 'pg', 'hostel', 'corporate_pg', 'studio', 'all' |
| `location.city` | String | Yes | - | City name |
| `location.area` | String | No | - | Area/neighborhood |
| `location.state` | String | No | - | State name |
| `budget.min` | Number | No | - | Minimum budget |
| `budget.max` | Number | No | - | Maximum budget |
| `accommodationFor` | String | No | - | Enum: 'male', 'female', 'both' |
| `requirements` | String | No | - | Additional requirements text |
| `status` | String | No | 'pending' | Enum: 'pending', 'matched', 'completed', 'cancelled' |
| `matchedProperties` | [ObjectId] | No | [] | Matched property IDs (ref: Property) |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 6. **partners** (Collection Name: `partners`)
**Model File:** `backend/models/Partner.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `name` | String | Yes | - | Partner name |
| `email` | String | Yes | - | Unique email (lowercase) |
| `phone` | String | Yes | - | Phone number |
| `password` | String | Yes | - | Hashed password (select: false) |
| `businessName` | String | No | - | Business name |
| `address.street` | String | No | - | Street address |
| `address.city` | String | No | - | City |
| `address.state` | String | No | - | State |
| `address.pincode` | String | No | - | Postal code |
| `documents.aadhar` | String | No | - | Aadhar card number |
| `documents.pan` | String | No | - | PAN card number |
| `documents.businessLicense` | String | No | - | Business license number |
| `isVerified` | Boolean | No | false | Verification status |
| `verificationToken` | String | No | - | Email verification token |
| `resetPasswordToken` | String | No | - | Password reset token |
| `resetPasswordExpire` | Date | No | - | Token expiration date |
| `properties` | [ObjectId] | No | [] | Property IDs (ref: Property) |
| `bookings` | [ObjectId] | No | [] | Booking IDs (ref: Booking) |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 7. **packages** (Collection Name: `packages`)
**Model File:** `backend/models/Package.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `name` | String | Yes | - | Enum: 'Free', 'Freemium', 'Premium' |
| `price` | Number | Yes | 0 | Package price |
| `features.contactViews` | Number | Yes | - | Number of contact views allowed |
| `features.prioritySupport` | Boolean | No | false | Priority support flag |
| `features.dedicatedManager` | Boolean | No | false | Dedicated manager flag |
| `features.agreementSupport` | Boolean | No | false | Agreement support flag |
| `features.complementaryStay` | Boolean | No | false | Complementary stay flag |
| `features.refundGuarantee` | Boolean | No | false | Refund guarantee flag |
| `isActive` | Boolean | No | true | Package active status |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |

---

### 8. **admin** (Collection Name: `admin`)
**Model File:** `backend/models/Admin.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `name` | String | Yes | - | Admin name |
| `email` | String | Yes | - | Email (lowercase) |
| `phone` | String | No | '' | Phone number |
| `password` | String | Yes | - | Password (select: false) |
| `gender` | String | No | 'other' | Gender |
| `role` | String | No | 'admin' | Admin role |
| `isVerified` | Boolean | No | true | Verification status |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 9. **contacts** (Collection Name: `contacts`)
**Model File:** `backend/models/Contact.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `name` | String | Yes | - | Contact name |
| `email` | String | Yes | - | Email (lowercase) |
| `phone` | String | No | - | Phone number |
| `subject` | String | No | - | Message subject |
| `message` | String | Yes | - | Message content |
| `status` | String | No | 'new' | Enum: 'new', 'read', 'replied', 'archived' |
| `source` | String | No | 'contact_page' | Source of contact |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |

---

### 10. **contactrequests** (Collection Name: `contactrequests`)
**Model File:** `backend/models/ContactRequest.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `user` | ObjectId | Yes | - | User ID (ref: User) |
| `property` | ObjectId | Yes | - | Property ID (ref: Property) |
| `owner` | ObjectId | Yes | - | Owner/Partner ID (ref: Partner) |
| `status` | String | No | 'pending' | Enum: 'pending', 'viewed', 'contacted', 'responded', 'rejected', 'closed' |
| `message` | String | No | - | Request message |
| `viewedAt` | Date | No | - | Viewed timestamp |
| `contactedAt` | Date | No | - | Contacted timestamp |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |

---

### 11. **locations** (Collection Name: `locations`)
**Model File:** `backend/models/Location.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `city` | String | Yes | - | City name (lowercase) |
| `state` | String | Yes | - | State name (lowercase) |
| `stateCode` | String | No | - | State code (uppercase) |
| `isActive` | Boolean | No | true | Active status |
| `displayOrder` | Number | No | 0 | Display order |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

**Index:** Unique compound index on `{city: 1, state: 1}`

---

### 12. **propertytypes** (Collection Name: `propertytypes`)
**Model File:** `backend/models/PropertyType.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `value` | String | Yes | - | Unique property type value (lowercase) |
| `label` | String | Yes | - | Display label |
| `description` | String | No | - | Type description |
| `icon` | String | No | 'fa-building' | Icon class name |
| `isActive` | Boolean | No | true | Active status |
| `displayOrder` | Number | No | 0 | Display order |
| `image` | String | No | '' | Property type image URL |
| `createdAt` | Date | Auto | Date.now | Creation timestamp |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

---

### 13. **site_settings** (Collection Name: `site_settings`)
**Model File:** `backend/models/SiteSetting.js`

| Field Name | Data Type | Required | Default | Description |
|------------|-----------|----------|---------|-------------|
| `_id` | ObjectId | Yes | Auto | MongoDB unique identifier |
| `defaultShortStayHourlyRate` | Number | No | 50 | Default hourly rate for short-stay |
| `defaultShortStayOneDayRate` | Number | No | 600 | Default one-day rate for short-stay |
| `updatedAt` | Date | Auto | Date.now | Last update timestamp |

**Note:** This is typically a single-document collection.

---

## 🔍 Common Issues & Solutions

### Issue: "Cannot read properties of undefined (reading 'map')"

**Cause:** Arrays (`amenities`, `reviews`, `rules`) are `undefined` or `null` when trying to call `.map()`.

**Solution:** Always check with `Array.isArray()` before calling `.map()`:

```javascript
{Array.isArray(property.amenities) && property.amenities.length > 0 ? (
  property.amenities.map((amenity, index) => (
    // render amenity
  ))
) : (
  <p>No amenities listed.</p>
)}
```

### Issue: Data not fetching from MongoDB

**Check:**
1. ✅ Backend server is running on port 5000
2. ✅ MongoDB connection string is correct in `.env`
3. ✅ Collection names match (MongoDB is case-sensitive)
4. ✅ Required fields are present in documents
5. ✅ API endpoints are correctly configured
6. ✅ CORS is enabled for frontend origin

---

## 📊 Collection Summary

| Collection Name | Document Count | Primary Use |
|----------------|----------------|-------------|
| `users` | Variable | User accounts |
| `properties` | Variable | Property listings |
| `bookings` | Variable | Booking records |
| `reviews` | Variable | Property reviews |
| `requirements` | Variable | User requirements |
| `partners` | Variable | Partner accounts |
| `packages` | 3 | Subscription packages |
| `admin` | Variable | Admin accounts |
| `contacts` | Variable | Contact form submissions |
| `contactrequests` | Variable | Property contact requests |
| `locations` | Variable | Available locations |
| `propertytypes` | Variable | Property type catalog |
| `site_settings` | 1 | Site-wide settings |

---

**Last Updated:** $(date)
**Project:** IntelliHost
**Database:** MongoDB
