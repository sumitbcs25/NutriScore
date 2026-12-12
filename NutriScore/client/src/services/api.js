import axios from "axios";

const API = axios.create({
  // On Vercel, set VITE_API_URL to your Render URL ending in /api.
  // Locally, it falls back to the Express development server.
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json"
  }
});

export default API;
