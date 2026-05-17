/**
 * USER SERVICE MAIN ENTRY POINT
 * 
 * This file starts the gRPC server for the User Service.
 * It loads the proto file, registers the service implementation, and binds to a port.
 */

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const db = require('./database');
const userServiceImpl = require('./userService');

// Port where the service will listen
const USER_SERVICE_PORT = 50051;

/**
 * Start the User Service gRPC server
 */
const startUserService = async () => {
  try {
    // Initialize database
    console.log('  Initializing database...');
    await db.initializeDatabase();

    // Load the proto file
    console.log(' Loading user.proto...');
    const protoPath = path.join(__dirname, '../proto/user.proto');
    const packageDefinition = protoLoader.loadSync(protoPath, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true
    });

    // Get the gRPC descriptor
    const userProto = grpc.loadPackageDefinition(packageDefinition).user;

    // Create a new gRPC server
    const server = new grpc.Server();

    // Register the service implementation
    console.log(' Registering UserService...');
    server.addService(userProto.UserService.service, userServiceImpl);

    // Bind the server to the port
    server.bindAsync(
      `0.0.0.0:${USER_SERVICE_PORT}`,
      grpc.ServerCredentials.createInsecure(),
      (err, port) => {
        if (err) {
          console.error(' Failed to bind server:', err);
          process.exit(1);
        }

        // Start the server
        server.start();
        console.log(` User Service is running on port ${port}`);
        console.log(' Listening for gRPC requests...');
      }
    );

    // Handle graceful shutdown
    process.on('SIGTERM', async () => {
      console.log('SIGTERM received, shutting down gracefully...');
      server.tryShutdown(() => {
        console.log('Server shutdown complete');
        db.closeDatabase().then(() => process.exit(0));
      });
    });

  } catch (error) {
    console.error(' Failed to start User Service:', error);
    process.exit(1);
  }
};

// Start the service
startUserService();
