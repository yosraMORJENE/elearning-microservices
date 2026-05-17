/**
 * ENROLLMENT SERVICE DATABASE (RxDB)
 * 
 * This file initializes the RxDB database for the Enrollment Service.
 * RxDB is a NoSQL database that works great for this use case.
 */

const { createRxDatabase } = require('rxdb');
const { getRxStorageMemory } = require('rxdb/plugins/storage-memory');

let db = null;
let enrollmentCollection = null;
// Fallback in-memory store used when RxDB initialization fails
const inMemoryStore = new Map();

/**
 * Schema for enrollment documents in RxDB
 */
const enrollmentSchema = {
  title: 'enrollment schema',
  description: 'Stores enrollment information for students in courses',
  version: 0,
  type: 'object',
  // RxDB expects primaryKey at the schema root
  primaryKey: '_id',
  properties: {
    _id: {
      type: 'string'
    },
    studentId: {
      type: 'number',
      description: 'ID of the student'
    },
    courseId: {
      type: 'number',
      description: 'ID of the course'
    },
    status: {
      type: 'string',
      enum: ['ENROLLED', 'COMPLETED'],
      description: 'Current status of the enrollment'
    },
    enrolledAt: {
      type: 'number',
      description: 'Timestamp when enrolled'
    },
    completedAt: {
      type: ['number', 'null'],
      description: 'Timestamp when completed (null if not completed)'
    }
  },
  required: ['studentId', 'courseId', 'status', 'enrolledAt']
};

/**
 * Initialize RxDB and create collections
 */
const initializeDatabase = async () => {
  try {
    // Try to create RxDB database
    db = await createRxDatabase({
      name: 'enrollmentdb',
      storage: getRxStorageMemory()
    });

    // Create collection
    await db.addCollections({
      enrollments: {
        schema: enrollmentSchema
      }
    });

    enrollmentCollection = db.collections.enrollments;
    console.log('✅ RxDB database initialized successfully');
  } catch (error) {
    // If RxDB initialization fails, fall back to a simple in-memory store
    console.error('❌ Error initializing RxDB — falling back to in-memory store:', error.message || error);
    db = null;
    enrollmentCollection = null;
    inMemoryStore.clear();
    console.log('ℹ️  In-memory enrollment store initialized');
  }
};

/**
 * Create a new enrollment
 * @param {number} studentId - ID of the student
 * @param {number} courseId - ID of the course
 * @returns {Promise} Promise that resolves with the created enrollment
 */
const enrollStudent = async (studentId, courseId) => {
  try {
    const enrolledAt = Date.now();
    const _id = `${studentId}-${courseId}-${enrolledAt}`;

    if (enrollmentCollection && typeof enrollmentCollection.insert === 'function') {
      const doc = await enrollmentCollection.insert({
        _id,
        studentId,
        courseId,
        status: 'ENROLLED',
        enrolledAt,
        completedAt: null
      });

      // doc is an RxDocument — convert to plain JSON
      const plain = doc.toJSON();

      return {
        id: plain._id,
        studentId: plain.studentId,
        courseId: plain.courseId,
        status: plain.status,
        enrolledAt: plain.enrolledAt,
        completedAt: plain.completedAt
      };
    }

    // Fallback: in-memory store
    const record = {
      _id,
      studentId,
      courseId,
      status: 'ENROLLED',
      enrolledAt,
      completedAt: null
    };
    inMemoryStore.set(_id, record);
    return {
      id: _id,
      studentId,
      courseId,
      status: 'ENROLLED',
      enrolledAt,
      completedAt: null
    };
  } catch (error) {
    console.error('Error enrolling student:', error);
    throw error;
  }
};

/**
 * Mark a course as completed for an enrollment
 * @param {string} enrollmentId - ID of the enrollment
 * @returns {Promise} Promise that resolves with the updated enrollment
 */
const completeCourse = async (enrollmentId) => {
  try {
    if (enrollmentCollection && typeof enrollmentCollection.findOne === 'function') {
      const enrollment = await enrollmentCollection.findOne().where('_id').eq(enrollmentId).exec();

      if (!enrollment) {
        throw new Error('Enrollment not found');
      }

      const completedAt = Date.now();
      await enrollment.patch({
        status: 'COMPLETED',
        completedAt
      });

      return {
        id: enrollment._id,
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt
      };
    }

    // Fallback: in-memory store
    const record = inMemoryStore.get(enrollmentId);
    if (!record) throw new Error('Enrollment not found');
    record.status = 'COMPLETED';
    record.completedAt = Date.now();
    inMemoryStore.set(enrollmentId, record);
    return {
      id: record._id,
      studentId: record.studentId,
      courseId: record.courseId,
      status: record.status,
      enrolledAt: record.enrolledAt,
      completedAt: record.completedAt
    };
  } catch (error) {
    console.error('Error completing course:', error);
    throw error;
  }
};

/**
 * Get an enrollment by ID
 * @param {string} enrollmentId - ID of the enrollment
 * @returns {Promise} Promise that resolves with the enrollment or null
 */
const getEnrollmentById = async (enrollmentId) => {
  try {
    if (enrollmentCollection && typeof enrollmentCollection.findOne === 'function') {
      const enrollment = await enrollmentCollection.findOne().where('_id').eq(enrollmentId).exec();

      if (!enrollment) {
        return null;
      }

      return {
        id: enrollment._id,
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt
      };
    }

    // Fallback: in-memory store
    const record = inMemoryStore.get(enrollmentId);
    if (!record) return null;
    return {
      id: record._id,
      studentId: record.studentId,
      courseId: record.courseId,
      status: record.status,
      enrolledAt: record.enrolledAt,
      completedAt: record.completedAt
    };
  } catch (error) {
    console.error('Error getting enrollment:', error);
    throw error;
  }
};

/**
 * Close the database connection
 */
const closeDatabase = async () => {
  try {
    if (db) {
      await db.destroy();
      console.log('✅ RxDB database closed');
    }
  } catch (error) {
    console.error('Error closing database:', error);
    throw error;
  }
};

module.exports = {
  initializeDatabase,
  enrollStudent,
  completeCourse,
  getEnrollmentById,
  closeDatabase
};
