// backend/migrations/create_items_table.js
// Ця міграція створює таблицю items та індекси для PostgreSQL.
// Запуск: node backend/migrations/create_items_table.js

import dotenv from "dotenv";
dotenv.config();

import { Sequelize } from "sequelize";

const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  }
});

async function run() {
  try {
    await sequelize.authenticate();
    console.log("Connected to PostgreSQL");

    // 1) створити основну таблицю items (якщо не існує)
    await sequelize.query(`
      CREATE TABLE IF NOT EXISTS items (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    console.log("Ensured table 'items' exists.");

    // 2) створити індекси для швидкого пошуку
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_items_name ON items(name);`);
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_items_description ON items(description);`);
    await sequelize.query(`CREATE INDEX IF NOT EXISTS idx_items_created_at ON items(createdAt);`);
    console.log("Ensured indexes exist (idx_items_name, idx_items_description, idx_items_createdAt).");

    // 3) створити GIN індекс для повнотекстового пошуку PostgreSQL
    await sequelize.query(`
      CREATE INDEX IF NOT EXISTS idx_items_search 
      ON items USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));
    `);
    console.log("Created full-text search index (GIN).");

    // 4) створити функцію для автоматичного оновлення updatedAt
    await sequelize.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updatedAt = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';
    `);
    console.log("Created update_updated_at_column function.");

    // 5) створити тригер для автоматичного оновлення updatedAt
    await sequelize.query(`
      DROP TRIGGER IF EXISTS update_items_updated_at ON items;
      CREATE TRIGGER update_items_updated_at
        BEFORE UPDATE ON items
        FOR EACH ROW
        EXECUTE FUNCTION update_updated_at_column();
    `);
    console.log("Created trigger for automatic updatedAt update.");

    console.log("Migration finished.");
    await sequelize.close();
    process.exit(0);
  } catch (err) {
    console.error("Migration failed:", err);
    try { await sequelize.close(); } catch(e) {}
    process.exit(1);
  }
}

run();
