'use strict';

// Creates the first admin user from ADMIN_EMAIL / ADMIN_PASSWORD in .env
// Run with: npm run seed
require('dotenv').config();
const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
      throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD in .env before running the seed');
    }

    const [existing] = await queryInterface.sequelize.query(
      'SELECT id FROM users WHERE email = :email',
      { replacements: { email } }
    );
    if (existing.length > 0) {
      console.log(`Admin ${email} already exists, skipping`);
      return;
    }

    const now = new Date();
    await queryInterface.bulkInsert('users', [{
      firstName: 'Admin',
      lastName: 'User',
      email,
      password: await bcrypt.hash(password, 10),
      role: 'admin',
      createdAt: now,
      updatedAt: now,
    }]);
  },

  async down(queryInterface) {
    const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    await queryInterface.bulkDelete('users', { email });
  },
};
