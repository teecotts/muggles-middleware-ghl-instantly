const ghlClient = require('./ghlClient');
const logger = require('../utils/logger');

/**
 * GHL Synchronization Service.
 * Implements business logic for syncing Instantly events to GHL.
 */

const LOCATION_ID = process.env.GHL_LOCATION_ID;

/**
 * Finds or creates a contact in GHL by email.
 */
const findOrCreateContact = async (email) => {
    try {
        // 1. Try to find contact
        const searchResult = await ghlClient.request('get', `/contacts/?locationId=${LOCATION_ID}&query=${email}`);

        if (searchResult.contacts && searchResult.contacts.length > 0) {
            return searchResult.contacts[0].id;
        }

        // 2. Create if not found
        const createResult = await ghlClient.request('post', '/contacts/', {
            locationId: LOCATION_ID,
            email: email
        });

        return createResult.contact.id;
    } catch (error) {
        logger.logError(error, `findOrCreateContact for ${email}`);
        throw error;
    }
};

/**
 * Updates contact custom fields.
 */
const updateContactFields = async (contactId, event) => {
    const { campaignId, eventType, timestamp } = event;

    // In real usage, you'd need the field IDs for these custom fields
    // For now, using placeholders as per requirements
    const payload = {
        customFields: [
            { id: 'instantly_campaign_id', value: campaignId },
            { id: 'last_instantly_event', value: eventType },
            { id: 'last_event_date', value: timestamp }
        ]
    };

    return await ghlClient.request('put', `/contacts/${contactId}`, payload);
};

/**
 * Creates or updates an opportunity.
 */
const upsertOpportunity = async (contactId, email, stageName) => {
    // Map stageName to pipeline stage ID (simplified for this implementation)
    const pipelineMapping = {
        'Contacted': 'pipeline_stage_contacted_id',
        'Replied': 'pipeline_stage_replied_id'
    };

    const stageId = pipelineMapping[stageName];

    const payload = {
        pipelineId: 'partner_pipeline_id',
        locationId: LOCATION_ID,
        contactId: contactId,
        name: `Lead: ${email}`,
        status: 'open',
        stageId: stageId
    };

    // Note: In real GHL API, you'd check for existing opportunity first to update instead of create
    return await ghlClient.request('post', '/opportunities/', payload);
};

/**
 * Appends a message to a GHL conversation.
 */
const appendConversationMessage = async (contactId, email, message) => {
    // 1. Find or create conversation thread ID for this contact
    // (Simplified logic: GHL often handles thread mapping by contactId)
    const payload = {
        type: 'TYPE_SMS', // or TYPE_EMAIL based on context
        contactId: contactId,
        body: message,
        direction: 'inbound'
    };

    return await ghlClient.request('post', `/conversations/messages`, payload);
};

/**
 * Main sync entry point.
 */
const syncToGHL = async (event) => {
    const { eventType, email, message } = event;

    try {
        // 1. Find/Create Contact
        const contactId = await findOrCreateContact(email);

        // 2. Always Update Custom Fields
        await updateContactFields(contactId, event);

        // 3. Conditional Actions based on eventType
        switch (eventType) {
            case 'sent':
                await upsertOpportunity(contactId, email, 'Contacted');
                break;

            case 'replied':
                await upsertOpportunity(contactId, email, 'Replied');
                if (message) {
                    await appendConversationMessage(contactId, email, message);
                }
                break;

            case 'bounced':
                // For bounced, typically add a tag or mark DND
                await ghlClient.request('post', `/contacts/${contactId}/tags`, { tags: ['invalid'] });
                break;

            case 'opened':
                // For opened, add an engagement tag
                await ghlClient.request('post', `/contacts/${contactId}/tags`, { tags: ['engagement'] });
                break;
        }

        return { success: true, message: `Synced ${eventType} for ${email} to GHL` };
    } catch (error) {
        return { success: false, message: `Failed to sync to GHL: ${error.message}` };
    }
};

module.exports = {
    syncToGHL
};
