/**
 * Normalizes Instantly webhook events into a standardized internal format.
 */
const normalizeInstantlyEvent = (payload) => {
  const { event_type, email, campaign_id, body_text, timestamp } = payload;

  // Map Instantly event types to internal event types
  const eventMapping = {
    'email_sent': 'sent',
    'email_opened': 'opened',
    'email_replied': 'replied',
    'email_bounced': 'bounced'
  };

  const eventType = eventMapping[event_type] || 'unknown';
  const finalEmail = email || payload.lead_email || 'unknown';
  const finalCampaignId = campaign_id || 'unknown';

  return {
    source: 'instantly',
    eventType,
    email: finalEmail,
    campaignId: finalCampaignId,
    message: body_text || null,
    timestamp: timestamp || new Date().toISOString(),
    rawPayload: payload
  };
};

module.exports = {
  normalizeInstantlyEvent
};
