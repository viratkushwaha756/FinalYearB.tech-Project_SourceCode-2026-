const mongoose = require('mongoose');
const Property = require('./models/Property');
const Partner = require('./models/Partner');

async function seedFinal() {
  try {
    console.log('🌱 Seeding intellihost database...');
    
    // Connect to intellihost database
    await mongoose.connect('mongodb://localhost:27017/intellihost', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to: intellihost');
    
    // Check existing data
    const existingCount = await Property.countDocuments({});
    console.log(`📊 Existing properties: ${existingCount}`);
    
    if (existingCount > 0) {
      console.log('⚠️ Database already has properties. Showing existing data:');
      const properties = await Property.find({}).limit(3);
      properties.forEach((prop, i) => {
        console.log(`${i+1}. ${prop.title} (${prop.propertyType}) - Active: ${prop.isActive}`);
      });
      
      // Ask if want to continue
      console.log('\n❓ Do you want to:');
      console.log('   1. Use existing data (press Enter)');
      console.log('   2. Clear and reseed (type "clear" and press Enter)');
      
      // For now, just continue with existing
      console.log('   Continuing with existing data...');
    }
    
    // Create or find a partner
    let partner = await Partner.findOne();
    if (!partner) {
      console.log('👤 Creating test partner...');
      partner = await Partner.create({
        name: 'IntelliHost Partner',
        email: 'partner@intellihost.com',
        phone: '9876543210',
        businessName: 'IntelliHost Properties',
        password: 'Test@123',
        isActive: true,
        address: {
          street: 'MG Road',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110001'
        }
      });
      console.log('✅ Created partner:', partner._id);
    } else {
      console.log('👤 Using existing partner:', partner._id);
    }
    
    // Add sample properties (only if none exist)
    if (existingCount === 0) {
      console.log('🏠 Creating sample properties...');
      
      const properties = [
        {
          propertyId: 'INTELLI001',
          title: 'Premium PG for Professionals in Delhi',
          propertyType: 'pg',
          description: 'Luxury PG with modern amenities for working professionals. Located in prime business district.',
          location: {
            address: 'Connaught Place',
            city: 'Delhi',
            state: 'Delhi',
            pincode: '110001',
            coordinates: {
              latitude: 28.6315,
              longitude: 77.2167
            }
          },
          owner: partner._id,
          images: [
            { url: 'a1.JPG', thumbnail: 'a1_thumb.jpg', alt: 'Building exterior' },
            { url: 'a2.JPG', thumbnail: 'a2_thumb.jpg', alt: 'Lobby area' }
          ],
          accommodationFor: 'both',
          rooms: [
            {
              roomType: 'Executive Single',
              price: 15000,
              available: true,
              capacity: 1,
              amenities: ['AC', 'Attached Bathroom', 'Work Desk', 'Wardrobe'],
              description: 'Spacious single room with workspace'
            }
          ],
          amenities: [
            { name: 'High-Speed WiFi', available: true, icon: 'wifi' },
            { name: 'Gym', available: true, icon: 'gym' },
            { name: 'Laundry', available: true, icon: 'laundry' },
            { name: '24/7 Security', available: true, icon: 'security' }
          ],
          policies: [
            { policy: 'No smoking inside rooms', available: true },
            { policy: 'Monthly payment in advance', available: true }
          ],
          priceRange: { min: 15000, max: 20000 },
          breakfast: { included: true, price: 2000 },
          rating: { average: 4.5, count: 32 },
          isVerified: true,
          isActive: true,
          isPremium: true,
          featured: true,
          views: 250,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          propertyId: 'INTELLI002',
          title: 'Student Hostel near University',
          propertyType: 'hostel',
          description: 'Affordable hostel accommodation for students. Walking distance to university campus.',
          location: {
            address: 'North Campus',
            city: 'Delhi',
            state: 'Delhi',
            pincode: '110007'
          },
          owner: partner._id,
          images: [
            { url: 'b1.png', thumbnail: 'b1_thumb.png', alt: 'Hostel building' }
          ],
          accommodationFor: 'male',
          rooms: [
            {
              roomType: 'Double Sharing',
              price: 7000,
              available: true,
              capacity: 2,
              amenities: ['Fan', 'Study Table', 'Shared Bathroom'],
              description: 'Comfortable double sharing room'
            }
          ],
          amenities: [
            { name: 'WiFi', available: true, icon: 'wifi' },
            { name: 'Study Room', available: true, icon: 'study' },
            { name: 'Mess', available: true, icon: 'food' }
          ],
          policies: [
            { policy: 'Student ID required', available: true },
            { policy: 'Curfew timing: 10 PM', available: true }
          ],
          priceRange: { min: 7000, max: 9000 },
          breakfast: { included: true, price: 1500 },
          rating: { average: 4.2, count: 45 },
          isVerified: true,
          isActive: true,
          isPremium: false,
          featured: true,
          views: 180,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          propertyId: 'INTELLI003',
          title: 'Corporate PG in Noida',
          propertyType: 'corporate_pg',
          description: 'Premium accommodation for working professionals in Noida. Near tech parks.',
          location: {
            address: 'Sector 62, Noida',
            city: 'Noida',
            state: 'Uttar Pradesh',
            pincode: '201309'
          },
          owner: partner._id,
          images: [
            { url: 'c1.jpeg', thumbnail: 'c1_thumb.jpeg', alt: 'Corporate lounge' },
            { url: 'c2.JPG', thumbnail: 'c2_thumb.jpg', alt: 'Modern room' }
          ],
          accommodationFor: 'both',
          rooms: [
            {
              roomType: 'Single AC',
              price: 18000,
              available: true,
              capacity: 1,
              amenities: ['AC', 'Mini Fridge', 'Work Desk', 'TV'],
              description: 'Executive single room with all amenities'
            }
          ],
          amenities: [
            { name: 'WiFi', available: true, icon: 'wifi' },
            { name: 'Power Backup', available: true, icon: 'power' },
            { name: 'Cafeteria', available: true, icon: 'food' }
          ],
          policies: [
            { policy: 'Professional environment', available: true },
            { policy: 'Flexible check-in', available: true }
          ],
          priceRange: { min: 18000, max: 22000 },
          breakfast: { included: false, price: 2500 },
          rating: { average: 4.7, count: 28 },
          isVerified: true,
          isActive: true,
          isPremium: true,
          featured: false,
          views: 120,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      const result = await Property.insertMany(properties);
      console.log(`✅ Added ${result.length} properties to intellihost database`);
      
      // Display property details
      console.log('\n📋 Added Properties:');
      result.forEach((prop, i) => {
        console.log(`${i+1}. ${prop.title}`);
        console.log(`   Type: ${prop.propertyType} | For: ${prop.accommodationFor}`);
        console.log(`   Location: ${prop.location.city}, ${prop.location.state}`);
        console.log(`   Price: ₹${prop.priceRange.min} - ₹${prop.priceRange.max}`);
        console.log(`   ID: ${prop._id}`);
        console.log(`   Slug: ${prop.slug}\n`);
      });
      
      // Update partner with property references
      const propertyIds = result.map(p => p._id);
      await Partner.findByIdAndUpdate(partner._id, {
        $push: { properties: { $each: propertyIds } }
      });
      console.log('✅ Updated partner with property references');
    }
    
    // Final count
    const finalCount = await Property.countDocuments({});
    console.log(`\n🎉 Final count: ${finalCount} properties in intellihost database`);
    
    console.log('\n📋 Test your API:');
    console.log('   1. http://localhost:5000/api/properties');
    console.log('   2. http://localhost:5000/api/properties/latest?limit=5');
    console.log('   3. http://localhost:5000/api/db-check');
    
    console.log('\n🏠 Check homepage: http://localhost:5173');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

// Run the seeding function
seedFinal();