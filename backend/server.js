import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/dataBase.js";
import userRoute from "./routes/userRoute.js";
import apiRoutes from "./routes/apiRoutes.js";
import cors from "cors";

dotenv.config();
const app = express();
const port = process.env.PORT || 3000

// Middleware
app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// Routes
app.use('/user', userRoute)
app.use('/api', apiRoutes)

// Health check endpoint
app.get('/', (req, res)=>{
    res.send("Backend Ready")
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found"
  })
})

// Global error handler
app.use((err, req, res, next) => {
  console.error("Error:", err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error"
  })
})

connectDB().then((connected) => {
  if (connected) {
    console.log("✅ Database connected successfully");
  } else {
    console.warn("⚠️  Server running without database connection. Add MONGO_URL to .env");
  }
  app.listen(port, () => {
    console.log(`✅ Server is running on port ${port}`);
    console.log(`🔗 Backend URL: http://localhost:${port}`);
  });

}).catch((err) => {
    console.log("Database connection failed", err);
});