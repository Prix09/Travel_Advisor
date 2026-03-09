const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Wishlist = require('../models/Wishlist');
const Preferences = require('../models/Preferences');

router.get('/stats', async (req, res) => {
   try {
      const totalUsers = await User.countDocuments();
      const totalSaved = await Wishlist.countDocuments();
      
      const allPrefs = await Preferences.find();
      let interestCounts = {};
      allPrefs.forEach(p => {
         p.interests.forEach(i => {
           interestCounts[i] = (interestCounts[i] || 0) + 1;
         });
      });
      
      const topInterests = Object.entries(interestCounts).sort((a,b) => b[1] - a[1]).slice(0, 5);

      const allWishlists = await Wishlist.find();
      let placeCounts = {};
      allWishlists.forEach(w => {
         placeCounts[w.placeName] = (placeCounts[w.placeName] || 0) + 1;
      });
      const topPlaces = Object.entries(placeCounts).sort((a,b) => b[1] - a[1]).slice(0, 5);

      res.json({
         totalUsers,
         totalSaved,
         topInterests: topInterests.map(i => ({ name: i[0], count: i[1] })),
         topPlaces: topPlaces.map(p => ({ name: p[0], count: p[1] }))
      });
   } catch(e) {
      res.status(500).json({ error: e.message });
   }
});

module.exports = router;
