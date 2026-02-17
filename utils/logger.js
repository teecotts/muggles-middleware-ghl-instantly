/**
 * Utility for unified logging.
 */

const logRawEvent = (payload) => {
    console.log(`[RAW_EVENT] [${new Date().toISOString()}]`, JSON.stringify(payload, null, 2));
};

const logNormalizedEvent = (event) => {
    console.log(`[NORMALIZED_EVENT] [${event.timestamp}] ${event.eventType.toUpperCase()} - ${event.email}`);
};

const logSyncResult = (result) => {
    const status = result.success ? 'SUCCESS' : 'FAILURE';
    console.log(`[SYNC_RESULT] [${new Date().toISOString()}] ${status}:`, result.message);
};

const logError = (error, context = '') => {
    console.error(`[ERROR] [${new Date().toISOString()}] ${context}`, error.message);
};

const info = (message) => {
    console.log(`[INFO] [${new Date().toISOString()}] ${message}`);
};

module.exports = {
    logRawEvent,
    logNormalizedEvent,
    logSyncResult,
    logError,
    info
};
