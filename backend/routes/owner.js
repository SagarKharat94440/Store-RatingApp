const express = require("express")
const { authenticateToken, authorizeRole } = require("../middleware/auth")
const {
  sendSuccess,
  sendData,
  sendInternalError,
  logError,
} = require("../helpers/responseHelpers")
const {
  getOwnerStores,
  getOwnerRaters,
  getOwnerRatings,
} = require("../helpers/queryHelpers")

const router = express.Router()

// Apply authentication and owner authorization to all routes
router.use(authenticateToken)
router.use(authorizeRole(["owner"]))

// Get owner dashboard data
router.get("/dashboard", async (req, res) => {
  try {
    const ownerId = req.user.id
    const stores = await getOwnerStores(ownerId)

    if (stores.length === 0) {
      return sendData(res, {
        stores: [],
        message: "No stores found for this owner",
      })
    }

    sendData(res, { stores })
  } catch (error) {
    logError("Get Owner Dashboard", error)
    sendInternalError(res)
  }
})

// Get users who rated owner's stores
router.get("/raters", async (req, res) => {
  try {
    const ownerId = req.user.id
    const { store_id } = req.query

    const raters = await getOwnerRaters(ownerId, store_id)
    sendData(res, raters)
  } catch (error) {
    logError("Get Raters", error)
    sendInternalError(res)
  }
})

// Get detailed ratings for owner's stores
router.get("/ratings", async (req, res) => {
  try {
    const ownerId = req.user.id
    const { store_id, sort, order = "desc" } = req.query

    const ratings = await getOwnerRatings(
      ownerId,
      store_id,
      sort,
      order.toUpperCase()
    )
    sendData(res, ratings)
  } catch (error) {
    logError("Get Ratings", error)
    sendInternalError(res)
  }
})

// Get owner's stores list
router.get("/stores", async (req, res) => {
  try {
    const ownerId = req.user.id
    const stores = await getOwnerStores(ownerId)
    sendData(res, stores)
  } catch (error) {
    logError("Get Owner Stores", error)
    sendInternalError(res)
  }
})

module.exports = router
