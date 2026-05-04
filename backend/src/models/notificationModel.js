const { v4: uuidv4 } = require('uuid');
const { db, inMemoryStore } = require('../config/cosmos');

class NotificationModel {
  async findAll(userId = null) {
    if (db.isDemoMode()) {
      let notifs = [...inMemoryStore.notifications].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      return notifs;
    }
    const container = db.getContainer('notifications');
    const { resources } = await container.items.query('SELECT * FROM c ORDER BY c.createdAt DESC').fetchAll();
    return resources;
  }

  async create(data) {
    const notif = {
      id: uuidv4(),
      ...data,
      read: false,
      createdAt: new Date().toISOString(),
    };
    if (db.isDemoMode()) {
      inMemoryStore.notifications.push(notif);
      return notif;
    }
    const container = db.getContainer('notifications');
    const { resource } = await container.items.create(notif);
    return resource;
  }

  async markRead(id) {
    if (db.isDemoMode()) {
      const notif = inMemoryStore.notifications.find(n => n.id === id);
      if (notif) notif.read = true;
      return notif;
    }
    const container = db.getContainer('notifications');
    const { resources } = await container.items
      .query({ query: 'SELECT * FROM c WHERE c.id = @id', parameters: [{ name: '@id', value: id }] })
      .fetchAll();
    const existing = resources[0];
    if (!existing) return null;
    const updated = { ...existing, read: true };
    const { resource } = await container.item(id, existing.userId || 'system').replace(updated);
    return resource;
  }

  async markAllRead() {
    if (db.isDemoMode()) {
      inMemoryStore.notifications.forEach(n => n.read = true);
      return true;
    }
    return true;
  }

  async getUnreadCount() {
    if (db.isDemoMode()) {
      return inMemoryStore.notifications.filter(n => !n.read).length;
    }
    const container = db.getContainer('notifications');
    const { resources } = await container.items
      .query('SELECT VALUE COUNT(1) FROM c WHERE c.read = false')
      .fetchAll();
    return resources[0] || 0;
  }
}

module.exports = new NotificationModel();
