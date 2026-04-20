import express from "express";
import cors from "cors";
import sequelize from "./database.js";
import Item from "./models/item.js";
import router from "./routes.js";

const app = express();
app.use(cors());
app.use(express.json());
app.use("/api", router);

const PORT = process.env.PORT || 5000;

(async () => {
  await sequelize.sync({ alter: true });
  app.listen(PORT, () => console.log(`✅ Backend running on port ${PORT}`));
})();
