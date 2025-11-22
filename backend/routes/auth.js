const express = require("express")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const { authenticateToken } = require("../middleware/auth")
const {
  validate,
  signupSchema,
  loginSchema,
  passwordUpdateSchema,
} = require("../middleware/validation")
const {
  findUserByEmail,
  createUser,
  updateUserPassword,
} = require("../helpers/dbHelpers")
const {
  sendSuccess,
  sendData,
  sendDatabaseError,
  sendNotFound,
  sendValidationError,
  sendUnauthorized,
  sendInternalError,
  logOperation,
  logError,
} = require("../helpers/responseHelpers")

const router = express.Router()

// Sign up (Normal Users only)
router.post("/signup", validate(signupSchema), async (req, res) => {
  try {
    const { name, email, password, address } = req.body

    const existingUser = await findUserByEmail(email)
    if (existingUser) {
      return sendValidationError(res, "User already exists with this email")
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const userId = await createUser(name, email, hashedPassword, address, "user")

    logOperation("User Signup", { userId, email })
    sendSuccess(res, "User created successfully", { userId }, 201)
  } catch (error) {
    logError("Signup", error)
    sendInternalError(res)
  }
})

// Login
router.post("/login", validate(loginSchema), async (req, res) => {
  try {
    const { email, password } = req.body

    const user = await findUserByEmail(email)
    if (!user) {
      return sendUnauthorized(res)
    }

    const validPassword = await bcrypt.compare(password, user.password)
    if (!validPassword) {
      return sendUnauthorized(res)
    }

    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    )

    logOperation("User Login", { userId: user.id, email, role: user.role })
    sendData(res, {
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        address: user.address,
      },
    })
  } catch (error) {
    logError("Login", error)
    sendInternalError(res)
  }
})

// Update password
router.patch(
  "/update-password",
  authenticateToken,
  validate(passwordUpdateSchema),
  async (req, res) => {
    try {
      const { currentPassword, newPassword } = req.body
      const userId = req.user.id

      const user = await findUserByEmail(req.user.email)
      if (!user) {
        return sendNotFound(res, "User")
      }

      const validPassword = await bcrypt.compare(currentPassword, user.password)
      if (!validPassword) {
        return sendValidationError(res, "Current password is incorrect")
      }

      const hashedNewPassword = await bcrypt.hash(newPassword, 10)
      await updateUserPassword(userId, hashedNewPassword)

      logOperation("Password Updated", { userId })
      sendSuccess(res, "Password updated successfully")
    } catch (error) {
      logError("Update Password", error)
      sendInternalError(res)
    }
  }
)

module.exports = router
