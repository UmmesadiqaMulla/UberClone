require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const rideRoutes = require('./routes/rides');

const app = express();
const server = http.createServer(app);

// Initialize Socket.io with permissive CORS for development
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  }
});

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/uber_clone';

// Middleware
app.use(cors());
app.use(express.json());

// Attach socket.io server instance to request object so routes can access it
app.use((req, res, next) => {
  req.io = io;
  next();
});

// HTTP Routes
app.use('/api/auth', authRoutes);
app.use('/api/rides', rideRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Uber Clone Backend is running' });
});

// Socket.io Real-Time Event Handlers
io.on('connection', (socket) => {
  console.log(`New connection: ${socket.id}`);

  // Rider/Driver joins their private room for targeted notifications
  socket.on('join_room', (userId) => {
    socket.join(userId);
    console.log(`User/Driver with ID ${userId} joined room ${userId}`);
  });

  // Driver shares their live location updates (simulated car movement)
  // This allows the rider map to update the driver's location in real-time
  socket.on('driver_location_update', ({ rideId, lat, lng }) => {
    // Broadcast driver location to the specific rider's room
    io.to(rideId).emit('driver_location_changed', { lat, lng });
  });

  // Driver joins a specific ride room to communicate directly with rider
  socket.on('join_ride_room', (rideId) => {
    socket.join(rideId);
    console.log(`Socket joined ride room: ${rideId}`);
  });

  socket.on('disconnect', () => {
    console.log(`Disconnected: ${socket.id}`);
  });
});

// Connect to MongoDB & Start Server
mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('Successfully connected to MongoDB.');
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB database connection error:', err);
    console.warn('NOTE: Please make sure MongoDB is running locally on your computer (e.g. via MongoDB Compass/Server).');
    process.exit(1);
  });
