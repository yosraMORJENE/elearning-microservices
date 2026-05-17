/**
 * COURSE SERVICE DATABASE
 * 
 * This file initializes the SQLite database for the Course Service.
 * It creates the courses table and provides methods to work with it.
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Create database file in the service directory
const dbPath = path.join(__dirname, 'courses.db');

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
 * This function creates the courses table if it doesn't exist
 */
const initializeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.run(`
      CREATE TABLE IF NOT EXISTS courses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        instructorId INTEGER NOT NULL,
        createdAt INTEGER NOT NULL
      )
    `, (err) => {
      if (err) {
        console.error('Error creating courses table:', err);
        reject(err);
      } else {
        console.log('Courses table is ready');
        resolve();
      }
    });
  });
};

/**
 * Create a new course in the database
 * @param {string} title - Course title
 * @param {string} description - Course description
 * @param {number} instructorId - ID of the instructor creating the course
 * @returns {Promise} Promise that resolves with the created course
 */
const createCourse = (title, description, instructorId) => {
  return new Promise((resolve, reject) => {
    const createdAt = Date.now();
    db.run(
      'INSERT INTO courses (title, description, instructorId, createdAt) VALUES (?, ?, ?, ?)',
      [title, description, instructorId, createdAt],
      function(err) {
        if (err) {
          console.error('Error inserting course:', err);
          reject(err);
        } else {
          resolve({
            id: this.lastID,
            title,
            description,
            instructorId,
            createdAt
          });
        }
      }
    );
  });
};

/**
 * Get a course by ID from the database
 * @param {number} id - Course ID
 * @returns {Promise} Promise that resolves with the course object or null
 */
const getCourseById = (id) => {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT * FROM courses WHERE id = ?',
      [id],
      (err, row) => {
        if (err) {
          console.error('Error querying course:', err);
          reject(err);
        } else {
          resolve(row || null);
        }
      }
    );
  });
};

/**
 * Get all courses from the database
 * @returns {Promise} Promise that resolves with an array of courses
 */
const getAllCourses = () => {
  return new Promise((resolve, reject) => {
    db.all(
      'SELECT * FROM courses ORDER BY createdAt DESC',
      [],
      (err, rows) => {
        if (err) {
          console.error('Error querying courses:', err);
          reject(err);
        } else {
          resolve(rows || []);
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
  createCourse,
  getCourseById,
  getAllCourses,
  closeDatabase
};
