require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const connectDB = require('./src/db');

const authRoutes = require('./src/routes/auth');
const publicRoutes = require('./src/routes/public');
const studentRoutes = require('./src/routes/student');
const adminRoutes = require('./src/routes/admin');

const app = express();

// CORS: allow your Vercel frontend origin(s). Set FRONTEND_ORIGIN in Render env vars,
// e.g. "https://gsl-nex-tech.vercel.app" (comma-separate multiple origins if needed).
const allowedOrigins = (process.env.FRONTEND_ORIGIN || '*')
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins.includes('*') ? true : allowedOrigins,
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'gsl-nex-tech-api' }));

app.use('/api/auth', authRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', publicRoutes); // /api/courses, /api/internships, /api/certificates/verify, etc.

app.use((req, res) => res.status(404).json({ error: 'Not found' }));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Server error' });
});

const PORT = process.env.PORT || 4000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`GSL Nex Tech API running on port ${PORT}`));
}).catch(err => {
  console.error('Failed to connect to MongoDB:', err.message);
  process.exit(1);
});
