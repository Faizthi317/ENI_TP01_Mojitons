require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const recipeRoutes = require("./routes/recipes");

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
const allowedOrigins = (process.env.CORS_ORIGINS || "http://127.0.0.1:8000,http://localhost:8000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("CORS not allowed"));
    },
  })
);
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