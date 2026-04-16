const mongoose = require('mongoose');
const Property = require('./models/Property');
const Partner = require('./models/Partner');

async function seedProperties() {
  try {
    // Connect to MongoDB
    await mongoose.connect('mongodb://127.0.0.1:27017/intellihost');
    console.log('✅ Connected to MongoDB');

    // Check if any partner exists
    let partner = await Partner.findOne();
    
    if (!partner) {
      console.log('⚠️ No partner found. Creating a test partner...');
      
      // Create a test partner
      partner = await Partner.create({
        name: 'Test Property Owner',
        email: 'owner@test.com',
        phone: '9876543210',
        businessName: 'Test PG Services',
        password: 'test123',
        isActive: true,
        address: {
          street: 'Test Street',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110001'
        }
      });
      console.log('✅ Created test partner:', partner._id);
    }

    // Clear existing properties
    await Property.deleteMany({});
    console.log('🧹 Cleared existing properties');

    // Temporarily drop the unique index on slug for seeding
    try {
      await Property.collection.dropIndex('slug_1');
      console.log('📝 Temporarily dropped slug unique index for seeding');
    } catch (e) {
      console.log('ℹ️ Slug index already dropped or doesn\'t exist');
    }

    // Sample properties with unique titles
    const sampleProperties = [
      {
        propertyId: 'PROP1001',
        title: 'Luxury PG for Girls in South Delhi',
        propertyType: 'pg',
        description: 'Safe and secure PG accommodation for girls with all modern amenities. Located in prime location of South Delhi.',
        location: {
          address: '123, Safdarjung Enclave',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110029',
          coordinates: {
            latitude: 28.5679,
            longitude: 77.2090
          }
        },
        owner: partner._id,
        images: [
          { url: 'a1.JPG', thumbnail: 'a1_thumb.jpg', alt: 'Main building' },
          { url: 'a2.JPG', thumbnail: 'a2_thumb.jpg', alt: 'Room interior' },
          { url: 'b1.png', thumbnail: 'b1_thumb.png', alt: 'Common area' }
        ],
        accommodationFor: 'female',
        rooms: [
          {
            roomType: 'Single AC',
            price: 12000,
            available: true,
            capacity: 1,
            amenities: ['AC', 'Attached Bathroom', 'Study Table', 'Wardrobe'],
            images: ['room1.jpg'],
            description: 'Spacious single room with attached bathroom'
          }
        ],
        amenities: [
          { name: 'WiFi', available: true, icon: 'wifi' },
          { name: 'Power Backup', available: true, icon: 'power' }
        ],
        priceRange: {
          min: 12000,
          max: 15000
        },
        breakfast: {
          included: true,
          price: 1500
        },
        rating: {
          average: 4.5,
          count: 24
        },
        isVerified: true,
        isActive: true,
        isPremium: true,
        featured: true,
        views: 156
      },
      {
        propertyId: 'PROP1002',
        title: 'Corporate PG for Professionals in Noida',
        propertyType: 'corporate_pg',
        description: 'Premium PG accommodation for working professionals. Near tech parks with shuttle service.',
        location: {
          address: 'Tech Park Road, Sector 62',
          city: 'Noida',
          state: 'Uttar Pradesh',
          pincode: '201309'
        },
        owner: partner._id,
        images: [
          { url: 'c1.jpeg', thumbnail: 'c1_thumb.jpeg', alt: 'Corporate lounge' }
        ],
        accommodationFor: 'both',
        rooms: [
          {
            roomType: 'Executive Single',
            price: 15000,
            available: true,
            capacity: 1,
            amenities: ['AC', 'Mini Fridge', 'Work Desk'],
            images: ['exec1.jpg'],
            description: 'Executive single room with workspace'
          }
        ],
        amenities: [
          { name: 'High Speed WiFi', available: true, icon: 'wifi' },
          { name: 'Gym', available: true, icon: 'gym' }
        ],
        priceRange: {
          min: 15000,
          max: 18000
        },
        breakfast: {
          included: false,
          price: 2000
        },
        rating: {
          average: 4.2,
          count: 18
        },
        isVerified: true,
        isActive: true,
        isPremium: true,
        featured: false,
        views: 89
      }
    ];

    // Insert properties one by one to ensure slug generation
    console.log('📝 Inserting properties...');
    const insertedProperties = [];
    
    for (const propertyData of sampleProperties) {
      try {
        const property = await Property.create(propertyData);
        insertedProperties.push(property);
        console.log(`✅ Created: ${property.title} (Slug: ${property.slug})`);
      } catch (error) {
        console.error(`❌ Failed to create property: ${propertyData.title}`, error.message);
      }
    }

    // Recreate the unique index on slug
    try {
      await Property.collection.createIndex({ slug: 1 }, { unique: true });
      console.log('📝 Recreated slug unique index');
    } catch (e) {
      console.log('ℹ️ Could not recreate slug index:', e.message);
    }

    console.log(`\n✅ Successfully added ${insertedProperties.length} properties`);
    
    // Update partner with property references
    const propertyIds = insertedProperties.map(p => p._id);
    await Partner.findByIdAndUpdate(partner._id, {
      $push: { properties: { $each: propertyIds } }
    });
    console.log('✅ Updated partner with property references');

    console.log('\n🎉 Seeding completed!');
    console.log('\n📊 Test your properties:');
    console.log('   1. Refresh homepage at http://localhost:5173');
    console.log('   2. Run in browser console:');
    console.log('      fetch(\'/api/properties/latest?limit=4\').then(r => r.json()).then(d => console.log(d));');
    
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error seeding properties:', error.message);
    process.exit(1);
  }
}

// Run the seeding function
seedProperties();