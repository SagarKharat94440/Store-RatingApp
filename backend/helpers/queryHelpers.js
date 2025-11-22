const { db } = require("../database/init")

// Build query filters
const buildUserFilters = (queryParams) => {
  const { name, email, address, role, sort, order = "asc" } = queryParams
  return {
    name,
    email,
    address,
    role,
    sort,
    order: order.toUpperCase(),
  }
}

const buildStoreFilters = (queryParams) => {
  const { name, email, address, sort, order = "asc" } = queryParams
  return {
    name,
    email,
    address,
    sort,
    order: order.toUpperCase(),
  }
}

// User queries for specific contexts
const getUserWithDetails = (userId) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
             CASE WHEN u.role = 'owner' THEN (
               SELECT AVG(r.rating) 
               FROM Stores s 
               LEFT JOIN Ratings r ON s.id = r.store_id 
               WHERE s.owner_id = u.id
             ) END as average_rating
      FROM Users u
      WHERE u.id = ?
    `

    db.get(query, [userId], (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

// Store queries for user context
const getStoresWithUserRatings = (userId, params, filters) => {
  return new Promise((resolve, reject) => {
    let query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings,
             ur.rating as user_rating
      FROM Stores s
      LEFT JOIN Ratings r ON s.id = r.store_id
      LEFT JOIN Ratings ur ON s.id = ur.store_id AND ur.user_id = ?
      WHERE 1=1
    `

    params.push(userId)

    if (filters.name) {
      query += " AND s.name LIKE ?"
      params.push(`%${filters.name}%`)
    }

    if (filters.address) {
      query += " AND s.address LIKE ?"
      params.push(`%${filters.address}%`)
    }

    query += " GROUP BY s.id, s.name, s.email, s.address, s.created_at, ur.rating"

    if (
      filters.sort &&
      ["name", "address", "average_rating", "created_at"].includes(filters.sort)
    ) {
      query += ` ORDER BY ${filters.sort} ${
        filters.order === "DESC" ? "DESC" : "ASC"
      }`
    } else {
      query += " ORDER BY s.name ASC"
    }

    db.all(query, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

// Owner-specific queries
const getOwnerStores = (ownerId) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT s.id as store_id, s.name as store_name, s.email as store_email, s.address as store_address,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(r.id) as total_ratings
      FROM Stores s
      LEFT JOIN Ratings r ON s.id = r.store_id
      WHERE s.owner_id = ?
      GROUP BY s.id, s.name, s.email, s.address
    `

    db.all(query, [ownerId], (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

const getOwnerRaters = (ownerId, storeId = null) => {
  return new Promise((resolve, reject) => {
    let query = `
      SELECT DISTINCT u.id, u.name, u.email, u.address,
             r.rating, r.created_at as rating_date, r.updated_at as rating_updated,
             s.id as store_id, s.name as store_name
      FROM Users u
      JOIN Ratings r ON u.id = r.user_id
      JOIN Stores s ON r.store_id = s.id
      WHERE s.owner_id = ?
    `

    const params = [ownerId]

    if (storeId) {
      query += " AND s.id = ?"
      params.push(storeId)
    }

    query += " ORDER BY r.updated_at DESC"

    db.all(query, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

const getOwnerRatings = (ownerId, storeId = null, sort = null, order = "desc") => {
  return new Promise((resolve, reject) => {
    let query = `
      SELECT r.id, r.rating, r.created_at, r.updated_at,
             u.name as user_name, u.email as user_email,
             s.id as store_id, s.name as store_name
      FROM Ratings r
      JOIN Users u ON r.user_id = u.id
      JOIN Stores s ON r.store_id = s.id
      WHERE s.owner_id = ?
    `

    const params = [ownerId]

    if (storeId) {
      query += " AND s.id = ?"
      params.push(storeId)
    }

    if (sort && ["rating", "created_at", "updated_at"].includes(sort)) {
      query += ` ORDER BY r.${sort} ${order === "ASC" ? "ASC" : "DESC"}`
    } else {
      query += " ORDER BY r.updated_at DESC"
    }

    db.all(query, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

const getUserRatings = (userId) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT r.id, r.rating, r.created_at, r.updated_at,
             s.id as store_id, s.name as store_name, s.address as store_address
      FROM Ratings r
      JOIN Stores s ON r.store_id = s.id
      WHERE r.user_id = ?
      ORDER BY r.updated_at DESC
    `

    db.all(query, [userId], (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

module.exports = {
  buildUserFilters,
  buildStoreFilters,
  getUserWithDetails,
  getStoresWithUserRatings,
  getOwnerStores,
  getOwnerRaters,
  getOwnerRatings,
  getUserRatings,
}
