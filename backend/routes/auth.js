const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Driver = require('../models/Driver');
const authMiddleware = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'uber_clone_jwt_secret_token_123456';

// Helper to generate token
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, JWT_SECRET, { expiresIn: '7d' });
};

// 1. Rider Signup
router.post('/signup', async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    
    // Check if user already exists in User or Driver
    let existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists with this email' });
    }

    const user = new User({ name, email, password, phone });
    await user.save();

    const token = generateToken(user._id, 'rider');
    res.status(201).json({
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: 'rider' }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. Rider Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user._id, 'rider');
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, phone: user.phone, role: 'rider' }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. Driver Signup
router.post('/driver/signup', async (req, res) => {
  try {
    const { name, email, password, phone, vehicleNumber, vehicleType, licenseNumber } = req.body;

    let existingDriver = await Driver.findOne({ email });
    if (existingDriver) {
      return res.status(400).json({ message: 'Driver already exists with this email' });
    }

    const driver = new Driver({
      name,
      email,
      password,
      phone,
      vehicleNumber,
      vehicleType,
      licenseNumber,
      available: true
    });
    await driver.save();

    const token = generateToken(driver._id, 'driver');
    res.status(201).json({
      token,
      user: {
        id: driver._id,
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        vehicleNumber: driver.vehicleNumber,
        vehicleType: driver.vehicleType,
        role: 'driver',
        available: driver.available
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. Driver Login
router.post('/driver/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const driver = await Driver.findOne({ email });
    if (!driver) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await driver.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(driver._id, 'driver');
    res.json({
      token,
      user: {
        id: driver._id,
        name: driver.name,
        email: driver.email,
        phone: driver.phone,
        vehicleNumber: driver.vehicleNumber,
        vehicleType: driver.vehicleType,
        role: 'driver',
        available: driver.available
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 5. Get User/Driver Profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    if (req.user.role === 'rider') {
      const user = await User.findById(req.user.id).select('-password');
      if (!user) return res.status(404).json({ message: 'User not found' });
      res.json({ ...user.toObject(), role: 'rider' });
    } else {
      const driver = await Driver.findById(req.user.id).select('-password');
      if (!driver) return res.status(404).json({ message: 'Driver not found' });
      res.json({ ...driver.toObject(), role: 'driver' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
