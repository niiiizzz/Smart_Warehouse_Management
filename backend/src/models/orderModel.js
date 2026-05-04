const { v4: uuidv4 } = require('uuid');
const { db, inMemoryStore } = require('../config/cosmos');

class OrderModel {
  async findAll(filters = {}) {
    if (db.isDemoMode()) {
      let orders = [...inMemoryStore.orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      if (filters.type) orders = orders.filter(o => o.type === filters.type);
      if (filters.status) orders = orders.filter(o => o.status === filters.status);
      return orders;
    }
    const container = db.getContainer('orders');
    const { resources } = await container.items.query('SELECT * FROM c ORDER BY c.createdAt DESC').fetchAll();
    return resources;
  }

  async findById(id) {
    if (db.isDemoMode()) {
      return inMemoryStore.orders.find(o => o.id === id) || null;
    }
    const container = db.getContainer('orders');
    const { resources } = await container.items
      .query({ query: 'SELECT * FROM c WHERE c.id = @id', parameters: [{ name: '@id', value: id }] })
      .fetchAll();
    return resources[0] || null;
  }

  async create(orderData) {
    const order = {
      id: uuidv4(),
      orderId: `ORD-${Date.now()}`,
      ...orderData,
      status: 'pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (db.isDemoMode()) {
      inMemoryStore.orders.push(order);
      return order;
    }
    const container = db.getContainer('orders');
    const { resource } = await container.items.create(order);
    return resource;
  }

  async updateStatus(id, status) {
    if (db.isDemoMode()) {
      const idx = inMemoryStore.orders.findIndex(o => o.id === id);
      if (idx === -1) return null;
      inMemoryStore.orders[idx].status = status;
      inMemoryStore.orders[idx].updatedAt = new Date().toISOString();
      return inMemoryStore.orders[idx];
    }
    const container = db.getContainer('orders');
    const existing = await this.findById(id);
    if (!existing) return null;
    const updated = { ...existing, status, updatedAt: new Date().toISOString() };
    const { resource } = await container.item(id, existing.type).replace(updated);
    return resource;
  }

  async getRecentSales(productId, days = 30) {
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    if (db.isDemoMode()) {
      return inMemoryStore.orders
        .filter(o => o.type === 'OUT' && o.status === 'completed' && o.createdAt >= since)
        .flatMap(o => o.items || [])
        .filter(item => item.productId === productId);
    }
    const container = db.getContainer('orders');
    const { resources } = await container.items
      .query({
        query: 'SELECT * FROM c WHERE c.type = "OUT" AND c.status = "completed" AND c.createdAt >= @since',
        parameters: [{ name: '@since', value: since }],
      })
      .fetchAll();
    return resources.flatMap(o => o.items || []).filter(item => item.productId === productId);
  }
}

module.exports = new OrderModel();
