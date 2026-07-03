require('dotenv').config();
const mongoose = require('mongoose');
const Driver = require('./models/Driver');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/uber_clone';

const dummyDrivers = [
  {
    name: 'Rajesh Kumar',
    email: 'rajesh@driver.com',
    password: 'driver123',
    phone: '9876543210',
    vehicleNumber: 'KA-25-M-1234',
    vehicleType: 'UberGo',
    licenseNumber: 'KA-DL-2020-001234',
    available: true,
  },
  {
    name: 'Suresh Patil',
    email: 'suresh@driver.com',
    password: 'driver123',
    phone: '9876543211',
    vehicleNumber: 'KA-25-X-5678',
    vehicleType: 'UberXL',
    licenseNumber: 'KA-DL-2021-005678',
    available: true,
  },
  {
    name: 'Mahesh Gowda',
    email: 'mahesh@driver.com',
    password: 'driver123',
    phone: '9876543212',
    vehicleNumber: 'KA-25-A-9012',
    vehicleType: 'Auto',
    licenseNumber: 'KA-DL-2022-009012',
    available: true,
  },
];

async function seedDrivers() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB.');

    for (const driverData of dummyDrivers) {
      const existing = await Driver.findOne({ email: driverData.email });
      if (existing) {
        console.log(`Driver "${driverData.name}" (${driverData.email}) already exists. Skipping.`);
      } else {
        const driver = new Driver(driverData);
        await driver.save(); // password will be hashed by the pre-save hook
        console.log(`Created driver: ${driverData.name} (${driverData.email})`);
      }
    }

    console.log('\n--- Dummy Driver Credentials ---');
    console.log('All drivers share the same password: driver123');
    console.log('');
    console.log('1. Rajesh Kumar  | Email: rajesh@driver.com  | Vehicle: KA-25-M-1234 (UberGo)');
    console.log('2. Suresh Patil  | Email: suresh@driver.com  | Vehicle: KA-25-X-5678 (UberXL)');
    console.log('3. Mahesh Gowda  | Email: mahesh@driver.com  | Vehicle: KA-25-A-9012 (Auto)');
    console.log('');
    console.log('Seeding complete!');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seedDrivers();
