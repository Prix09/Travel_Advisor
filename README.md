# Travel Advisor 🌍

A high-performance AI-driven Travel Advisor with near-instant response times for chatbots, itineraries, and destination insights.

## Features 🚀
- **AI Chatbot**: Intelligent assistant for quick travel queries.
- **AI Itinerary Planner**: Generates complete 1-3 day travel plans in seconds.
- **Personalized Recommendations**: Tailored suggestions based on user interests.
- **Wishlist System**: Save your favorite spots and add personal notes.
- **Admin Dashboard**: Analytics on user interests and popular destinations.

## Performance Optimizations ⚡
This project has undergone extensive optimization (Phases 1-9):
- **Backend Caching**: Repeated AI queries are instant (0ms delay).
- **Hardware Acceleration**: Optimized for multi-threaded generation (`num_thread: 8`).
- **Streaming UI**: Smooth, real-time AI responses with throttled markdown rendering.
- **Truncation Prevention**: Fine-tuned model parameters (`num_predict`, `num_ctx`) for complete answers.
- **Persistent Memory**: Extended model `keep_alive` to 60 minutes.

## Tech Stack 🛠️
- **Frontend**: HTML5, CSS3 (Vanilla), JavaScript, Marked.js (Markdown).
- **Backend**: Node.js, Express.
- **Database**: MongoDB (Mongoose).
- **AI Engine**: Ollama (Phi-3 Mini).

## Setup ⚙️
1. Clone the repository.
2. Install dependencies: `cd backend && npm install`.
3. Configure your `.env` in the `backend` folder:
   ```env
   MONGO_URI=mongodb://localhost:27017/travelAdvisorDB
   PORT=5000
   JWT_SECRET=your_secret_key
   ```
4. Start the server: `npm start`.
5. Ensure Ollama is running locally with the `phi3:mini` model.
