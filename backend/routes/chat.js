const express = require('express');
const router = express.Router();

const chatCache = new Map();

router.post('/', async (req, res) => {
  const { message } = req.body;
  
  if (!message) {
      return res.status(400).send('Message is required');
  }

  if (chatCache.has(message)) {
      return res.send(chatCache.get(message));
  }

  try {
    const response = await fetch('http://127.0.0.1:11434/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'phi3:mini',
        prompt: `User: ${message}\nShort, direct answer.`,
        stream: true, 
        options: {
          num_predict: 150, 
          num_ctx: 256, 
          temperature: 0, 
          num_thread: 8, // Hardware acceleration
          stop: ["\n\n", "User:", "Assistant:"]
        },
        keep_alive: "60m" 
      })
    });

    if (!response.ok) throw new Error("Ollama error");

    let fullText = "";
    res.setHeader('Content-Type', 'text/plain');
    const reader = response.body.getReader();
    const decoder = new TextDecoder();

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
        } catch (e) {}
      }
    }
    chatCache.set(message, fullText);
    res.end();
  } catch (err) {
    console.error(err);
    res.status(500).send("AI error");
  }
});

module.exports = router;
