const { v4: uuidv4 } = require('uuid');
const { db, inMemoryStore } = require('../config/cosmos');

class ProductModel {
  async findAll(filters = {}) {
    if (db.isDemoMode()) {
      let products = [...inMemoryStore.products];
      if (filters.category) products = products.filter(p => p.category === filters.category);
      if (filters.search) {
        const s = filters.search.toLowerCase();
        products = products.filter(p => p.name.toLowerCase().includes(s) || p.sku?.toLowerCase().includes(s));
      }
      return products;
    }
    const container = db.getContainer('products');
    const { resources } = await container.items.query('SELECT * FROM c ORDER BY c.lastUpdated DESC').fetchAll();
    return resources;
  }

  async findById(id) {
    if (db.isDemoMode()) {
      return inMemoryStore.products.find(p => p.id === id) || null;
    }
    const container = db.getContainer('products');
    const { resources } = await container.items
      .query({ query: 'SELECT * FROM c WHERE c.id = @id', parameters: [{ name: '@id', value: id }] })
      .fetchAll();
    return resources[0] || null;
  }

  async create(productData) {
    const product = {
      id: uuidv4(),
      ...productData,
      lastUpdated: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    if (db.isDemoMode()) {
      inMemoryStore.products.push(product);
      return product;
    }
    const container = db.getContainer('products');
    const { resource } = await container.items.create(product);
    return resource;
  }

  async update(id, updateData) {
    if (db.isDemoMode()) {
      const idx = inMemoryStore.products.findIndex(p => p.id === id);
      if (idx === -1) return null;
      inMemoryStore.products[idx] = { ...inMemoryStore.products[idx], ...updateData, lastUpdated: new Date().toISOString() };
      return inMemoryStore.products[idx];
    }
    const container = db.getContainer('products');
    const existing = await this.findById(id);
    if (!existing) return null;
    const updated = { ...existing, ...updateData, lastUpdated: new Date().toISOString() };
    const { resource } = await container.item(id, existing.category).replace(updated);
    return resource;
  }

  async delete(id) {
    if (db.isDemoMode()) {
      const idx = inMemoryStore.products.findIndex(p => p.id === id);
      if (idx === -1) return false;
      inMemoryStore.products.splice(idx, 1);
      return true;
    }
    const container = db.getContainer('products');
    const existing = await this.findById(id);
    if (!existing) return false;
    await container.item(id, existing.category).delete();
    return true;
  }

  async getLowStock() {
    if (db.isDemoMode()) {
      return inMemoryStore.products.filter(p => p.quantity <= p.threshold);
    }
    const container = db.getContainer('products');
    const { resources } = await container.items
      .query('SELECT * FROM c WHERE c.quantity <= c.threshold')
      .fetchAll();
    return resources;
  }
}

module.exports = new ProductModel();
