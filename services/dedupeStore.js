/**
 * Simple in-memory deduplication store.
 * In a multi-node production environment, this should be replaced with Redis.
 */

const cache = new Map();
const TTL_MS = 1000 * 60 * 60; // 1 hour TTL

const isDuplicate = (event) => {
    const { eventType, email, campaignId, timestamp, message } = event;

    // Create a unique key for the event
    // Using a hash of the message or timestamp to ensure uniqueness for specific events
    const key = `${eventType}:${email}:${campaignId}:${timestamp}:${message ? Buffer.from(message).toString('base64').substring(0, 20) : ''}`;

    if (cache.has(key)) {
        return true;
    }

    // Add to cache with TTL
    cache.set(key, Date.now());

    // Simple cleanup for memory management
    if (cache.size > 1000) {
        const now = Date.now();
        for (const [k, v] of cache.entries()) {
            if (now - v > TTL_MS) {
                cache.delete(k);
            }
        }
    }

    return false;
};

module.exports = {
    isDuplicate
};
