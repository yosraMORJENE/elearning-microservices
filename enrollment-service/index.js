/**
 * ENROLLMENT SERVICE MAIN ENTRY POINT
 * 
 * This file starts the gRPC server for the Enrollment Service.
 * It initializes the database, Kafka producer, loads the proto file,
 * registers the service implementation, and binds to a port.
 */

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const db = require('./database');
const kafka = require('./kafkaProducer');
const enrollmentServiceImpl = require('./enrollmentService');

// Port where the service will listen
const ENROLLMENT_SERVICE_PORT = 50053;

/**
 * Start the Enrollment Service gRPC server
 */
const startEnrollmentService = async () => {
  try {
    // Initialize database
    console.log('  Initializing RxDB database...');
    await db.initializeDatabase();

    // Connect to Kafka (non-fatal)
    console.log('Connecting to Kafka...');
    try {
      await kafka.connectProducer();
    } catch (kErr) {
      // Kafka is optional for the demo — continue without exiting so the gRPC API remains available.
      console.warn('⚠️ Kafka producer failed to connect — continuing without Kafka. Events will be skipped.');
      console.warn(kErr && kErr.message ? kErr.message : kErr);
    }

    // Load the proto file
    console.log(' Loading enrollment.proto...');
    const protoPath = path.join(__dirname, '../proto/enrollment.proto');
    const packageDefinition = protoLoader.loadSync(protoPath, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true
    });

    // Get the gRPC descriptor
    const enrollmentProto = grpc.loadPackageDefinition(packageDefinition).enrollment;

    // Create a new gRPC server
    const server = new grpc.Server();

    // Register the service implementation
    console.log('📝 Registering EnrollmentService...');
    server.addService(enrollmentProto.EnrollmentService.service, enrollmentServiceImpl);

    // Bind the server to the port
    server.bindAsync(
      `0.0.0.0:${ENROLLMENT_SERVICE_PORT}`,
      grpc.ServerCredentials.createInsecure(),
      (err, port) => {
        if (err) {
          console.error(' Failed to bind server:', err);
          process.exit(1);
        }

        // Start the server
        server.start();
        console.log(` Enrollment Service is running on port ${port}`);
        console.log('Listening for gRPC requests...');
      }
    );

    // Handle graceful shutdown
    process.on('SIGTERM', async () => {
      console.log(' SIGTERM received, shutting down gracefully...');
      server.tryShutdown(async () => {
        console.log(' Server shutdown complete');
        await kafka.disconnectProducer();
        await db.closeDatabase();
        process.exit(0);
      });
    });

  } catch (error) {
    console.error(' Failed to start Enrollment Service:', error);
    process.exit(1);
  }
};

// Start the service
startEnrollmentService();
