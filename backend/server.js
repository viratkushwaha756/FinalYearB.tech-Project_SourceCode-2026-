const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

// Load environment variables
dotenv.config();

const app = express();

// CORS configuration
app.use(cors({
  origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"]
}));

// Body parser middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const authRoutes = require("./routes/auth");
const propertyRoutes = require("./routes/properties");
const bookingRoutes = require("./routes/bookings");
const contactRoutes = require("./routes/contact");
const usersRoutes = require("./routes/users");
const partnersRoutes = require("./routes/partners");
const requirementsRoutes = require("./routes/requirements");
const packagesRoutes = require("./routes/packages");
const chatRoutes = require("./routes/chat");
const adminRoutes = require("./routes/admin");
const settingsRoutes = require("./routes/settings");
const uploadRoutes = require("./routes/upload");
// const paymentRoutes = require("./routes/payments"); // Payment API removed for now

// Use routes
app.use("/api/auth", authRoutes);
app.use("/api/properties", propertyRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/partners", partnersRoutes);
app.use("/api/requirements", requirementsRoutes);
app.use("/api/packages", packagesRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/upload", uploadRoutes);
// app.use("/api/payments", paymentRoutes); // Payment API removed for now

// Serve uploaded files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// CREATE TEST PROPERTIES ENDPOINT
app.get("/api/create-test-properties", async (req, res) => {
  try {
    const Property = require("./models/Property");
    const User = require("./models/User");
    
    // Find or create test user
    let user = await User.findOne({ email: "test@intellihost.com" });
    if (!user) {
      user = new User({
        name: "Test Owner",
        email: "test@intellihost.com",
        phone: "9876543210",
        password: "password123",
        role: "user"
      });
      await user.save();
    }
    
    // Create test properties
    const testProperties = [
      {
        title: "Luxury PG for Girls in Delhi",
        description: "Beautiful PG with AC, WiFi, and food services. Located near metro station.",
        price: 12000,
        location: {
          address: "123 Main Street, Safdarjung Enclave",
          city: "Delhi",
          state: "Delhi"
        },
        propertyType: "pg",
        accommodationFor: "female",
        amenities: ["WiFi", "AC", "Food", "Laundry", "Security", "Parking"],
        owner: user._id,
        isActive: true,
        featured: true
      },
      {
        title: "Cozy Hostel for Students in Mumbai",
        description: "Affordable hostel near college campus with study room and common area.",
        price: 8000,
        location: {
          address: "456 Marine Drive, Andheri West",
          city: "Mumbai",
          state: "Maharashtra"
        },
        propertyType: "hostel",
        accommodationFor: "both",
        amenities: ["WiFi", "Common Room", "Security", "Study Area", "Library"],
        owner: user._id,
        isActive: true,
        featured: true
      }
    ];
    
    // Clear existing test properties
    await Property.deleteMany({ title: { $in: testProperties.map(p => p.title) } });
    
    // Insert new properties
    const createdProperties = await Property.insertMany(testProperties);
    
    res.json({
      success: true,
      message: `Created ${createdProperties.length} test properties`,
      count: createdProperties.length,
      data: createdProperties
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error creating test properties"
    });
  }
});

// TEST ROUTES

// Health check
app.get("/api/health", async (req, res) => {
  try {
    const dbState = mongoose.connection.readyState;
    const dbStatus = dbState === 1 ? "connected" : "disconnected";
    
    const User = require("./models/User");
    const Property = require("./models/Property");
    
    const userCount = await User.countDocuments();
    const propertyCount = await Property.countDocuments();
    
    res.json({
      success: true,
      message: "IntelliHost Backend is running",
      timestamp: new Date(),
      database: {
        status: dbStatus,
        name: mongoose.connection.db?.databaseName || "Not connected",
        userCount,
        propertyCount
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
});

// Test route
app.get("/api/test", (req, res) => {
  res.json({ 
    success: true,
    message: "Test route is working!"
  });
});

// Get all users
app.get("/api/users", async (req, res) => {
  try {
    const User = require("./models/User");
    const users = await User.find({}, "-password");
    res.json({
      success: true,
      count: users.length,
      data: users
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching users"
    });
  }
});

// ERROR HANDLING

// 404 handler
app.use("*", (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.originalUrl}`
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error handler:", err);
  res.status(500).json({
    success: false,
    message: "Internal server error"
  });
});

// DATABASE CONNECTION
const MONGODB_URI = process.env.MONGODB_URI || "mongodb://localhost:27017/intellihost";

mongoose.connect(MONGODB_URI)
  .then(() => {
    // MongoDB connected successfully (no console.log)
  })
  .catch(err => {
    console.error("MongoDB Connection Error:", err);
    process.exit(1);
  });

// SERVER START
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log("\n=== INTELLIHOST BACKEND ===");
  console.log(`Port: ${PORT}`);
  console.log(`Database: ${MONGODB_URI}`);
  console.log("===========================\n");
});

// GRACEFUL SHUTDOWN
process.on("SIGINT", async () => {
  console.log("SIGINT signal received: closing HTTP server");
  server.close(async () => {
    console.log("HTTP server closed");
    try {
      await mongoose.connection.close();
      console.log("MongoDB connection closed");
    } catch (err) {
      console.error("Error closing MongoDB connection:", err.message);
    }
    process.exit(0);
  });
});

process.on("SIGTERM", async () => {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close(async () => {
    console.log("HTTP server closed");
    try {
      await mongoose.connection.close();
      console.log("MongoDB connection closed");
    } catch (err) {
      console.error("Error closing MongoDB connection:", err.message);
    }
    process.exit(0);
  });
});
