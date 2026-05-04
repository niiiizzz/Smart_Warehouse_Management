const { v4: uuidv4 } = require('uuid');
const { db, inMemoryStore } = require('../config/cosmos');

class UserModel {
  async findByEmail(email) {
    if (db.isDemoMode()) {
      return inMemoryStore.users.find(u => u.email === email) || null;
    }
    const container = db.getContainer('users');
    const { resources } = await container.items
      .query({ query: 'SELECT * FROM c WHERE c.email = @email', parameters: [{ name: '@email', value: email }] })
      .fetchAll();
    return resources[0] || null;
  }

  async findById(id) {
    if (db.isDemoMode()) {
      return inMemoryStore.users.find(u => u.id === id) || null;
    }
    const container = db.getContainer('users');
    const { resource } = await container.item(id, id).read();
    return resource || null;
  }

  async create(userData) {
    const user = {
      id: uuidv4(),
      ...userData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (db.isDemoMode()) {
      inMemoryStore.users.push(user);
      return user;
    }
    const container = db.getContainer('users');
    const { resource } = await container.items.create(user);
    return resource;
  }

  async findAll() {
    if (db.isDemoMode()) {
      return inMemoryStore.users.map(u => { const { password, ...safe } = u; return safe; });
    }
    const container = db.getContainer('users');
    const { resources } = await container.items.query('SELECT c.id, c.name, c.email, c.role, c.createdAt FROM c').fetchAll();
    return resources;
  }

  async updateRole(id, role) {
    if (db.isDemoMode()) {
      const user = inMemoryStore.users.find(u => u.id === id);
      if (user) { user.role = role; user.updatedAt = new Date().toISOString(); }
      return user;
    }
    const container = db.getContainer('users');
    const { resource: existing } = await container.item(id, id).read();
    const updated = { ...existing, role, updatedAt: new Date().toISOString() };
    const { resource } = await container.item(id, id).replace(updated);
    return resource;
  }
}

module.exports = new UserModel();
