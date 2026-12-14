require('dotenv').config();
const pgp = require('pg-promise')();

// З'єднання з базою. Усі значення беремо зі змінних оточення (.env)
const db = pgp({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.POSTGRES_DB,
  user: process.env.POSTGRES_USER,
  password: process.env.POSTGRES_PASSWORD
});

module.exports = db;