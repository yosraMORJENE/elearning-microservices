/**
 * API GATEWAY - GraphQL SCHEMA & RESOLVERS
 * 
 * This file defines the GraphQL schema and resolvers for the API Gateway.
 * Resolvers communicate with microservices via gRPC.
 */

const { gql } = require('apollo-server-express');
const { promisifyGrpcCall, userClient, courseClient, enrollmentClient } = require('./grpcClients');

/**
 * GraphQL Schema Definition
 */
const typeDefs = gql`
  type User {
    id: Int!
    name: String!
    email: String!
    role: String!
    createdAt: Int!
  }

  type Course {
    id: Int!
    title: String!
    description: String!
    instructorId: Int!
    createdAt: Int!
    instructor: User
  }

  type Enrollment {
    id: String!
    studentId: Int!
    courseId: Int!
    status: String!
    enrolledAt: Int!
    completedAt: Int
    student: User
    course: Course
  }

  type Query {
    # User queries
    getUser(id: Int!): User
    
    # Course queries
    getCourse(id: Int!): Course
    listCourses: [Course!]!
    
    # Enrollment queries
    getEnrollment(id: String!): Enrollment
  }

  type Mutation {
    # User mutations
    createUser(name: String!, email: String!, role: String!): User!
    
    # Course mutations
    createCourse(title: String!, description: String!, instructorId: Int!): Course!
    
    # Enrollment mutations
    enrollStudent(studentId: Int!, courseId: Int!): Enrollment!
    completeCourse(enrollmentId: String!): Enrollment!
  }
`;

/**
 * GraphQL Resolvers
 */
const resolvers = {
  Query: {
    // Get user by ID
    getUser: async (_, { id }) => {
      const response = await promisifyGrpcCall(userClient(), 'getUser', { id });
      return response;
    },

    // Get course by ID
    getCourse: async (_, { id }) => {
      const response = await promisifyGrpcCall(courseClient(), 'getCourse', { id });
      return response;
    },

    // List all courses
    listCourses: async () => {
      const response = await promisifyGrpcCall(courseClient(), 'listCourses', {});
      return response.courses;
    },

    // Get enrollment by ID
    getEnrollment: async (_, { id }) => {
      const response = await promisifyGrpcCall(enrollmentClient(), 'getEnrollment', { id });
      return response;
    }
  },

  Mutation: {
    // Create user
    createUser: async (_, { name, email, role }) => {
      const response = await promisifyGrpcCall(userClient(), 'createUser', {
        name,
        email,
        role
      });
      return response;
    },

    // Create course
    createCourse: async (_, { title, description, instructorId }) => {
      const response = await promisifyGrpcCall(courseClient(), 'createCourse', {
        title,
        description,
        instructorId
      });
      return response;
    },

    // Enroll student
    enrollStudent: async (_, { studentId, courseId }) => {
      const response = await promisifyGrpcCall(enrollmentClient(), 'enrollStudent', {
        studentId,
        courseId
      });
      return response;
    },

    // Complete course
    completeCourse: async (_, { enrollmentId }) => {
      const response = await promisifyGrpcCall(enrollmentClient(), 'completeCoursre', {
        enrollmentId
      });
      return response;
    }
  },

  // Field resolvers for related data
  Course: {
    // Get instructor details for a course
    instructor: async (course) => {
      try {
        const response = await promisifyGrpcCall(userClient(), 'getUser', {
          id: course.instructorId
        });
        return response;
      } catch (error) {
        console.error('Error fetching instructor:', error);
        return null;
      }
    }
  },

  Enrollment: {
    // Get student details for an enrollment
    student: async (enrollment) => {
      try {
        const response = await promisifyGrpcCall(userClient(), 'getUser', {
          id: enrollment.studentId
        });
        return response;
      } catch (error) {
        console.error('Error fetching student:', error);
        return null;
      }
    },

    // Get course details for an enrollment
    course: async (enrollment) => {
      try {
        const response = await promisifyGrpcCall(courseClient(), 'getCourse', {
          id: enrollment.courseId
        });
        return response;
      } catch (error) {
        console.error('Error fetching course:', error);
        return null;
      }
    }
  }
};

module.exports = { typeDefs, resolvers };
