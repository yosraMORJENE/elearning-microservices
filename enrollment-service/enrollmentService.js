/**
 * ENROLLMENT SERVICE IMPLEMENTATION
 * 
 * This file implements the gRPC EnrollmentService.
 * It handles business logic for EnrollStudent, CompleteCourse, and GetEnrollment RPC methods.
 * It also publishes Kafka events for important actions.
 */

const db = require('./database');
const kafka = require('./kafkaProducer');

/**
 * Implementation of the EnrollmentService
 * Each method corresponds to an RPC endpoint defined in enrollment.proto
 */
const enrollmentServiceImpl = {
  /**
   * EnrollStudent RPC Method
   * Enrolls a student in a course and publishes a Kafka event
   * 
   * @param {object} call - The gRPC call containing the request
   * @param {function} callback - Callback to send the response
   */
  enrollStudent: async (call, callback) => {
    try {
      const { studentId, courseId } = call.request;

      // Validate input
      if (!studentId || !courseId) {
        return callback({
          code: 3, // INVALID_ARGUMENT
          message: 'Missing required fields: studentId, courseId'
        });
      }

      // Create enrollment in database
      const enrollment = await db.enrollStudent(studentId, courseId);

      // Publish Kafka event
      await kafka.publishStudentEnrolled(studentId, courseId, enrollment.id);

      // Send response back to client
      callback(null, {
        id: enrollment.id,
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt || 0
      });
    } catch (error) {
      console.error('Error in enrollStudent:', error);
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  },

  /**
   * CompleteCourse RPC Method
   * Marks a course as completed and publishes a Kafka event
   * 
   * @param {object} call - The gRPC call containing the request
   * @param {function} callback - Callback to send the response
   */
  completeCoursre: async (call, callback) => {
    try {
      const { enrollmentId } = call.request;

      // Validate input
      if (!enrollmentId) {
        return callback({
          code: 3, // INVALID_ARGUMENT
          message: 'Enrollment ID is required'
        });
      }

      // Get enrollment to check status
      const existingEnrollment = await db.getEnrollmentById(enrollmentId);

      if (!existingEnrollment) {
        return callback({
          code: 5, // NOT_FOUND
          message: `Enrollment with ID ${enrollmentId} not found`
        });
      }

      // Mark course as completed
      const enrollment = await db.completeCourse(enrollmentId);

      // Publish Kafka event
      await kafka.publishCourseCompleted(
        enrollment.studentId,
        enrollment.courseId,
        enrollment.id
      );

      // Send response back to client
      callback(null, {
        id: enrollment.id,
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt || 0
      });
    } catch (error) {
      console.error('Error in completeCoursre:', error);
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  },

  /**
   * GetEnrollment RPC Method
   * Retrieves an enrollment by ID
   * 
   * @param {object} call - The gRPC call containing the request
   * @param {function} callback - Callback to send the response
   */
  getEnrollment: async (call, callback) => {
    try {
      const { id } = call.request;

      // Validate input
      if (!id) {
        return callback({
          code: 3, // INVALID_ARGUMENT
          message: 'Enrollment ID is required'
        });
      }

      // Get enrollment from database
      const enrollment = await db.getEnrollmentById(id);

      // Check if enrollment exists
      if (!enrollment) {
        return callback({
          code: 5, // NOT_FOUND
          message: `Enrollment with ID ${id} not found`
        });
      }

      // Send response back to client
      callback(null, {
        id: enrollment.id,
        studentId: enrollment.studentId,
        courseId: enrollment.courseId,
        status: enrollment.status,
        enrolledAt: enrollment.enrolledAt,
        completedAt: enrollment.completedAt || 0
      });
    } catch (error) {
      console.error('Error in getEnrollment:', error);
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  }
};

module.exports = enrollmentServiceImpl;
