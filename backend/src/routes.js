import express from "express";
import Item from "./models/item.js";
import sequelize from "./database.js";
import { Op } from "sequelize";

const router = express.Router();

// GET /items?search=word&page=1&limit=20
router.get("/items", async (req, res) => {
  try {
    let { search = "", page = 1, limit = 20 } = req.query;

    // Валідація параметрів пагінації
    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 20)); // максимум 100
    const offset = (page - 1) * limit;

    let where = {};
    let order = [
      // ['createdAt', 'DESC'], 
      ['id', 'ASC']
    ];

    if (search.trim()) {
      const cleanSearch = search; //.trim();

      // ILIKE для базового пошуку (безпечна від SQL-injection)
      where = {
        [Op.or]: [
          { name: { [Op.iLike]: `%${cleanSearch}%` } },
          { description: { [Op.iLike]: `%${cleanSearch}%` } }
        ]
      };

      // where = sequelize.literal(`to_tsvector('english', name || ' ' || COALESCE(description, '')) @@ plainto_tsquery('english', '${cleanSearch}')`);

      // plainto_tsquery автоматично екранує спеціальні символи
      order = [
        [sequelize.literal(`
          ts_rank(
            to_tsvector('english', name || ' ' || COALESCE(description, '')), 
            plainto_tsquery('english', '${cleanSearch}')
          )
        `), 'DESC'],
        ['id', 'ASC']
      ];
    }

    const { rows, count } = await Item.findAndCountAll({
      where,
      offset: +offset,
      limit: +limit,
      order
    });

    res.json({
      data: rows,
      page: +page,
      totalPages: Math.ceil(count / limit),
      totalItems: count
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

export default router;
