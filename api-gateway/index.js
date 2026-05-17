/**
 * API GATEWAY MAIN ENTRY POINT
 * 
 * This file starts the Express server with REST endpoints and GraphQL.
 * The API Gateway serves as the entry point to the entire microservices system.
 */

const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const grpcClients = require('./grpcClients');
const restRoutes = require('./routes');
const { typeDefs, resolvers } = require('./graphql');

const app = express();
const API_GATEWAY_PORT = 3000;

/**
 * Start the API Gateway
 */
const startApiGateway = async () => {
  try {
    console.log('🚀 Starting API Gateway...');
    console.log('');

    // Initialize middleware
    console.log('📋 Setting up middleware...');
    app.use(express.json());

    // Initialize gRPC clients
    grpcClients.initializeClients();

    // Mount REST routes
    console.log('📡 Registering REST routes...');
    app.use('/api', restRoutes);

    // Initialize Apollo Server for GraphQL
    console.log('📊 Setting up GraphQL server...');
    const server = new ApolloServer({
      typeDefs,
      resolvers,
      introspection: true, // Allow schema introspection in development
      plugins: [
        {
          // Log when GraphQL server starts
          serverWillStart: async () => {
            console.log('✅ GraphQL server ready');
          }
        }
      ]
    });

    // Start Apollo Server
    await server.start();

    // Mount GraphQL endpoint
    server.applyMiddleware({ app, path: '/graphql' });

    // Start Express server
    app.listen(API_GATEWAY_PORT, () => {
      console.log('');
      console.log('✅ API Gateway is running!');
      console.log('');
      console.log('📍 REST API endpoints:');
      console.log(`   http://localhost:${API_GATEWAY_PORT}/api/health`);
      console.log(`   http://localhost:${API_GATEWAY_PORT}/api/users`);
      console.log(`   http://localhost:${API_GATEWAY_PORT}/api/courses`);
      console.log(`   http://localhost:${API_GATEWAY_PORT}/api/enrollments`);
      console.log('');
      console.log('📊 GraphQL endpoint:');
      console.log(`   http://localhost:${API_GATEWAY_PORT}/graphql`);
      console.log('');
      console.log('🎤 Listening for requests...');
      console.log('');
    });

    // Handle graceful shutdown
    process.on('SIGTERM', () => {
      console.log('\n📴 SIGTERM received, shutting down gracefully...');
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Failed to start API Gateway:', error);
    process.exit(1);
  }
};

// Start the gateway
startApiGateway();
