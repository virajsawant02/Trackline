import express from 'express';
import cors from 'cors';
import { PORT, FRONTEND_ORIGIN } from './config/env.js';
import chatRoutes from './routes/chat.routes.js';

import authRoutes from './routes/auth.routes.js';
import { requireAuth } from './middleware/auth.middleware.js';
import { connectDB } from './config/db.js';

const app = express();

connectDB();

app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api', requireAuth, chatRoutes);

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});