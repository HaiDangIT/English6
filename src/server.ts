import dotenv from 'dotenv';
import { createApp } from './app.js';

// Load environment variables
dotenv.config();

// Configuration
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';
const PROTOCOL = process.env.HTTPS === 'true' ? 'https' : 'http';
const BASE_URL = `${PROTOCOL}://localhost:${PORT}`;

// Create Express application
const app = createApp();

// ============================================
// START SERVER
// ============================================

const server = app.listen(PORT, () => {
  console.log('');
  console.log('═══════════════════════════════════════════════════════');
  console.log('🚀 English Learning Platform API');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`📡 Server:          ${BASE_URL}`);
  console.log(`🏥 Health Check:    ${BASE_URL}/health`);
  console.log(`📖 Swagger UI:      ${BASE_URL}/api-docs`);
  console.log(`📄 OpenAPI JSON:    ${BASE_URL}/api-docs.json`);
  console.log(`📚 API Routes:      ${BASE_URL}/api`);
  console.log(`🌍 Environment:     ${NODE_ENV}`);
  console.log(`🔒 Protocol:        ${PROTOCOL.toUpperCase()}`);
  console.log('═══════════════════════════════════════════════════════');
  console.log('');
  console.log('📋 Available Endpoints:');
  console.log(`   • Authentication:  ${BASE_URL}/api/auth/*`);
  console.log(`   • Courses:         ${BASE_URL}/api/courses/*`);
  console.log(`   • Lessons:         ${BASE_URL}/api/lessons/*`);
  console.log(`   • Questions:       ${BASE_URL}/api/questions/*`);
  console.log(`   • Progress:        ${BASE_URL}/api/progress/*`);
  console.log('');
  console.log('✅ Server is ready to accept requests');
  console.log('');
});

// ============================================
// GRACEFUL SHUTDOWN
// ============================================

/**
 * Handle graceful shutdown on SIGTERM
 */
process.on('SIGTERM', () => {
  console.log('');
  console.log('⚠️  SIGTERM signal received');
  console.log('🔄 Closing HTTP server gracefully...');
  
  server.close(() => {
    console.log('✅ HTTP server closed');
    console.log('👋 Process terminated');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    console.error('❌ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
});

/**
 * Handle graceful shutdown on SIGINT (Ctrl+C)
 */
process.on('SIGINT', () => {
  console.log('');
  console.log('⚠️  SIGINT signal received (Ctrl+C)');
  console.log('🔄 Closing HTTP server gracefully...');
  
  server.close(() => {
    console.log('✅ HTTP server closed');
    console.log('👋 Process terminated');
    process.exit(0);
  });

  // Force close after 10 seconds
  setTimeout(() => {
    console.error('❌ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
});

/**
 * Handle uncaught exceptions
 */
process.on('uncaughtException', (error) => {
  console.error('');
  console.error('❌ UNCAUGHT EXCEPTION! Shutting down...');
  console.error('Error:', error.message);
  console.error('Stack:', error.stack);
  process.exit(1);
});

/**
 * Handle unhandled promise rejections
 */
process.on('unhandledRejection', (reason, promise) => {
  console.error('');
  console.error('❌ UNHANDLED REJECTION! Shutting down...');
  console.error('Reason:', reason);
  console.error('Promise:', promise);
  process.exit(1);
});

export default server;
