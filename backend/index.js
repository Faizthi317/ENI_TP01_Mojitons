require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const recipeRoutes = require("./routes/recipes.routes");

const app = express();

/*
Sécurité headers HTTP
Protège contre certaines attaques web
*/
app.use(helmet());

/*
Protection contre spam / brute force
*/
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // max 100 requêtes par IP
});

app.use(limiter);

/*
Middleware
*/
app.use(cors());
app.use(express.json());

/*
Route de test
*/
app.get("/health", (req, res) => {
  res.json({ status: "API running" });
});

/*
Routes API
*/
app.use("/recipes", recipeRoutes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});