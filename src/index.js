require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

// Import database configuration
const { connectDB } = require("./config/db");

// Import routes
const authRoutes = require("./routes/auth.routes");
const productRoutes = require("./routes/product.routes");
const cartRoutes = require("./routes/cart.routes");
const orderRoutes = require("./routes/order.routes");
const apiKeyRoutes = require("./routes/apikey.routes");

// Import middleware
const errorHandler = require("./middleware/error.middleware");

// Create Express app
const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Routes
app.use("/auth", authRoutes);
app.use("/products", productRoutes);
app.use("/cart", cartRoutes);
app.use("/orders", orderRoutes);
app.use("/api-keys", apiKeyRoutes);

// Error handling
app.use(errorHandler);

// Cron job for expired orders
const OrderService = require("./services/order.service");

function startExpiredOrdersChecker() {
  let isChecking = false;

  setInterval(async () => {
    if (isChecking) return; // Skip if previous check is still running

    try {
      isChecking = true;
      await OrderService.handleExpiredOrders();
    } catch (err) {
      console.error("Error handling expired orders:", err);
    } finally {
      isChecking = false;
    }
  }, 60000); // Check every minute
}

// Initialize the application
async function initializeApp() {
  try {
    // Connect to MongoDB
    await connectDB();

    // Start the expired orders checker
    startExpiredOrdersChecker();

    // Start server
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to initialize application:", error);
    process.exit(1);
  }
}

// Start the application
initializeApp();
