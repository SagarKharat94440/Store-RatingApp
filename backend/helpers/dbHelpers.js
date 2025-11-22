const { db } = require("../database/init")

// User-related database queries
const findUserByEmail = (email) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT * FROM Users WHERE email = ?", [email], (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

const findUserById = (userId) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT id, role FROM Users WHERE id = ?", [userId], (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

const createUser = (name, email, hashedPassword, address, role = "user") => {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO Users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)",
      [name, email, hashedPassword, address, role],
      function (err) {
        if (err) reject(err)
        else resolve(this.lastID)
      }
    )
  })
}

const deleteUserById = (userId) => {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM Users WHERE id = ?", [userId], function (err) {
      if (err) reject(err)
      else resolve(this.changes)
    })
  })
}

const updateUserPassword = (userId, hashedPassword) => {
  return new Promise((resolve, reject) => {
    db.run(
      "UPDATE Users SET password = ? WHERE id = ?",
      [hashedPassword, userId],
      function (err) {
        if (err) reject(err)
        else resolve(this.changes)
      }
    )
  })
}

// Store-related database queries
const findStoreByEmail = (email) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT id FROM Stores WHERE email = ?", [email], (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

const findStoreById = (storeId) => {
  return new Promise((resolve, reject) => {
    db.get("SELECT id FROM Stores WHERE id = ?", [storeId], (err, row) => {
      if (err) reject(err)
      else resolve(row)
    })
  })
}

const verifyOwner = (ownerId) => {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT id FROM Users WHERE id = ? AND role = ?",
      [ownerId, "owner"],
      (err, row) => {
        if (err) reject(err)
        else resolve(row)
      }
    )
  })
}

const createStore = (name, email, address, ownerId = null) => {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO Stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)",
      [name, email, address, ownerId],
      function (err) {
        if (err) reject(err)
        else resolve(this.lastID)
      }
    )
  })
}

const deleteStoreById = (storeId) => {
  return new Promise((resolve, reject) => {
    db.run("DELETE FROM Stores WHERE id = ?", [storeId], function (err) {
      if (err) reject(err)
      else resolve(this.changes)
    })
  })
}

// Rating-related database queries
const findRating = (userId, storeId) => {
  return new Promise((resolve, reject) => {
    db.get(
      "SELECT id FROM Ratings WHERE user_id = ? AND store_id = ?",
      [userId, storeId],
      (err, row) => {
        if (err) reject(err)
        else resolve(row)
      }
    )
  })
}

const createRating = (userId, storeId, rating) => {
  return new Promise((resolve, reject) => {
    db.run(
      "INSERT INTO Ratings (user_id, store_id, rating) VALUES (?, ?, ?)",
      [userId, storeId, rating],
      function (err) {
        if (err) reject(err)
        else resolve(this.lastID)
      }
    )
  })
}

const updateRating = (userId, storeId, rating) => {
  return new Promise((resolve, reject) => {
    db.run(
      "UPDATE Ratings SET rating = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?",
      [rating, userId, storeId],
      function (err) {
        if (err) reject(err)
        else resolve(this.changes)
      }
    )
  })
}

// Statistics queries
const getDashboardStats = () => {
  return new Promise((resolve, reject) => {
    const queries = [
      { key: "total_users", sql: "SELECT COUNT(*) as count FROM Users" },
      { key: "total_stores", sql: "SELECT COUNT(*) as count FROM Stores" },
      { key: "total_ratings", sql: "SELECT COUNT(*) as count FROM Ratings" },
    ]

    const results = {}
    let completed = 0

    queries.forEach(({ key, sql }) => {
      db.get(sql, [], (err, row) => {
        if (err) {
          reject(err)
          return
        }

        results[key] = row.count
        completed++

        if (completed === queries.length) {
          resolve(results)
        }
      })
    })
  })
}

// List queries with parameters
const getAllUsers = (params, filters) => {
  return new Promise((resolve, reject) => {
    let query = `
      SELECT u.id, u.name, u.email, u.address, u.role, u.created_at,
             CASE WHEN u.role = 'owner' THEN (
               SELECT AVG(r.rating) 
               FROM Stores s 
               LEFT JOIN Ratings r ON s.id = r.store_id 
               WHERE s.owner_id = u.id
             ) END as average_rating
      FROM Users u
      WHERE 1=1
    `

    if (filters.name) {
      query += " AND u.name LIKE ?"
      params.push(`%${filters.name}%`)
    }

    if (filters.email) {
      query += " AND u.email LIKE ?"
      params.push(`%${filters.email}%`)
    }

    if (filters.address) {
      query += " AND u.address LIKE ?"
      params.push(`%${filters.address}%`)
    }

    if (filters.role) {
      query += " AND u.role = ?"
      params.push(filters.role)
    }

    if (filters.sort && ["name", "email", "role", "created_at"].includes(filters.sort)) {
      query += ` ORDER BY u.${filters.sort} ${
        filters.order === "DESC" ? "DESC" : "ASC"
      }`
    } else {
      query += " ORDER BY u.created_at DESC"
    }

    db.all(query, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

const getAllStores = (params, filters) => {
  return new Promise((resolve, reject) => {
    let query = `
      SELECT s.id, s.name, s.email, s.address, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating,
             COUNT(DISTINCT r.id) as total_ratings
      FROM Stores s
      LEFT JOIN Ratings r ON s.id = r.store_id
      WHERE 1=1
    `

    if (filters.name) {
      query += " AND s.name LIKE ?"
      params.push(`%${filters.name}%`)
    }

    if (filters.email) {
      query += " AND s.email LIKE ?"
      params.push(`%${filters.email}%`)
    }

    if (filters.address) {
      query += " AND s.address LIKE ?"
      params.push(`%${filters.address}%`)
    }

    query += " GROUP BY s.id"

    if (
      filters.sort &&
      ["name", "email", "average_rating", "created_at"].includes(filters.sort)
    ) {
      const sortColumn =
        filters.sort === "created_at"
          ? "s.created_at"
          : filters.sort === "name"
          ? "s.name"
          : filters.sort === "email"
          ? "s.email"
          : filters.sort
      query += ` ORDER BY ${sortColumn} ${
        filters.order === "DESC" ? "DESC" : "ASC"
      }`
    } else {
      query += " ORDER BY s.created_at DESC"
    }

    db.all(query, params, (err, rows) => {
      if (err) reject(err)
      else resolve(rows)
    })
  })
}

module.exports = {
  findUserByEmail,
  findUserById,
  createUser,
  deleteUserById,
  updateUserPassword,
  findStoreByEmail,
  findStoreById,
  verifyOwner,
  createStore,
  deleteStoreById,
  findRating,
  createRating,
  updateRating,
  getDashboardStats,
  getAllUsers,
  getAllStores,
}
