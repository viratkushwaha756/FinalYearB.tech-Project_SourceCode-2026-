/**
 * Seed Script for Property Types and Locations
 * Run this once to populate initial data
 * Usage: node scripts/seedSettings.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const PropertyType = require('../models/PropertyType');
const Location = require('../models/Location');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/intelli_host';

const propertyTypes = [
  { value: 'pg', label: 'PG', description: 'Paying Guest accommodation', icon: 'fa-home', displayOrder: 1 },
  { value: 'hostel', label: 'Hostel', description: 'Hostel accommodation', icon: 'fa-building', displayOrder: 2 },
  { value: 'corporate_pg', label: 'Corporate PG', description: 'Corporate Paying Guest for professionals', icon: 'fa-briefcase', displayOrder: 3 },
  { value: 'studio', label: 'Studio Apartment', description: 'Studio apartment with kitchen', icon: 'fa-key', displayOrder: 4 },
  { value: 'apartment', label: 'Apartment', description: 'Full apartment', icon: 'fa-building', displayOrder: 5 },
  { value: 'house', label: 'House', description: 'Independent house', icon: 'fa-home', displayOrder: 6 }
];

const locations = [
  { city: 'Mumbai', state: 'Maharashtra', stateCode: 'MH', displayOrder: 1 },
  { city: 'Bangalore', state: 'Karnataka', stateCode: 'KA', displayOrder: 2 },
  { city: 'Hyderabad', state: 'Telangana', stateCode: 'TS', displayOrder: 3 },
  { city: 'Pune', state: 'Maharashtra', stateCode: 'MH', displayOrder: 4 },
  { city: 'Nanded', state: 'Maharashtra', stateCode: 'MH', displayOrder: 5 },
  { city: 'Gurgaon', state: 'Haryana', stateCode: 'HR', displayOrder: 6 },
  { city: 'Nashik', state: 'Maharashtra', stateCode: 'MH', displayOrder: 7 },
  { city: 'Satara', state: 'Maharashtra', stateCode: 'MH', displayOrder: 8 },
  { city: 'Delhi', state: 'Delhi', stateCode: 'DL', displayOrder: 9 },
  { city: 'Chennai', state: 'Tamil Nadu', stateCode: 'TN', displayOrder: 10 },
  { city: 'Kolkata', state: 'West Bengal', stateCode: 'WB', displayOrder: 11 },
  { city: 'Ahmedabad', state: 'Gujarat', stateCode: 'GJ', displayOrder: 12 },
  { city: 'Jaipur', state: 'Rajasthan', stateCode: 'RJ', displayOrder: 13 }
];

async function seed() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    // Seed Property Types
    console.log('\nSeeding Property Types...');
    for (const type of propertyTypes) {
      const existing = await PropertyType.findOne({ value: type.value });
      if (!existing) {
        await PropertyType.create(type);
        console.log(`✓ Created property type: ${type.label}`);
      } else {
        console.log(`- Property type already exists: ${type.label}`);
      }
    }

    // Seed Locations
    console.log('\nSeeding Locations...');
    for (const loc of locations) {
      const existing = await Location.findOne({ 
        city: loc.city.toLowerCase(), 
        state: loc.state.toLowerCase() 
      });
      if (!existing) {
        await Location.create({
          city: loc.city.toLowerCase(),
          state: loc.state.toLowerCase(),
          stateCode: loc.stateCode,
          displayOrder: loc.displayOrder
        });
        console.log(`✓ Created location: ${loc.city}, ${loc.state}`);
      } else {
        console.log(`- Location already exists: ${loc.city}, ${loc.state}`);
      }
    }

    console.log('\n✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
}

seed();
