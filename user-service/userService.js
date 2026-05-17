/**
 * USER SERVICE IMPLEMENTATION
 * 
 * This file implements the gRPC UserService.
 * It handles the business logic for CreateUser and GetUser RPC methods.
 */

const db = require('./database');

/**
 * Implementation of the UserService
 * Each method corresponds to an RPC endpoint defined in user.proto
 */
const userServiceImpl = {
  /**
   * CreateUser RPC Method
   * Creates a new user in the database
   * 
   * @param {object} call - The gRPC call containing the request
   * @param {function} callback - Callback to send the response
   */
  createUser: async (call, callback) => {
    try {
      const { name, email, role } = call.request;

      // Validate input
      if (!name || !email || !role) {
        return callback({
          code: 3, // INVALID_ARGUMENT
          message: 'Missing required fields: name, email, role'
        });
      }

      if (role !== 'student' && role !== 'instructor') {
        return callback({
          code: 3,
          message: 'Role must be either "student" or "instructor"'
        });
      }

      // Create user in database
      const user = await db.createUser(name, email, role);

      // Send response back to client
      callback(null, {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      });
    } catch (error) {
      console.error('Error in createUser:', error);
      
      // Handle duplicate email error
      if (error.message.includes('UNIQUE constraint failed')) {
        return callback({
          code: 6, // ALREADY_EXISTS
          message: 'Email already exists'
        });
      }

      // Generic error
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  },

  /**
   * GetUser RPC Method
   * Retrieves a user by ID from the database
   * 
   * @param {object} call - The gRPC call containing the request
   * @param {function} callback - Callback to send the response
   */
  getUser: async (call, callback) => {
    try {
      const { id } = call.request;

      // Validate input
      if (!id) {
        return callback({
          code: 3, // INVALID_ARGUMENT
          message: 'User ID is required'
        });
      }

      // Get user from database
      const user = await db.getUserById(id);

      // Check if user exists
      if (!user) {
        return callback({
          code: 5, // NOT_FOUND
          message: `User with ID ${id} not found`
        });
      }

      // Send response back to client
      callback(null, {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      });
    } catch (error) {
      console.error('Error in getUser:', error);
      callback({
        code: 13, // INTERNAL
        message: 'Internal server error'
      });
    }
  }
};

module.exports = userServiceImpl;
