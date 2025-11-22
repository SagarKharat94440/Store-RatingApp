// Success responses
const sendSuccess = (res, message, data = null, statusCode = 200) => {
  const response = { message }
  if (data) {
    Object.assign(response, data)
  }
  return res.status(statusCode).json(response)
}

const sendData = (res, data, statusCode = 200) => {
  return res.status(statusCode).json(data)
}

// Error responses
const sendError = (res, message, statusCode = 500) => {
  return res.status(statusCode).json({ error: message })
}

const sendDatabaseError = (res) => {
  return res.status(500).json({ error: "Database error" })
}

const sendNotFound = (res, resource = "Resource") => {
  return res.status(404).json({ error: `${resource} not found` })
}

const sendValidationError = (res, message) => {
  return res.status(400).json({ error: message })
}

const sendUnauthorized = (res, message = "Invalid credentials") => {
  return res.status(401).json({ error: message })
}

const sendInternalError = (res) => {
  return res.status(500).json({ error: "Internal server error" })
}

// Logger helper
const logOperation = (operation, data) => {
  console.log(`[${operation}]`, data)
}

const logError = (operation, error) => {
  console.error(`[${operation} ERROR]`, error)
}

module.exports = {
  sendSuccess,
  sendData,
  sendError,
  sendDatabaseError,
  sendNotFound,
  sendValidationError,
  sendUnauthorized,
  sendInternalError,
  logOperation,
  logError,
}
