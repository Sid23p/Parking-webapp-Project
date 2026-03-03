// 1. Load Environment Variables (Security First!)
require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('./config');

// Import Models
const User = require('./models/User');
const ParkingSpace = require('./models/ParkingSpace');
const Reservation = require('./models/Reservation');
const isAuth = require('./middleware/is-auth');

const app = express();
// Use the PORT from your .env file (likely 5001), or default to 5001
const port = process.env.PORT || 5001;

// ==========================
// MIDDLEWARE
// ==========================
// Allow your Frontend (localhost:3001) to talk to this Backend
app.use(cors({ origin: 'http://localhost:3001', credentials: true }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ==========================
// DATABASE CONNECTION
// ==========================
// We use the variable from .env so your password isn't in the code
const mongoURI = process.env.MONGO_URI;

if (!mongoURI) {
  console.error('FATAL ERROR: MONGO_URI is missing. Check your .env file!');
  process.exit(1);
}

mongoose.connect(mongoURI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch(err => console.log('❌ MongoDB connection error:', err));

// ==========================
// ROUTES
// ==========================

// 1. Test Route
app.get('/', (req, res) => {
  res.send('Parking App Backend is Running!');
});

// 2. Register User
app.post('/api/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all fields' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({ name, email, password: hashedPassword });
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: { id: user._id, name: user.name, email: user.email }
    });
  } catch (error) {
    console.error('Registration Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 3. Login User
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const payload = { id: user._id, name: user.name, email: user.email };

    jwt.sign(payload, config.secretOrKey, { expiresIn: 3600 }, (err, token) => {
      if (err) throw err;
      res.json({ success: true, token: 'Bearer ' + token });
    });
  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// 4. Get User Profile (Protected)
app.get('/api/profile', isAuth, (req, res) => {
  res.json({ success: true, user: req.user });
});

// ==========================
// PARKING LOGIC (Phase C)
// ==========================

// 5. Get All Parking Spaces (Public)
app.get('/api/parking/spaces', async (req, res) => {
  try {
    const spaces = await ParkingSpace.find().sort({ zone: 1 });
    res.json({ success: true, spaces });
  } catch (error) {
    console.error('Error fetching spaces:', error);
    res.status(500).json({ success: false, message: 'Could not load spaces' });
  }
});

// 6. Reserve a Space (Protected, time-bound with overlap prevention)
app.post('/api/parking/reserve/:id', isAuth, async (req, res) => {
  try {
    const spaceId = req.params.id;
    const userId = req.user.id;
    const { startTime, endTime } = req.body;

    if (!startTime || !endTime) {
      return res.status(400).json({
        success: false,
        message: 'startTime and endTime are required for a reservation.',
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return res.status(400).json({
        success: false,
        message: 'startTime and endTime must be valid dates.',
      });
    }

    if (end <= start) {
      return res.status(400).json({
        success: false,
        message: 'endTime must be after startTime.',
      });
    }

    const space = await ParkingSpace.findById(spaceId);
    if (!space) {
      return res.status(404).json({ success: false, message: 'Space not found' });
    }

    // Overlap prevention: new [start, end) must NOT intersect any existing active reservation
    // Overlap condition: start < existing.endTime && end > existing.startTime
    const overlapping = await Reservation.findOne({
      parkingSpace: spaceId,
      status: 'active',
      startTime: { $lt: end },
      endTime: { $gt: start },
    });

    if (overlapping) {
      return res.status(400).json({
        success: false,
        message: 'Requested time range overlaps an existing active reservation for this space.',
      });
    }

    const BASE_RATE_PER_HOUR = 10; // adjust as needed
    const msDiff = end.getTime() - start.getTime();
    const hours = Math.ceil(msDiff / (1000 * 60 * 60));
    const totalFare = BASE_RATE_PER_HOUR * hours;

    const reservation = await Reservation.create({
      user: userId,
      parkingSpace: spaceId,
      startTime: start,
      endTime: end,
      totalFare,
      status: 'active',
    });

    res.json({
      success: true,
      message: 'Space reserved successfully',
      reservation,
    });
  } catch (error) {
    console.error('Reservation Error:', error);
    res.status(500).json({ success: false, message: 'Reservation failed' });
  }
});

// 7. Seed Database (Run once to create spots)
app.get('/api/seed', async (req, res) => {
  try {
    await ParkingSpace.deleteMany({});
    const spaces = [];
    for (let i = 1; i <= 10; i++) {
      //DELETE THIS ---> spaces.push({ zone: `A${i}`, isAvailable: true });
      spaces.push({ zone: `A${i}`, label: `A${i}`, isAvailable: true }); 
    }
    await ParkingSpace.insertMany(spaces);
    res.json({ success: true, message: 'Database reset! Created 10 spaces.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 8. Report a Space (Protected, rewards foundation)
app.post('/api/parking/report/:id', isAuth, async (req, res) => {
  try {
    const spaceId = req.params.id;
    const userId = req.user.id;

    const space = await ParkingSpace.findById(spaceId);
    if (!space) {
      return res.status(404).json({ success: false, message: 'Space not found' });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $inc: { rewardPoints: 10 } },
      { new: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Report received. Reward points granted.',
      rewardPoints: updatedUser?.rewardPoints ?? null,
    });
  } catch (error) {
    console.error('Report Error:', error);
    res.status(500).json({ success: false, message: 'Could not process report' });
  }
});

// ==========================
// START SERVER
// ==========================
app.listen(port, () => {
  console.log(`🚀 Server is running on http://localhost:${port}`);
});