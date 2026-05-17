/**
 * API GATEWAY - gRPC CLIENTS
 * 
 * This file creates gRPC clients that connect to the microservices.
 * The API Gateway uses these clients to communicate with services via gRPC.
 */

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

// gRPC service endpoints
const SERVICES = {
  USER_SERVICE: 'localhost:50051',
  COURSE_SERVICE: 'localhost:50052',
  ENROLLMENT_SERVICE: 'localhost:50053'
};

let userClient = null;
let courseClient = null;
let enrollmentClient = null;

/**
 * Load a proto file and return the package
 */
const loadProto = (protoFileName) => {
  const protoPath = path.join(__dirname, '../proto', protoFileName);
  const packageDefinition = protoLoader.loadSync(protoPath, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true
  });
  return grpc.loadPackageDefinition(packageDefinition);
};

/**
 * Initialize gRPC clients for all services
 */
const initializeClients = () => {
  try {
    console.log('📡 Initializing gRPC clients...');

    // Load proto files
    const userProto = loadProto('user.proto');
    const courseProto = loadProto('course.proto');
    const enrollmentProto = loadProto('enrollment.proto');

    // Create clients
    userClient = new userProto.user.UserService(
      SERVICES.USER_SERVICE,
      grpc.credentials.createInsecure()
    );

    courseClient = new courseProto.course.CourseService(
      SERVICES.COURSE_SERVICE,
      grpc.credentials.createInsecure()
    );

    enrollmentClient = new enrollmentProto.enrollment.EnrollmentService(
      SERVICES.ENROLLMENT_SERVICE,
      grpc.credentials.createInsecure()
    );

    console.log('✅ gRPC clients initialized');
  } catch (error) {
    console.error('❌ Error initializing gRPC clients:', error);
    throw error;
  }
};

/**
 * Promisify gRPC calls (convert callback-based to Promise-based)
 */
const promisifyGrpcCall = (client, methodName, request) => {
  return new Promise((resolve, reject) => {
    client[methodName](request, (error, response) => {
      if (error) {
        reject(error);
      } else {
        resolve(response);
      }
    });
  });
};

// Export clients and utilities
module.exports = {
  initializeClients,
  promisifyGrpcCall,
  userClient: () => userClient,
  courseClient: () => courseClient,
  enrollmentClient: () => enrollmentClient
};
