/**
 * COURSE SERVICE IMPLEMENTATION
 * 
 * This file implements the gRPC CourseService.
 * It handles the business logic for CreateCourse, GetCourse, and ListCourses RPC methods.
 */

const db = require('./database');

/**
 * Implementation of the CourseService
 * Each method corresponds to an RPC endpoint defined in course.proto
 */
const courseServiceImpl = {
  /**
   * CreateCourse RPC Method
   * Creates a new course in the database
   * 
   * @param {object} call - The gRPC call containing the request
   * @param {function} callback - Callback to send the response
   */
  createCourse: async (call, callback) => {
    try {
      const { title, description, instructorId } = call.request;

      // Validate input
      if (!title || !description || !instructorId) {
        return callback({
          code: 3, // INVALID_ARGUMENT
          message: 'Missing required fields: title, description, instructorId'
        });
      }

      // Create course in database
      const course = await db.createCourse(title, description, instructorId);

      // Send response back to client
      callback(null, {
        id: course.id,
        title: course.title,
        description: course.description,
        instructorId: course.instructorId,
        createdAt: course.createdAt
      });
    } catch (error) {
      console.error('Error in createCourse:', error);
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  },

  /**
   * GetCourse RPC Method
   * Retrieves a course by ID from the database
   * 
   * @param {object} call - The gRPC call containing the request
   * @param {function} callback - Callback to send the response
   */
  getCourse: async (call, callback) => {
    try {
      const { id } = call.request;

      // Validate input
      if (!id) {
        return callback({
          code: 3, // INVALID_ARGUMENT
          message: 'Course ID is required'
        });
      }

      // Get course from database
      const course = await db.getCourseById(id);

      // Check if course exists
      if (!course) {
        return callback({
          code: 5, // NOT_FOUND
          message: `Course with ID ${id} not found`
        });
      }

      // Send response back to client
      callback(null, {
        id: course.id,
        title: course.title,
        description: course.description,
        instructorId: course.instructorId,
        createdAt: course.createdAt
      });
    } catch (error) {
      console.error('Error in getCourse:', error);
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  },

  /**
   * ListCourses RPC Method
   * Retrieves all courses from the database
   * 
   * @param {object} call - The gRPC call (no request data)
   * @param {function} callback - Callback to send the response
   */
  listCourses: async (call, callback) => {
    try {
      // Get all courses from database
      const courses = await db.getAllCourses();

      // Send response back to client
      callback(null, {
        courses: courses.map(course => ({
          id: course.id,
          title: course.title,
          description: course.description,
          instructorId: course.instructorId,
          createdAt: course.createdAt
        }))
      });
    } catch (error) {
      console.error('Error in listCourses:', error);
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  }
};

module.exports = courseServiceImpl;
