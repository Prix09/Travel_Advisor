const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const preferenceRoutes = require('./routes/preferences');
const recommendationRoutes = require('./routes/recommendations');
const trendingRoutes = require('./routes/trending');
const chatRoutes = require('./routes/chat');
const wishlistRoutes = require('./routes/wishlist');
const itineraryRoutes = require('./routes/itinerary');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

app.use('/api/auth', authRoutes);
app.use('/api/preferences', preferenceRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/trending', trendingRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/itinerary', itineraryRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/crowds', (req, res) => {
   const hour = new Date().getHours();
   let status = "Not busy";
   if (hour >= 17 && hour <= 21) status = "Very Busy (Peak Hours)";
   else if (hour >= 12 && hour <= 14) status = "Moderately Busy";
   res.json({ message: `Current crowd prediction: ${status}. Usually packed between 5 PM and 8 PM.` });
});

// Fallback route for static frontend
app.get(/^\/(?!api).*/, (req, res) => {
  const filePath = path.join(__dirname, '../public', req.path === '/' ? 'index.html' : req.path);
  res.sendFile(filePath);
});

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => {
  console.log('✅ MongoDB connected');
  app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
}).catch(err => {
  console.error('❌ MongoDB connection error:', err);
});
