/**
 * API GATEWAY - REST ROUTES
 * 
 * This file defines all REST endpoints for the API Gateway.
 * Each endpoint communicates with microservices via gRPC.
 */

const express = require('express');
const { promisifyGrpcCall, userClient, courseClient, enrollmentClient } = require('./grpcClients');

const router = express.Router();

/**
 * USER ENDPOINTS
 */

/**
 * POST /users
 * Create a new user
 * Body: { name, email, role }
 */
router.post('/users', async (req, res) => {
  try {
    const { name, email, role } = req.body;

    // Call User Service via gRPC
    const response = await promisifyGrpcCall(userClient(), 'createUser', {
      name,
      email,
      role
    });

    res.status(201).json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /users/:id
 * Get a user by ID
 */
router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Call User Service via gRPC
    const response = await promisifyGrpcCall(userClient(), 'getUser', {
      id: parseInt(id)
    });

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * COURSE ENDPOINTS
 */

/**
 * POST /courses
 * Create a new course
 * Body: { title, description, instructorId }
 */
router.post('/courses', async (req, res) => {
  try {
    const { title, description, instructorId } = req.body;

    // Call Course Service via gRPC
    const response = await promisifyGrpcCall(courseClient(), 'createCourse', {
      title,
      description,
      instructorId
    });

    res.status(201).json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /courses/:id
 * Get a course by ID
 */
router.get('/courses/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Call Course Service via gRPC
    const response = await promisifyGrpcCall(courseClient(), 'getCourse', {
      id: parseInt(id)
    });

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error fetching course:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /courses
 * List all courses
 */
router.get('/courses', async (req, res) => {
  try {
    // Call Course Service via gRPC
    const response = await promisifyGrpcCall(courseClient(), 'listCourses', {});

    res.json({
      success: true,
      data: response.courses
    });
  } catch (error) {
    console.error('Error listing courses:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * ENROLLMENT ENDPOINTS
 */

/**
 * POST /enrollments
 * Enroll a student in a course
 * Body: { studentId, courseId }
 */
router.post('/enrollments', async (req, res) => {
  try {
    const { studentId, courseId } = req.body;

    // Call Enrollment Service via gRPC
    const response = await promisifyGrpcCall(enrollmentClient(), 'enrollStudent', {
      studentId,
      courseId
    });

    res.status(201).json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error enrolling student:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * POST /enrollments/:id/complete
 * Mark an enrollment as completed
 */
router.post('/enrollments/:id/complete', async (req, res) => {
  try {
    const { id } = req.params;

    // Call Enrollment Service via gRPC
    const response = await promisifyGrpcCall(enrollmentClient(), 'completeCoursre', {
      enrollmentId: id
    });

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error completing course:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * GET /enrollments/:id
 * Get an enrollment by ID
 */
router.get('/enrollments/:id', async (req, res) => {
  try {
    const { id } = req.params;

    // Call Enrollment Service via gRPC
    const response = await promisifyGrpcCall(enrollmentClient(), 'getEnrollment', {
      id
    });

    res.json({
      success: true,
      data: response
    });
  } catch (error) {
    console.error('Error fetching enrollment:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * HEALTH CHECK ENDPOINT
 */

/**
 * GET /health
 * Check if API Gateway is running
 */
router.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'API Gateway is running'
  });
});

module.exports = router;
