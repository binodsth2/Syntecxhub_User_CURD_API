const express = require('express');
const mongoose = require('mongoose');
require('dotenv').config(); // For environment variables

const app = express();

// Middleware
app.use(express.json());

// MongoDB Connection
const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/userdb';

mongoose.connect(mongoURI)
  .then(() => console.log('✓ MongoDB connected successfully'))
  .catch(err => {
    console.error('✗ MongoDB connection failed:', err.message);
    process.exit(1); // Exit if connection fails
  });

// Models and Routes
require('./model/User'); // Register the model
const userRoutes = require('./routes/userRoutes');
app.use('/api/users', userRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('User CRUD API is running');
});

// MongoDB Connection Status Check
app.get('/api/status', (req, res) => {
  const mongooseState = mongoose.connection.readyState;
  
  const states = {
    0: { status: 'Disconnected', color: '❌' },
    1: { status: 'Connected', color: '✅' },
    2: { status: 'Connecting', color: '⏳' },
    3: { status: 'Disconnecting', color: '⏳' }
  };

  const currentState = states[mongooseState];
  
  res.json({
    message: `${currentState.color} MongoDB ${currentState.status}`,
    mongodbConnected: mongooseState === 1,
    connectionState: mongooseState,
    timestamp: new Date()
  });
});

// Test POST - Create a test user
app.post('/api/test', async (req, res) => {
  try {
    const User = mongoose.model('User');
    
    const testUser = new User({
      name: 'Test User',
      email: `test${Date.now()}@example.com`,
      age: 25,
      isActive: true
    });
    
    const savedUser = await testUser.save();

    console.log('✓ Test user created successfully:', savedUser);
    res.status(201).json({
      success: true,
      message: '✅ Database connection working! User created successfully',
      user: savedUser
    });
    
  } catch (error) {
    console.error('✗ Error creating test user:', error.message);
    res.status(500).json({ 
      success: false,
      message: '❌ Database test failed',
      error: error.message 
    });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});