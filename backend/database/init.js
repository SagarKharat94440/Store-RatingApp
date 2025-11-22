const sqlite3 = require("sqlite3").verbose()
const path = require("path")
const bcrypt = require("bcrypt")

const DB_PATH = path.join(__dirname, "store_rating.db")

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error("Error opening database:", err.message)
  } else {
    console.log("Connected to SQLite database")
  }
})

const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    // Enable foreign keys
    db.run("PRAGMA foreign_keys = ON", (err) => {
      if (err) {
        console.error("Error enabling foreign keys:", err.message)
        reject(err)
        return
      }

      // Create Users table first
      db.run(
        `
        CREATE TABLE IF NOT EXISTS Users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          password TEXT NOT NULL,
          address TEXT,
          role TEXT NOT NULL CHECK (role IN ('admin', 'user', 'owner')),
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `,
        (err) => {
          if (err) {
            console.error("Error creating Users table:", err.message)
            reject(err)
            return
          }

          // Create Stores table after Users
          db.run(
            `
          CREATE TABLE IF NOT EXISTS Stores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            address TEXT,
            owner_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (owner_id) REFERENCES Users(id) ON DELETE CASCADE
          )
        `,
            (err) => {
              if (err) {
                console.error("Error creating Stores table:", err.message)
                reject(err)
                return
              }

              // Create Ratings table after Stores
              db.run(
                `
            CREATE TABLE IF NOT EXISTS Ratings (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              user_id INTEGER NOT NULL,
              store_id INTEGER NOT NULL,
              rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
              created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
              FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
              FOREIGN KEY (store_id) REFERENCES Stores(id) ON DELETE CASCADE,
              UNIQUE (user_id, store_id)
            )
          `,
                (err) => {
                  if (err) {
                    console.error("Error creating Ratings table:", err.message)
                    reject(err)
                    return
                  }

                  // Create indexes for better performance
                  db.run(
                    `CREATE INDEX IF NOT EXISTS idx_users_email ON Users(email)`
                  )
                  db.run(
                    `CREATE INDEX IF NOT EXISTS idx_stores_name ON Stores(name)`
                  )
                  db.run(
                    `CREATE INDEX IF NOT EXISTS idx_ratings_store ON Ratings(store_id)`
                  )
                  db.run(
                    `CREATE INDEX IF NOT EXISTS idx_ratings_user ON Ratings(user_id)`
                  )

                  console.log("Database tables created successfully")

                  // Insert default admin user if not exists
                  const defaultAdminPassword = "Admin@123"
                  bcrypt.hash(
                    defaultAdminPassword,
                    10,
                    (err, hashedPassword) => {
                      if (err) {
                        console.error("Error hashing admin password:", err)
                        reject(err)
                        return
                      }

                      db.run(
                        `
                INSERT OR IGNORE INTO Users (name, email, password, address, role)
                VALUES (?, ?, ?, ?, ?)
              `,
                        [
                          "System Administrator",
                          "admin@storerating.com",
                          hashedPassword,
                          "System Administration Office",
                          "admin",
                        ],
                        (err) => {
                          if (err) {
                            console.error(
                              "Error creating default admin:",
                              err.message
                            )
                            reject(err)
                          } else {
                            console.log(
                              "Default admin user created (if not exists)"
                            )
                            console.log(
                              "Admin login: admin@storerating.com / Admin@123"
                            )
                            resolve()
                          }
                        }
                      )
                    }
                  )
                }
              )
            }
          )
        }
      )
    })
  })
}

module.exports = { db, initializeDatabase }
