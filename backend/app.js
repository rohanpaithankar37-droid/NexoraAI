const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const compression = require('compression');
const path = require('path');

const app = express();

// Security middleware
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());

// Ingest routes
app.use('/api/auth', require('./src/routes/authRoutes'));
app.use('/api/datasets', require('./src/routes/datasetRoutes'));
app.use('/api/analytics', require('./src/routes/analyticsRoutes'));
app.use('/api/dashboard', require('./src/routes/dashboardRoutes'));
app.use('/api/models', require('./src/routes/modelRoutes'));
app.use('/api/ai', require('./src/routes/aiRoutes'));
app.use('/api/saas', require('./src/routes/saasRoutes'));
app.use('/api/collaboration', require('./src/routes/collaborationRoutes'));
app.use('/api/health', require('./src/routes/healthRoutes'));
app.use('/api/security', require('./src/routes/securityRoutes'));
app.use('/api/agents', require('./src/routes/agentRoutes'));
app.use('/api/enterprise', require('./src/routes/enterpriseRoutes'));

if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
}

app.use((req, res, next) => {
  res.status(404).json({
    status: 'error',
    message: `Can't find ${req.originalUrl} on this server`
  });
});

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    status: 'error',
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;
