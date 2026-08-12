require("dotenv").config();

const app = require("./app");
const pool = require("./db");

// Test Neon connection when server starts
pool
  .query("SELECT NOW()")
  .then((result) => {
    console.log("✅ Connected to Neon");
    console.log("Database Time:", result.rows[0].now);
  })
  .catch((error) => {
    console.error("❌ Database connection failed:");
    console.error(error);
  });

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
