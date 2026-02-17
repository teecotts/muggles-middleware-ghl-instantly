const axios = require('axios');
const logger = require('../utils/logger');

/**
 * GHL API Client Wrapper.
 */

const GHL_BASE_URL = process.env.GHL_BASE_URL || 'https://services.leadconnectorhq.com';
const SYNC_MODE = process.env.SYNC_MODE || 'log_only';

const getClient = () => {
    return axios.create({
        baseURL: GHL_BASE_URL,
        headers: {
            'Authorization': `Bearer ${process.env.GHL_API_KEY}`,
            'Version': '2021-07-28', // GHL API version
            'Content-Type': 'application/json'
        }
    });
};

const request = async (method, url, data = null) => {
    if (SYNC_MODE === 'log_only') {
        logger.info(`[GHL_CLIENT_DRY_RUN] ${method.toUpperCase()} ${url} payload: ${data ? JSON.stringify(data) : 'none'}`);
        return { data: { success: true, dry_run: true } };
    }

    try {
        const client = getClient();
        const response = await client({ method, url, data });
        return response.data;
    } catch (error) {
        const errorData = error.response ? error.response.data : error.message;
        logger.logError(new Error(JSON.stringify(errorData)), `GHL_API_ERROR: ${method} ${url}`);
        throw error;
    }
};

module.exports = {
    request
};
