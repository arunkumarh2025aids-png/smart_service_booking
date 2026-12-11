const Notification = require('../models/Notification');

/**
 * Create an in-app notification safely without failing the parent request on non-critical errors.
 */
const createNotification = async ({
  userId,
  title,
  message,
  type = 'booking',
  relatedBookingId = null,
}) => {
  if (!userId) return null;
  try {
    return await Notification.create({
      userId,
      title,
      message,
      type,
      relatedBookingId,
    });
  } catch (error) {
    console.error(`[Notification] Failed to create notification: ${error.message}`);
    return null;
  }
};

module.exports = {
  createNotification,
};

