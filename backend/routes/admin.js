const express = require("express")
const bcrypt = require("bcrypt")
const { authenticateToken, authorizeRole } = require("../middleware/auth")
const {
  validate,
  addUserSchema,
  addStoreSchema,
} = require("../middleware/validation")
const {
  findUserByEmail,
  findUserById,
  createUser,
  deleteUserById,
  findStoreByEmail,
  findStoreById,
  verifyOwner,
  createStore,
  deleteStoreById,
  getDashboardStats,
  getAllUsers,
  getAllStores,
} = require("../helpers/dbHelpers")
const {
  sendSuccess,
  sendData,
  sendDatabaseError,
  sendNotFound,
  sendValidationError,
  sendInternalError,
  logOperation,
  logError,
} = require("../helpers/responseHelpers")
const {
  buildUserFilters,
  buildStoreFilters,
  getUserWithDetails,
} = require("../helpers/queryHelpers")

const router = express.Router()

// Apply authentication and admin authorization to all routes
router.use(authenticateToken)
router.use(authorizeRole(["admin"]))

// Get dashboard statistics
router.get("/dashboard", async (req, res) => {
  try {
    const stats = await getDashboardStats()
    sendData(res, stats)
  } catch (error) {
    logError("Get Dashboard Stats", error)
    sendDatabaseError(res)
  }
})

// Add new user
router.post("/users", validate(addUserSchema), async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body

    const existingUser = await findUserByEmail(email)
    if (existingUser) {
      return sendValidationError(res, "User already exists with this email")
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const userId = await createUser(name, email, hashedPassword, address, role)

    logOperation("Create User", { userId, email, role })
    sendSuccess(res, "User created successfully", { userId }, 201)
  } catch (error) {
    logError("Create User", error)
    sendInternalError(res)
  }
})

// Get all users with filtering and sorting
router.get("/users", async (req, res) => {
  try {
    const filters = buildUserFilters(req.query)
    const params = []
    const users = await getAllUsers(params, filters)
    sendData(res, users)
  } catch (error) {
    logError("Get Users", error)
    sendDatabaseError(res)
  }
})

// Get user details by ID
router.get("/users/:id", async (req, res) => {
  try {
    const userId = req.params.id
    const user = await getUserWithDetails(userId)

    if (!user) {
      return sendNotFound(res, "User")
    }

    sendData(res, user)
  } catch (error) {
    logError("Get User Details", error)
    sendDatabaseError(res)
  }
})

// Delete user by ID
router.delete("/users/:id", async (req, res) => {
  try {
    const userId = parseInt(req.params.id, 10)

    logOperation("Delete User Request", { userId, adminId: req.user.id })

    const user = await findUserById(userId)
    if (!user) {
      logOperation("User Not Found", { userId })
      return sendNotFound(res, "User")
    }

    if (userId == req.user.id) {
      return sendValidationError(res, "Cannot delete your own account")
    }

    logOperation("Deleting User", { userId, role: user.role })

    const changes = await deleteUserById(userId)
    logOperation("User Deleted", { userId, rowsAffected: changes })

    sendSuccess(res, "User deleted successfully")
  } catch (error) {
    logError("Delete User", error)
    sendInternalError(res)
  }
})

// Add new store
router.post("/stores", validate(addStoreSchema), async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body

    const existingStore = await findStoreByEmail(email)
    if (existingStore) {
      return sendValidationError(res, "Store already exists with this email")
    }

    if (owner_id) {
      const owner = await verifyOwner(owner_id)
      if (!owner) {
        return sendValidationError(
          res,
          "Invalid owner ID or user is not a store owner"
        )
      }
    }

    const storeId = await createStore(name, email, address, owner_id || null)

    logOperation("Create Store", { storeId, email, owner_id })
    sendSuccess(res, "Store created successfully", { storeId }, 201)
  } catch (error) {
    logError("Create Store", error)
    sendInternalError(res)
  }
})

// Get all stores with filtering and sorting
router.get("/stores", async (req, res) => {
  try {
    const filters = buildStoreFilters(req.query)
    const params = []
    const stores = await getAllStores(params, filters)
    sendData(res, stores)
  } catch (error) {
    logError("Get Stores", error)
    sendDatabaseError(res)
  }
})

// Delete store by ID
router.delete("/stores/:id", async (req, res) => {
  try {
    const storeId = parseInt(req.params.id, 10)

    logOperation("Delete Store Request", { storeId })

    const store = await findStoreById(storeId)
    if (!store) {
      logOperation("Store Not Found", { storeId })
      return sendNotFound(res, "Store")
    }

    logOperation("Deleting Store", { storeId })

    const changes = await deleteStoreById(storeId)
    logOperation("Store Deleted", { storeId, rowsAffected: changes })

    sendSuccess(res, "Store deleted successfully")
  } catch (error) {
    logError("Delete Store", error)
    sendInternalError(res)
  }
})

module.exports = router
