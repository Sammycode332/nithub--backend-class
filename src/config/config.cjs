// Used by sequelize-cli (migrations / seeders). Values come from .env
require("dotenv").config();

const base = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 5432,
  dialect: process.env.DB_DIALECT || "postgres",
};

module.exports = {
  development: base,
  test: base,
  production: base,
};
