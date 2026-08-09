import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import { connectDB, disconnectDB } from './config/db.js';

import authRoutes from './routes/authRoutes.js';
import postRoutes from './routes/postRoutes.js';
import commentRoutes from './routes/commentRoutes.js';
import analyticsRoutes from './routes/analyticsRoutes.js';

const app = express();
const PORT = process.env.PORT || 8000;

// ============= Middleware =============
app.use(express.json());

const corsOrigins = (process.env.CORS_ORIGINS || '*').split(',');
app.use(
  cors({
    origin: corsOrigins.includes('*') ? true : corsOrigins,
    credentials: true,
  })
);

// ============= Routes (all mounted under /api, matching the FastAPI api_router prefix) =============
app.use('/api', authRoutes);
app.use('/api', postRoutes);
app.use('/api', commentRoutes);
app.use('/api', analyticsRoutes);

app.get('/api', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

// ============= 404 handler =============
app.use((req, res) => {
  res.status(404).json({ detail: 'Not found' });
});

// ============= Error handler =============
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ detail: err.message || 'Internal server error' });
});

// ============= Startup / graceful shutdown (equivalent of FastAPI lifespan) =============
async function start() {
  await connectDB();
  const server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });

  const shutdown = async () => {
    console.log('Shutting down...');
    server.close();
    await disconnectDB();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();

export default app;
