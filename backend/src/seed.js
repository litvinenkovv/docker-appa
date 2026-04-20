import sequelize from "./database.js";
import Item from "./models/item.js";

(async () => {
  try {
    console.log("Connecting to PostgreSQL...");
    await sequelize.authenticate();
    console.log("Connected to PostgreSQL");

    console.log("Generating 1,000,000 records...");
    await sequelize.sync({ force: true });

    const batchSize = 10000;
    for (let i = 0; i < 1000000; i += batchSize) {
      const batch = Array.from({ length: batchSize }, (_, j) => ({
        name: `Item ${i + j}`,
        description: `Description for item ${i + j}`
      }));
      await Item.bulkCreate(batch);
      console.log(`Inserted ${i + batchSize} items...`);
    }
    console.log("✅ Done!");
    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error("Seed failed:", error);
    await sequelize.close();
    process.exit(1);
  }
})();
