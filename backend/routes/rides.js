const express = require('express');
const router = express.Router();
const Ride = require('../models/Ride');
const Driver = require('../models/Driver');
const authMiddleware = require('../middleware/auth');

// Apply auth middleware to all ride routes
router.use(authMiddleware);

// 1. Book a Ride (Rider)
router.post('/book', async (req, res) => {
  try {
    if (req.user.role !== 'rider') {
      return res.status(403).json({ message: 'Only riders can book rides' });
    }

    const { pickup, destination, fare } = req.body;
    if (!pickup || !destination || !fare) {
      return res.status(400).json({ message: 'Pickup, destination, and fare are required' });
    }

    // Check if user already has an active ride (Pending, Accepted, Started)
    const activeRide = await Ride.findOne({
      riderId: req.user.id,
      status: { $in: ['Pending', 'Accepted', 'Started'] }
    });

    if (activeRide) {
      return res.status(400).json({ message: 'You already have an active ride request or journey' });
    }

    const ride = new Ride({
      riderId: req.user.id,
      pickup,
      destination,
      fare
    });

    await ride.save();

    // Populate rider details for the drivers to see
    const populatedRide = await Ride.findById(ride._id).populate('riderId', 'name phone');

    // Broadcast new ride request to all connected drivers
    if (req.io) {
      req.io.emit('new_ride_request', populatedRide);
    }

    res.status(201).json(populatedRide);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 2. Get Pending Rides (Driver)
router.get('/pending', async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can view pending rides' });
    }

    // Fetch rides that are Pending
    const rides = await Ride.find({ status: 'Pending' })
      .populate('riderId', 'name phone')
      .sort({ createdAt: -1 });

    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 3. Get Active Ride (Rider)
router.get('/rider/active', async (req, res) => {
  try {
    const ride = await Ride.findOne({
      riderId: req.user.id,
      status: { $in: ['Pending', 'Accepted', 'Started'] }
    }).populate('driverId', 'name phone vehicleNumber vehicleType licenseNumber');

    res.json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 4. Get Active Ride (Driver)
router.get('/driver/active', async (req, res) => {
  try {
    const ride = await Ride.findOne({
      driverId: req.user.id,
      status: { $in: ['Accepted', 'Started'] }
    }).populate('riderId', 'name phone');

    res.json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 5. Accept Ride (Driver)
router.put('/accept/:id', async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can accept rides' });
    }

    const rideId = req.params.id;
    const ride = await Ride.findById(rideId);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (ride.status !== 'Pending') {
      return res.status(400).json({ message: 'Ride is no longer pending' });
    }

    // Check if driver is already in a ride
    const currentActiveRide = await Ride.findOne({
      driverId: req.user.id,
      status: { $in: ['Accepted', 'Started'] }
    });

    if (currentActiveRide) {
      return res.status(400).json({ message: 'You are already on an active ride' });
    }

    // Update ride status and assign driver
    ride.status = 'Accepted';
    ride.driverId = req.user.id;
    await ride.save();

    // Mark driver as unavailable
    await Driver.findByIdAndUpdate(req.user.id, { available: false });

    // Populate models for notification
    const updatedRide = await Ride.findById(ride._id)
      .populate('riderId', 'name phone')
      .populate('driverId', 'name phone vehicleNumber vehicleType');

    // Notify the specific rider room about acceptance
    if (req.io) {
      req.io.to(ride.riderId.toString()).emit('ride_status_updated', updatedRide);
      // Notify other drivers that this ride is no longer pending
      req.io.emit('ride_taken', rideId);
    }

    res.json(updatedRide);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 6. Start Ride (Driver)
router.put('/start/:id', async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can start rides' });
    }

    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (ride.driverId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not the assigned driver for this ride' });
    }

    if (ride.status !== 'Accepted') {
      return res.status(400).json({ message: 'Ride cannot be started from this state' });
    }

    ride.status = 'Started';
    await ride.save();

    const updatedRide = await Ride.findById(ride._id)
      .populate('riderId', 'name phone')
      .populate('driverId', 'name phone vehicleNumber vehicleType');

    // Notify Rider
    if (req.io) {
      req.io.to(ride.riderId.toString()).emit('ride_status_updated', updatedRide);
    }

    res.json(updatedRide);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 7. Complete Ride (Driver)
router.put('/complete/:id', async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can complete rides' });
    }

    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    if (ride.driverId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not the assigned driver for this ride' });
    }

    if (ride.status !== 'Started') {
      return res.status(400).json({ message: 'Ride cannot be completed unless it has started' });
    }

    ride.status = 'Completed';
    await ride.save();

    // Make driver available again
    await Driver.findByIdAndUpdate(req.user.id, { available: true });

    const updatedRide = await Ride.findById(ride._id)
      .populate('riderId', 'name phone')
      .populate('driverId', 'name phone vehicleNumber vehicleType');

    // Notify Rider
    if (req.io) {
      req.io.to(ride.riderId.toString()).emit('ride_status_updated', updatedRide);
    }

    res.json(updatedRide);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 8. Cancel Ride (Rider or Driver)
router.put('/cancel/:id', async (req, res) => {
  try {
    const ride = await Ride.findById(req.params.id);

    if (!ride) {
      return res.status(404).json({ message: 'Ride not found' });
    }

    // Check permissions (must be rider who booked, or driver assigned)
    if (req.user.role === 'rider' && ride.riderId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You cannot cancel someone else\'s ride' });
    }
    if (req.user.role === 'driver' && ride.driverId && ride.driverId.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You cannot cancel a ride assigned to someone else' });
    }

    if (['Completed', 'Cancelled'].includes(ride.status)) {
      return res.status(400).json({ message: 'Ride is already finished or cancelled' });
    }

    ride.status = 'Cancelled';
    await ride.save();

    // Make driver available again if one was assigned
    if (ride.driverId) {
      await Driver.findByIdAndUpdate(ride.driverId, { available: true });
    }

    const updatedRide = await Ride.findById(ride._id)
      .populate('riderId', 'name phone');
    if (ride.driverId) {
      await updatedRide.populate('driverId', 'name phone vehicleNumber vehicleType');
    }

    // Notify both rooms
    if (req.io) {
      req.io.to(ride.riderId.toString()).emit('ride_status_updated', updatedRide);
      if (ride.driverId) {
        req.io.to(ride.driverId.toString()).emit('ride_status_updated', updatedRide);
      }
      req.io.emit('ride_taken', ride._id.toString()); // Remove from other drivers' dashboard
    }

    res.json(updatedRide);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 9. Update Driver Availability Status (Driver)
router.put('/driver/availability', async (req, res) => {
  try {
    if (req.user.role !== 'driver') {
      return res.status(403).json({ message: 'Only drivers can update availability' });
    }

    const { available } = req.body;
    if (available === undefined) {
      return res.status(400).json({ message: 'Availability state is required' });
    }

    const driver = await Driver.findByIdAndUpdate(
      req.user.id,
      { available },
      { new: true }
    ).select('-password');

    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// 10. History (Rider or Driver)
router.get('/history', async (req, res) => {
  try {
    const filter = req.user.role === 'rider' ? { riderId: req.user.id } : { driverId: req.user.id };
    const rides = await Ride.find(filter)
      .populate('riderId', 'name phone')
      .populate('driverId', 'name phone vehicleNumber vehicleType')
      .sort({ createdAt: -1 });

    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
