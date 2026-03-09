const express = require('express');
const router = express.Router();
const Preferences = require('../models/Preferences');

// Static recommendations for Bhubaneswar with Coordinates
const places = [
  { name: 'Dalma Restaurant', interest: 'Dining', distance: 3, lat: 20.2736, lng: 85.831, rating: 4.8, price: '$$' },
  { name: 'Truptee Veg Restaurant', interest: 'Dining', distance: 4, lat: 20.2831, lng: 85.8234, rating: 4.2, price: '$' },
  { name: 'Mayfair Lagoon Dining', interest: 'Dining', distance: 6, lat: 20.2988, lng: 85.8196, rating: 4.9, price: '$$$' },
  { name: 'Pathani Samanta Planetarium', interest: 'Science', distance: 5, lat: 20.3023, lng: 85.8284, rating: 4.5, price: '$' },
  { name: 'Regional Science Centre', interest: 'Science', distance: 7, lat: 20.3015, lng: 85.8273, rating: 4.4, price: '$' },
  { name: 'Odisha State Museum', interest: 'Culture', distance: 4, lat: 20.2526, lng: 85.8427, rating: 4.6, price: '$' },
  { name: 'Ekamra Haat (Handicrafts & Culture Hub)', interest: 'Culture', distance: 5, lat: 20.2829, lng: 85.8364, rating: 4.3, price: '$' },
  { name: 'Raghurajpur Artisan Village', interest: 'Culture', distance: 14, lat: 19.8517, lng: 85.8322, rating: 4.8, price: '$$' },
  { name: 'Nandankanan Zoological Park', interest: 'Nature', distance: 10, lat: 20.3957, lng: 85.8184, rating: 4.7, price: '$$' },
  { name: 'Kanjia Lake', interest: 'Nature', distance: 9, lat: 20.3982, lng: 85.8166, rating: 4.5, price: '$' },
  { name: 'Biju Patnaik Park', interest: 'Nature', distance: 3, lat: 20.2638, lng: 85.8239, rating: 4.3, price: '$' }
];

router.get('/:userId', async (req, res) => {
  try {
    const pref = await Preferences.findOne({ userId: req.params.userId });
    if (!pref) return res.status(404).json({ message: 'Preferences not found' });

    const recommendations = {};
    const minRating = parseFloat(req.query.minRating) || 0;
    const maxPriceText = req.query.maxPrice || '$$$'; 
    const priceMap = { '$': 1, '$$': 2, '$$$': 3 };
    const reqPriceLvl = priceMap[maxPriceText] || 3;

    pref.interests.forEach(category => {
      const categoryMatches = places.filter(place => {
         const placePriceLvl = priceMap[place.price] || 1;
         return place.interest.toLowerCase() === category.toLowerCase() && 
                (!pref.distance || place.distance <= pref.distance) &&
                (place.rating >= minRating) &&
                (placePriceLvl <= reqPriceLvl);
      });
      if(categoryMatches.length > 0) {
        recommendations[category] = categoryMatches;
      }
    });

    res.json(recommendations);
  } catch(error) {
    console.error('Error fetching recommendations:', error);
    res.status(500).json({ message: 'Internal server error while fetching recommendations' });
  }
});

// CONSISTENT BATCH ENDPOINT: Single request for all cards = Guaranteed consistency
const explanationCache = new Map();

router.post('/explain', async (req, res) => {
  const { items } = req.body; 
  if (!items || !items.length) return res.send("");

  const cacheKey = items.map(i => i.name).sort().join('|');
  if (explanationCache.has(cacheKey)) {
      return res.send(explanationCache.get(cacheKey));
  }

  try {
    const listString = items.map(i => i.name).join(', ');
    const prompt = `Task: Write 1 ultra-short sentence why to visit. 
FORMAT: "Name: Sentence" 
PLACES: ${listString}
NO INTRO.`;

    const ollamaRes = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'phi3:mini',
        prompt: prompt,
        stream: true,
        keep_alive: "60m",
        options: {
          num_predict: 200, 
          num_ctx: 256, 
          temperature: 0,
          num_thread: 8,
          top_k: 1
        }
      })
    });

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    const reader = ollamaRes.body.getReader();
    const decoder = new TextDecoder();

    let fullText = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value, { stream: true });
      const lines = chunk.split('\n');
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const json = JSON.parse(line);
          if (json.response) {
            fullText += json.response;
            res.write(json.response);
          }
        } catch(e) {}
      }
    }
    explanationCache.set(cacheKey, fullText);
    res.end();
  } catch (err) {
    console.error('AI Batch Explanation Error:', err);
    res.status(500).send('Great spot for your visit!');
  }
});

module.exports = router;
