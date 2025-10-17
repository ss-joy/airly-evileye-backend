const express = require("express");
const env = require("dotenv");
const app = express();
const cors = require("cors");
const path = require("path");

const mongoose = require("mongoose");

const authRoutes = require("./routes/auth");

const PORT = process.env.PORT || 5000;

env.config();

const uri = `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASSWORD}@evileye.tvzlskv.mongodb.net/${process.env.MONGO_DB_DATABASE}`;

mongoose.connect(uri).then(() => {
  console.log("Database connected");
});

app.use(cors());
app.use(express.json());

// Serve static files from uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api", authRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
