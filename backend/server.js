const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const connectDB = require("./config/db");

dotenv.config();

const app = express();

// middleware
app.use(cors()); // CORS যুক্ত করা হয়েছে
app.use(express.json());

// DB connect
connectDB();

// routes (VERY IMPORTANT)
const authRoutes = require("./routes/authRoutes");
const tourRoutes = require("./routes/tourRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const reviewRoutes = require("./routes/reviewRoutes");


app.use("/api/auth", authRoutes);
app.use("/api/tours", tourRoutes);       // <-- tours
app.use("/api/bookings", bookingRoutes); // <-- bookings
app.use("/api/reviews", reviewRoutes);   // <-- reviews

// test route
app.get("/", (req, res) => {
  res.send("API Running...");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});