require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const logger = require('./utils/logger');
const webhookRoutes = require('./routes/webhooks');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Static Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Webhook Routes
app.use('/webhooks', webhookRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    logger.logError(err, 'Unhandled Server Error');
    res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () => {
    logger.info(`Muggles Middleware listening on port ${PORT}`);
    logger.info(`SYNC_MODE: ${process.env.SYNC_MODE || 'log_only'}`);
});

module.exports = app;
