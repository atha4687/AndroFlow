const express = require("express");
const cors = require("cors");

const applicationsRouter = require("./routes/applications");
const contactsRouter = require("./routes/contacts");
const healthRouter = require("./routes/health");
const sponsorshipRouter = require("./routes/sponsorship");

const app = express();

const allowedOrigins = [
  process.env.CLIENT_ORIGIN,
  "http://localhost:5173",
  "http://127.0.0.1:5173",
].filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new Error("Not allowed by CORS"));
    },
  })
);
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "AndroFlow API",
  });
});

app.use(healthRouter);
app.use("/api/applications", applicationsRouter);
app.use("/api/contacts", contactsRouter);
app.use("/api/sponsorship", sponsorshipRouter);

/* ======================================================
   404 ROUTE
====================================================== */

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found.",
  });
});

module.exports = app;
