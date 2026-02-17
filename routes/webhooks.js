const express = require('express');
const router = express.Router();
const instantlyNormalizer = require('../services/instantlyNormalizer');
const dedupeStore = require('../services/dedupeStore');
const ghlSync = require('../services/ghlSync');
const logger = require('../utils/logger');

/**
 * Instantly Webhook Receiver
 */
router.post('/instantly', (req, res) => {
    const payload = req.body;

    // 1. Immediately return 200 OK
    res.status(200).json({ status: 'received' });

    // 2. Process asynchronously
    process.nextTick(async () => {
        try {
            // Log raw event
            logger.logRawEvent(payload);

            // Normalize
            const normalizedEvent = instantlyNormalizer.normalizeInstantlyEvent(payload);
            logger.logNormalizedEvent(normalizedEvent);

            // Validate critical fields
            if (normalizedEvent.email === 'unknown') {
                logger.info('Skipping event due to missing email');
                return;
            }

            // Deduplicate (especially for replies)
            if (dedupeStore.isDuplicate(normalizedEvent)) {
                logger.info(`Duplicate event detected, skipping sync: ${normalizedEvent.eventType} for ${normalizedEvent.email}`);
                return;
            }

            // Sync to GHL
            const syncResult = await ghlSync.syncToGHL(normalizedEvent);
            logger.logSyncResult(syncResult);

        } catch (error) {
            logger.logError(error, 'Webhook Processing Error');
        }
    });
});

module.exports = router;
