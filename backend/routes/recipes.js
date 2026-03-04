const express = require("express");
const fs = require("fs");
const path = require("path");
const { requireAuth } = require("../auth/keycloakJwt");
const { body, validationResult } = require("express-validator");

const router = express.Router();
const DB_PATH = path.join(__dirname, "..", "data", "recipes.json");

function readDB() {
  const raw = fs.readFileSync(DB_PATH, "utf-8");

  if (!raw.trim()) return [];

  const data = JSON.parse(raw);

  return Array.isArray(data) ? data : [];
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// GET list
router.get("/", (req, res) => {
  const { q, category } = req.query;
  let recipes = readDB();

  if (q) recipes = recipes.filter(r => r.title.toLowerCase().includes(String(q).toLowerCase()));
  if (category) recipes = recipes.filter(r => r.category === category);

  res.json(recipes);
});

// details with id
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  const recipes = readDB();
  const recipe = recipes.find(r => r.id === id);
  if (!recipe) return res.status(404).json({ error: "Recette non trouvée" });
  res.json(recipe);
});

// créer
router.post(
  "/",
  [
    body("title").notEmpty(),
    body("category").notEmpty(),
    body("prep_time_minutes").isNumeric()
  ],
  (req, res) => {

    const errors = validationResult(req);

    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const recipes = readDB();

    const newRecipe = {
      id: Date.now(),
      ...req.body
    };

    recipes.push(newRecipe);
    writeDB(recipes);

    res.status(201).json(newRecipe);
  }
);

// modifier with id
router.put("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const recipes = readDB();
  const idx = recipes.findIndex(r => r.id === id);
  if (idx === -1) return res.status(404).json({ error: "Recette non trouvée" });

  const updated = { ...recipes[idx], ...req.body, id };
  recipes[idx] = updated;
  writeDB(recipes);

  res.json(updated);
});

// supprimer with id
router.delete("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const recipes = readDB();
  const exists = recipes.some(r => r.id === id);
  if (!exists) return res.status(404).json({ error: "Recette non trouvée" });

  const next = recipes.filter(r => r.id !== id);
  writeDB(next);

  res.status(204).send();
});

module.exports = router;