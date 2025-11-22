const express = require("express")
const cors = require("cors")
const bodyParser = require("body-parser")
const sqlite3 = require("sqlite3").verbose()
const path = require("path")
require("dotenv").config()

const authRoutes = require("./routes/auth")
const adminRoutes = require("./routes/admin")
const userRoutes = require("./routes/user")
const ownerRoutes = require("./routes/owner")
const { initializeDatabase } = require("./database/init")

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(bodyParser.json())
app.use(bodyParser.urlencoded({ extended: true }))

// Initialize database and start server
initializeDatabase()
  .then(() => {
    console.log("Database initialized successfully")

    // Routes
    app.use("/api/auth", authRoutes)
    app.use("/api/admin", adminRoutes)
    app.use("/api/user", userRoutes)
    app.use("/api/owner", ownerRoutes)

    // Health check
    app.get("/", (req, res) => {
      res.json({ message: "Store Rating API is running!" })
    })

    // Error handling middleware
    app.use((err, req, res, next) => {
      console.error(err.stack)
      res.status(500).json({ error: "Something went wrong!" })
    })

    // 404 handler
    app.use("*", (req, res) => {
      res.status(404).json({ error: "Route not found" })
    })

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`)
    })
  })
  .catch((error) => {
    console.error("Failed to initialize database:", error)
    process.exit(1)
  })

module.exports = app
