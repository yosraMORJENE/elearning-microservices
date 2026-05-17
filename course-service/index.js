/**
 * COURSE SERVICE MAIN ENTRY POINT
 * 
 * This file starts the gRPC server for the Course Service.
 * It loads the proto file, registers the service implementation, and binds to a port.
 */

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const db = require('./database');
const courseServiceImpl = require('./courseService');

// Port where the service will listen
const COURSE_SERVICE_PORT = 50052;

/**
 * Start the Course Service gRPC server
 */
const startCourseService = async () => {
  try {
    // Initialize database
    console.log(' Initializing database...');
    await db.initializeDatabase();

    // Load the proto file
    console.log(' Loading course.proto...');
    const protoPath = path.join(__dirname, '../proto/course.proto');
    const packageDefinition = protoLoader.loadSync(protoPath, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true
    });

    // Get the gRPC descriptor
    const courseProto = grpc.loadPackageDefinition(packageDefinition).course;

    // Create a new gRPC server
    const server = new grpc.Server();

    // Register the service implementation
    console.log(' Registering CourseService...');
    server.addService(courseProto.CourseService.service, courseServiceImpl);

    // Bind the server to the port
    server.bindAsync(
      `0.0.0.0:${COURSE_SERVICE_PORT}`,
      grpc.ServerCredentials.createInsecure(),
      (err, port) => {
        if (err) {
          console.error(' Failed to bind server:', err);
          process.exit(1);
        }

        // Start the server
        server.start();
        console.log(` Course Service is running on port ${port}`);
        console.log(' Listening for gRPC requests...');
      }
    );

    // Handle graceful shutdown
    process.on('SIGTERM', async () => {
      console.log(' SIGTERM received, shutting down gracefully...');
      server.tryShutdown(() => {
        console.log(' Server shutdown complete');
        db.closeDatabase().then(() => process.exit(0));
      });
    });

  } catch (error) {
    console.error(' Failed to start Course Service:', error);
    process.exit(1);
  }
};

// Start the service
startCourseService();
