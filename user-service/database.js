/**
 * USER SERVICE DATABASE
 * 
 * This file initializes the SQLite database for the User Service.
 * It creates the users table and provides methods to work with it.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database file in the service directory
const dbPath = path.join(__dirname, 'users.db');

// Create a new database instance
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error opening database:', err);
  } else {
    console.log('Connected to SQLite database at:', dbPath);
  }
});

/**
 * Initialize the database tables
 * This function creates the users table if it doesn't exist
 */
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.run(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        role TEXT NOT NULL CHECK(role IN ('student', 'instructor')),
        createdAt INTEGER NOT NULL
      )
    `, (err) => {
      if (err) {
        console.error('Error creating users table:', err);
        reject(err);
      } else {
        console.log('Users table is ready');
        resolve();
      }
    });
  });
};

/**
 * Create a new user in the database
 * @param {string} name - User's name
 * @param {string} email - User's email
 * @param {string} role - User's role (student or instructor)
 * @returns {Promise} Promise that resolves with the created user
 */
const createUser = (name, email, role) => {
  return new Promise((resolve, reject) => {
    const createdAt = Date.now();
    db.run(
      'INSERT INTO users (name, email, role, createdAt) VALUES (?, ?, ?, ?)',
      [name, email, role, createdAt],
      function(err) {
        if (err) {
          console.error('Error inserting user:', err);
          reject(err);
        } else {
          // this.lastID is the auto-incremented ID
          resolve({
            id: this.lastID,
            name,
            email,
            role,
            createdAt
          });
        }
      }
    );
  });
};

/**
 * Get a user by ID from the database
 * @param {number} id - User ID
 * @returns {Promise} Promise that resolves with the user object or null
 */
const getUserById = (id) => {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT * FROM users WHERE id = ?',
      [id],
      (err, row) => {
        if (err) {
          console.error('Error querying user:', err);
          reject(err);
        } else {
          resolve(row || null);
        }
      }
    );
  });
};

/**
 * Close the database connection
 * Call this when shutting down the service
 */
const closeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) {
        console.error('Error closing database:', err);
        reject(err);
      } else {
        console.log('Database connection closed');
        resolve();
      }
    });
  });
};

module.exports = {
  initializeDatabase,
  createUser,
  getUserById,
  closeDatabase
};
