const express = require('express');
const router = express.Router();
const Preferences = require('../models/Preferences');

// Let's reuse the mock places from recommendations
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

const itineraryCache = new Map();

router.post('/', async (req, res) => {
  const { userId, days, budget } = req.body;
  
  if (!userId || !days || !budget) {
      return res.status(400).json({ error: "Missing parameters" });
  }

  const cacheKey = `${userId}-${days}-${budget}`;
  if (itineraryCache.has(cacheKey)) {
      return res.send(itineraryCache.get(cacheKey));
  }

  try {
      const pref = await Preferences.findOne({ userId });
      const availablePlaces = places.map(p => `${p.name} (${p.interest}, ${p.price})`).join(', ');
      
      const prompt = `Write COMPLETE ${days}-day plan for Bhubaneswar. Budget: ${budget}. 
Interests: ${(pref ? pref.interests : ['general']).join(', ')}.
Places: ${availablePlaces}.
Format: Day X: [Morning, Afternoon, Evening]. 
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
                  num_predict: 500, 
                  num_ctx: 512, 
                  temperature: 0, 
                  num_thread: 8,
                  top_k: 1
              }
          })
      });

      if (!ollamaRes.ok) throw new Error("Ollama API responded with " + ollamaRes.status);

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
              if (line.trim()) {
                  try {
                      const json = JSON.parse(line);
                      if (json.response) {
                          fullText += json.response;
                          res.write(json.response);
                      }
                  } catch(e) {}
              }
          }
      }
      itineraryCache.set(cacheKey, fullText);
      res.end();

  } catch(err) {
      console.error(err);
      res.status(500).json({ error: "Failed to generate itinerary. Ensure Ollama is running." });
  }
});

module.exports = router;
