const mongoose = require('mongoose');

const preferenceSchema = new mongoose.Schema({
  userId: String,
  interests: [String],
  distance: Number
});

module.exports = mongoose.model('Preferences', preferenceSchema);
