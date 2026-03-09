const express = require('express');
const router = express.Router();

// Mock trending data for the city
const trendingPlaces = [
  { name: 'Lingaraj Temple', category: 'Culture', rating: 4.9, views: 15420 },
  { name: 'Udayagiri and Khandagiri Caves', category: 'Culture', rating: 4.7, views: 12050 },
  { name: 'Esplanade One Mall', category: 'Shopping', rating: 4.6, views: 9800 },
  { name: 'Dhauli Shanti Stupa', category: 'Nature/Culture', rating: 4.8, views: 13000 },
  { name: 'Bocca Cafe', category: 'Dining', rating: 4.5, views: 7600 }
];

router.get('/', (req, res) => {
  // Sort by views to simulate "trending"
  const sorted = trendingPlaces.sort((a, b) => b.views - a.views);
  res.json(sorted);
});

module.exports = router;
