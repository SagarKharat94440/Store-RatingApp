const express = require("express")
const { authenticateToken, authorizeRole } = require("../middleware/auth")
const { validate, ratingSchema } = require("../middleware/validation")
const {
  findStoreById,
  findRating,
  createRating,
  updateRating,
} = require("../helpers/dbHelpers")
const {
  sendSuccess,
  sendData,
  sendNotFound,
  sendValidationError,
  sendInternalError,
  logOperation,
  logError,
} = require("../helpers/responseHelpers")
const {
  getStoresWithUserRatings,
  getUserRatings,
} = require("../helpers/queryHelpers")

const router = express.Router()

// Apply authentication and user authorization to all routes
router.use(authenticateToken)
router.use(authorizeRole(["user"]))

// Get all stores with user's ratings
router.get("/stores", async (req, res) => {
  try {
    const { name, address, sort, order = "asc" } = req.query
    const userId = req.user.id

    const filters = {
      name,
      address,
      sort,
      order: order.toUpperCase(),
    }

    const params = []
    const stores = await getStoresWithUserRatings(userId, params, filters)
    sendData(res, stores)
  } catch (error) {
    logError("Get Stores (User)", error)
    sendInternalError(res)
  }
})

// Submit or update rating for a store
router.post("/ratings", validate(ratingSchema), async (req, res) => {
  try {
    const { store_id, rating } = req.body
    const userId = req.user.id

    const store = await findStoreById(store_id)
    if (!store) {
      return sendNotFound(res, "Store")
    }

    const existingRating = await findRating(userId, store_id)

    if (existingRating) {
      await updateRating(userId, store_id, rating)
      logOperation("Update Rating", { userId, store_id, rating })
      sendSuccess(res, "Rating updated successfully")
    } else {
      const ratingId = await createRating(userId, store_id, rating)
      logOperation("Create Rating", { ratingId, userId, store_id, rating })
      sendSuccess(res, "Rating submitted successfully", { ratingId }, 201)
    }
  } catch (error) {
    logError("Submit/Update Rating", error)
    sendInternalError(res)
  }
})

// Update rating for a specific store
router.patch("/ratings/:storeId", async (req, res) => {
  try {
    const storeId = req.params.storeId
    const { rating } = req.body
    const userId = req.user.id

    if (!rating || rating < 1 || rating > 5) {
      return sendValidationError(res, "Rating must be between 1 and 5")
    }

    const existingRating = await findRating(userId, storeId)
    if (!existingRating) {
      return sendNotFound(res, "Rating for this store")
    }

    await updateRating(userId, storeId, rating)
    logOperation("Update Rating (PATCH)", { userId, storeId, rating })
    sendSuccess(res, "Rating updated successfully")
  } catch (error) {
    logError("Update Rating (PATCH)", error)
    sendInternalError(res)
  }
})

// Get user's ratings
router.get("/my-ratings", async (req, res) => {
  try {
    const userId = req.user.id
    const ratings = await getUserRatings(userId)
    sendData(res, ratings)
  } catch (error) {
    logError("Get My Ratings", error)
    sendInternalError(res)
  }
})

module.exports = router
