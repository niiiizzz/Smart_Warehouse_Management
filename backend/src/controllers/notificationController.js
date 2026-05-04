const notificationModel = require('../models/notificationModel');

const getNotifications = async (req, res, next) => {
  try {
    const notifications = await notificationModel.findAll(req.user?.id);
    res.json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
};

const markRead = async (req, res, next) => {
  try {
    const updated = await notificationModel.markRead(req.params.id);
    if (!updated) return res.status(404).json({ success: false, message: 'Notification not found.' });
    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

const markAllRead = async (req, res, next) => {
  try {
    await notificationModel.markAllRead();
    res.json({ success: true, message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};

const getUnreadCount = async (req, res, next) => {
  try {
    const count = await notificationModel.getUnreadCount();
    res.json({ success: true, data: { count } });
  } catch (error) {
    next(error);
  }
};

module.exports = { getNotifications, markRead, markAllRead, getUnreadCount };
