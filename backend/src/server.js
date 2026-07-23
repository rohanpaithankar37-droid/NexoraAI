const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const rateLimit = require('express-rate-limit');
const { connectDB } = require('./config/db');
const errorHandler = require('./middleware/errorMiddleware');

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  message: 'Too many requests from this IP, please try again after 15 minutes.'
});
app.use('/api', limiter);

// Serve Uploads Directory statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Register Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/dataset', require('./routes/datasetRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/predict', require('./routes/predictRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/report', require('./routes/reportRoutes'));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'online', service: 'NexoraAI Node.js Backend API' });
});

// Central Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

// Connect DB and Start Server
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`NexoraAI Backend API Server running on port ${PORT}`);
  });
});
