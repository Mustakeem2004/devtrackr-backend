const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const app = express();
const authRoutes= require("./routes/authRoutes");
const problemRoutes = require("./routes/problemRoutes");
const leaderboardRoutes = require("./routes/leaderboardRoutes");

connectDB();


app.use(express.json());
app.use(cors());



app.use("/api/auth",authRoutes);
app.use("/api/problems",problemRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.get("/", (req, res) => {
  res.send("DevTrackr API is running 🚀");
});


const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


