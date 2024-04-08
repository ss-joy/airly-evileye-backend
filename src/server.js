const express = require("express");
const env = require("dotenv");
const app = express();
const cors = require("cors");

const mongoose = require("mongoose");

const authRoutes = require("./routes/auth");

const PORT = process.env.PORT || 5000;

env.config();

const uri = `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASSWORD}@evileye.tvzlskv.mongodb.net/?retryWrites=true&w=majority&appName=${process.env.MONGO_DB_DATABASE}`;

mongoose.connect(uri).then(() => {
  console.log("Database connected");
});

app.use(cors());
app.use(express.json());

app.use("/api", authRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
