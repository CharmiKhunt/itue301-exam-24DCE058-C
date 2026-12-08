require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Seed at least three hubs, including one inactive hub
    const existingHubs = await Hub.countDocuments();
    if (existingHubs === 0) {
      await Hub.insertMany([
        {
          name: 'Mumbai Central Logistics Hub',
          city: 'Mumbai',
          pincode: '400001',
          isOperational: true,
        },
        {
          name: 'Bengaluru Tech Park Hub',
          city: 'Bengaluru',
          pincode: '560001',
          isOperational: true,
        },
        {
          name: 'Ahmedabad West Sorting Center',
          city: 'Ahmedabad',
          pincode: '380009',
          isOperational: true,
        },
        {
          name: 'Delhi North Maintenance Hub',
          city: 'New Delhi',
          pincode: '110001',
          isOperational: false, // Inactive hub as required
        },
      ]);
      console.log('Seeded 4 hubs (3 operational, 1 inactive).');
    } else {
      console.log(`Hubs already exist (${existingHubs} found). Skipping hub seed.`);
    }

    // Seed an agent account directly in MongoDB for testing
    const agentEmail = 'agent@swiftparcel.com';
    const existingAgent = await Customer.findOne({ email: agentEmail });
    if (!existingAgent) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Agent@123', salt);
      await Customer.create({
        name: 'SwiftParcel Operations Agent',
        email: agentEmail,
        password: hashedPassword,
        phone: '9876543210',
        role: 'agent',
      });
      console.log('Seeded test agent account: agent@swiftparcel.com / Agent@123');
    } else {
      console.log('Agent account already exists.');
    }

    // Seed a test customer account
    const customerEmail = 'customer@swiftparcel.com';
    const existingCustomer = await Customer.findOne({ email: customerEmail });
    if (!existingCustomer) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Customer@123', salt);
      await Customer.create({
        name: 'Aarav Sharma',
        email: customerEmail,
        password: hashedPassword,
        phone: '9876501234',
        role: 'customer',
      });
      console.log('Seeded test customer account: customer@swiftparcel.com / Customer@123');
    } else {
      console.log('Customer account already exists.');
    }

    await mongoose.disconnect();
    console.log('Seeding complete.');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
