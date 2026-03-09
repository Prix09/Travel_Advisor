const express = require('express');
const router = express.Router();
const Preferences = require('../models/Preferences');

router.post('/', async (req, res) => {
  try {
    const { userId, interests, distance } = req.body;
    if (!userId || !interests || !distance)
      return res.status(400).json({ message: 'All fields are required' });

    const saved = await Preferences.findOneAndUpdate(
      { userId },
      { interests, distance },
      { upsert: true, new: true }
    );
    res.json({ message: 'Preferences saved', data: saved });
  } catch(error) {
    console.error('Error saving preferences:', error);
    res.status(500).json({ message: 'Internal server error while saving preferences' });
  }
});

module.exports = router;
