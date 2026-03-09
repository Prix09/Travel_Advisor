const express = require('express');
const router = express.Router();
const Wishlist = require('../models/Wishlist');

// Save a place
router.post('/', async (req, res) => {
  try {
    const { userId, placeName, placeCategory } = req.body;
    let item = await Wishlist.findOne({ userId, placeName });
    if (item) {
       return res.status(400).json({ message: "Already in wishlist" });
    }
    const newItem = new Wishlist({ userId, placeName, placeCategory });
    await newItem.save();
    res.status(201).json(newItem);
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user wishlist
router.get('/:userId', async (req, res) => {
  try {
    const list = await Wishlist.find({ userId: req.params.userId }).sort({ savedAt: -1 });
    res.json(list);
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});

// Update notes and ratings
router.put('/:id', async (req, res) => {
  try {
    const { notes, rating } = req.body;
    const item = await Wishlist.findByIdAndUpdate(req.params.id, { notes, rating }, { new: true });
    res.json(item);
  } catch(err) {
    res.status(500).json({ error: err.message });
  }
});

// Default export
module.exports = router;
