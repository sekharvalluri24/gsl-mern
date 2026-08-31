// Point this at your deployed Render backend URL.
// Locally, if you run the backend on port 4000, leave the localhost fallback.
window.GSL_API_BASE = window.GSL_API_BASE || (
  location.hostname === 'localhost' || location.hostname === '127.0.0.1'
    ? 'http://localhost:4000'
    : 'https://YOUR-RENDER-SERVICE-NAME.onrender.com' // <-- replace after deploying to Render
);
