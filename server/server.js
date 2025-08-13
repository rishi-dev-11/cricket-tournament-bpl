// /**
//  * Main backend entry point for Cricket Tournament Management System
//  * Multi-tournament cricket manager with admin authentication and live scoring
//  * Built for scalability with comprehensive error handling and logging
//  */
// require('dotenv').config();
// const express = require('express');
// const mongoose = require('mongoose');
// const cors = require('cors');
// const fs = require('fs');
// const path = require('path');

// // Import all route modules
// const authRoutes = require('./routes/auth');
// const tournamentRoutes = require('./routes/tournaments');
// const teamRoutes = require('./routes/teams');
// const playerRoutes = require('./routes/players');
// const matchRoutes = require('./routes/matches');
// const scoringRoutes = require('./routes/scoring');
// const pointsRoutes = require('./routes/points');
// const leaderboardRoutes = require('./routes/leaderboard');
// const exportRoutes = require('./routes/export');

// const app = express();
// const PORT = process.env.PORT || 5000;

// // Create logs directory if it doesn't exist
// const logsDir = path.join(__dirname, 'logs');
// if (!fs.existsSync(logsDir)) {
//   fs.mkdirSync(logsDir);
//   console.log('📁 Created logs directory');
// }

// // Console colors for better logging visibility
// const colors = {
//   reset: '\x1b[0m',
//   bright: '\x1b[1m',
//   dim: '\x1b[2m',
//   red: '\x1b[31m',
//   green: '\x1b[32m',
//   yellow: '\x1b[33m',
//   blue: '\x1b[34m',
//   magenta: '\x1b[35m',
//   cyan: '\x1b[36m',
//   white: '\x1b[37m',
//   bgRed: '\x1b[41m',
//   bgYellow: '\x1b[43m'
// };

// // Enhanced logging functions with file persistence
// const logToFile = (level, message, error = null) => {
//   const timestamp = new Date().toISOString();
//   const logEntry = {
//     timestamp,
//     level,
//     message,
//     ...(error && {
//       error: {
//         name: error.name,
//         message: error.message,
//         stack: error.stack,
//         code: error.code
//       }
//     }),
//     process: {
//       pid: process.pid,
//       memory: process.memoryUsage(),
//       uptime: process.uptime()
//     }
//   };
  
//   const logFile = path.join(logsDir, `${level}-${new Date().toISOString().split('T')[0]}.log`);
//   try {
//     fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
//   } catch (fileError) {
//     console.error('Failed to write to log file:', fileError.message);
//   }
// };

// const log = {
//   info: (msg) => {
//     const logMsg = `${colors.blue}ℹ️  INFO${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     logToFile('info', msg);
//   },
//   success: (msg) => {
//     const logMsg = `${colors.green}✅ SUCCESS${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     logToFile('success', msg);
//   },
//   warning: (msg, error = null) => {
//     const logMsg = `${colors.yellow}⚠️  WARNING${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     if (error) {
//       console.log(`${colors.yellow}   Stack: ${error.stack}${colors.reset}`);
//     }
//     logToFile('warning', msg, error);
//   },
//   error: (msg, error = null) => {
//     const logMsg = `${colors.red}❌ ERROR${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     if (error) {
//       console.log(`${colors.red}   Name: ${error.name}${colors.reset}`);
//       console.log(`${colors.red}   Message: ${error.message}${colors.reset}`);
//       console.log(`${colors.red}   Stack: ${error.stack}${colors.reset}`);
//     }
//     logToFile('error', msg, error);
//   },
//   critical: (msg, error = null) => {
//     const logMsg = `${colors.bgRed}${colors.white}💥 CRITICAL${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     if (error) {
//       console.log(`${colors.bgRed}${colors.white} CRITICAL ERROR DETAILS:${colors.reset}`);
//       console.log(`${colors.red}   Name: ${error.name}${colors.reset}`);
//       console.log(`${colors.red}   Message: ${error.message}${colors.reset}`);
//       console.log(`${colors.red}   Stack: ${error.stack}${colors.reset}`);
//     }
//     logToFile('critical', msg, error);
//   },
//   request: (method, url, status, duration = null, error = null) => {
//     const statusColor = status >= 500 ? colors.red : status >= 400 ? colors.yellow : colors.green;
//     const durationText = duration ? ` (${duration}ms)` : '';
//     const logMsg = `${colors.cyan}🌐 REQUEST${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${colors.bright}${method}${colors.reset} ${url} ${statusColor}${status}${colors.reset}${durationText}`;
//     console.log(logMsg);
//     if (status >= 400 && error) {
//       console.log(`${colors.red}   Request Error: ${error.message}${colors.reset}`);
//       logToFile('error', `${method} ${url} - ${status}`, error);
//     } else {
//       logToFile('request', `${method} ${url} - ${status}${durationText}`);
//     }
//   },
//   database: (msg, error = null) => {
//     const logMsg = `${colors.magenta}🗄️  DATABASE${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     if (error) {
//       console.log(`${colors.red}   DB Error: ${error.message}${colors.reset}`);
//       logToFile('error', `DATABASE: ${msg}`, error);
//     } else {
//       logToFile('database', msg);
//     }
//   },
//   auth: (msg, error = null) => {
//     const logMsg = `${colors.yellow}🔐 AUTH${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     if (error) {
//       console.log(`${colors.red}   Auth Error: ${error.message}${colors.reset}`);
//       logToFile('error', `AUTH: ${msg}`, error);
//     } else {
//       logToFile('auth', msg);
//     }
//   },
//   match: (msg, error = null) => {
//     const logMsg = `${colors.green}🏏 MATCH${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
//     console.log(logMsg);
//     if (error) {
//       console.log(`${colors.red}   Match Error: ${error.message}${colors.reset}`);
//       logToFile('error', `MATCH: ${msg}`, error);
//     } else {
//       logToFile('match', msg);
//     }
//   }
// };

// // Request logging middleware with performance monitoring
// app.use((req, res, next) => {
//   const start = Date.now();
//   let requestError = null;

//   // Log incoming request
//   log.info(`Incoming ${req.method} request to ${req.url} from ${req.ip || req.connection.remoteAddress}`);

//   // Log request body for POST/PUT requests (excluding sensitive data)
//   if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
//     const sanitizedBody = { ...req.body };
//     // Hide sensitive fields
//     if (sanitizedBody.password) sanitizedBody.password = '***HIDDEN***';
//     if (sanitizedBody.otp) sanitizedBody.otp = '***HIDDEN***';
//     if (sanitizedBody.passcode) sanitizedBody.passcode = '***HIDDEN***';
//     if (sanitizedBody.token) sanitizedBody.token = '***HIDDEN***';
//     log.info(`Request body: ${JSON.stringify(sanitizedBody, null, 2)}`);
//   }

//   // Override res.json to log response
//   const originalJson = res.json;
//   res.json = function(data) {
//     const duration = Date.now() - start;
    
//     // Check if response contains error
//     if (data && (data.error || data.msg?.toLowerCase().includes('error') || res.statusCode >= 400)) {
//       requestError = new Error(data.error || data.msg || 'Request failed');
//     }

//     log.request(req.method, req.url, res.statusCode, duration, requestError);
    
//     // Log slow requests (over 1 second)
//     if (duration > 1000) {
//       log.warning(`Slow request detected: ${req.method} ${req.url} took ${duration}ms`);
//     }

//     return originalJson.call(this, data);
//   };

//   // Handle request timeout (30 seconds)
//   req.setTimeout(30000, () => {
//     const timeoutError = new Error(`Request timeout: ${req.method} ${req.url}`);
//     log.error('Request timeout occurred', timeoutError);
//     if (!res.headersSent) {
//       res.status(408).json({ msg: 'Request timeout' });
//     }
//   });

//   next();
// });

// // CORS middleware with proper configuration
// app.use(cors({
//   origin: process.env.CLIENT_URL || 'http://localhost:3000',
//   credentials: true,
//   optionsSuccessStatus: 200,
//   methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
//   allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
// }));
// log.info('CORS middleware configured');

// // JSON parser middleware with size limit
// app.use(express.json({
//   limit: '10mb',
//   verify: (req, res, buf) => {
//     try {
//       JSON.parse(buf);
//     } catch (e) {
//       log.error('Invalid JSON in request body', e);
//       const error = new Error('Invalid JSON format');
//       error.status = 400;
//       throw error;
//     }
//   }
// }));

// // URL-encoded parser for form data
// app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// log.info('Request parsing middleware configured');

// // MongoDB connection with comprehensive error handling
// log.info('Attempting to connect to MongoDB...');
// mongoose.connect(process.env.MONGO_URI, {
//   useNewUrlParser: true,
//   useUnifiedTopology: true,
//   serverSelectionTimeoutMS: 5000,
//   socketTimeoutMS: 45000,
//   maxPoolSize: 10,
//   bufferMaxEntries: 0,
// }).then(() => {
//   log.success('MongoDB connected successfully');
//   log.database(`Connected to database: ${mongoose.connection.name}`);
// }).catch(err => {
//   log.critical('MongoDB connection failed - Server will exit', err);
//   process.exit(1);
// });

// // MongoDB connection event listeners
// mongoose.connection.on('connected', () => {
//   log.database('Mongoose connected to MongoDB');
// });

// mongoose.connection.on('error', (err) => {
//   log.error('Mongoose connection error', err);
// });

// mongoose.connection.on('disconnected', () => {
//   log.warning('Mongoose disconnected from MongoDB');
// });

// mongoose.connection.on('reconnected', () => {
//   log.success('Mongoose reconnected to MongoDB');
// });

// mongoose.connection.on('timeout', () => {
//   log.error('Mongoose connection timeout');
// });

// mongoose.connection.on('close', () => {
//   log.warning('Mongoose connection closed');
// });

// // Graceful shutdown handlers
// const gracefulShutdown = (signal) => {
//   log.warning(`Received ${signal}, closing MongoDB connection...`);
//   mongoose.connection.close(() => {
//     log.info(`MongoDB connection closed through ${signal}`);
//     process.exit(0);
//   });
// };

// process.on('SIGINT', () => gracefulShutdown('SIGINT'));
// process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// // Health check route
// app.get('/health', (req, res) => {
//   const health = {
//     status: 'UP',
//     timestamp: new Date().toISOString(),
//     uptime: process.uptime(),
//     memory: process.memoryUsage(),
//     database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
//     version: '1.0.0',
//     environment: process.env.NODE_ENV || 'development'
//   };
//   res.status(200).json(health);
// });

// // Root route with system information
// app.get('/', (req, res) => {
//   log.info('Root route accessed');
//   res.json({
//     message: 'Cricket Tournament Manager Backend API',
//     version: '1.0.0',
//     status: 'Running',
//     timestamp: new Date().toISOString(),
//     uptime: process.uptime(),
//     features: [
//       'Multi-tournament management',
//       'Admin authentication with session limits',
//       'Live scoring with undo/redo',
//       'Points table with NRR calculation',
//       'Player statistics and leaderboards',
//       'Match data export',
//       'Public live score viewing'
//     ],
//     endpoints: {
//       auth: '/api/auth',
//       tournaments: '/api/tournaments',
//       teams: '/api/teams',
//       players: '/api/players',
//       matches: '/api/matches',
//       scoring: '/api/scoring',
//       points: '/api/points',
//       leaderboard: '/api/leaderboard',
//       export: '/api/export'
//     }
//   });
// });

// // Route error handling wrapper
// const routeErrorHandler = (routeName) => (req, res, next) => {
//   const originalNext = next;
//   next = (error) => {
//     if (error) {
//       log.error(`Error in ${routeName} route: ${req.method} ${req.originalUrl}`, error);
//     }
//     originalNext(error);
//   };
//   next();
// };

// // Mount all API routes with enhanced error handling
// log.info('Mounting API routes...');

// app.use('/api/auth', routeErrorHandler('auth'), (req, res, next) => {
//   log.auth(`Auth route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, authRoutes);

// app.use('/api/tournaments', routeErrorHandler('tournaments'), (req, res, next) => {
//   log.info(`Tournament route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, tournamentRoutes);

// app.use('/api/teams', routeErrorHandler('teams'), (req, res, next) => {
//   log.info(`Team route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, teamRoutes);

// app.use('/api/players', routeErrorHandler('players'), (req, res, next) => {
//   log.info(`Player route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, playerRoutes);

// app.use('/api/matches', routeErrorHandler('matches'), (req, res, next) => {
//   log.match(`Match route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, matchRoutes);

// app.use('/api/scoring', routeErrorHandler('scoring'), (req, res, next) => {
//   log.match(`Scoring route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, scoringRoutes);

// app.use('/api/points', routeErrorHandler('points'), (req, res, next) => {
//   log.info(`Points route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, pointsRoutes);

// app.use('/api/leaderboard', routeErrorHandler('leaderboard'), (req, res, next) => {
//   log.info(`Leaderboard route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, leaderboardRoutes);

// app.use('/api/export', routeErrorHandler('export'), (req, res, next) => {
//   log.info(`Export route accessed: ${req.method} ${req.originalUrl}`);
//   next();
// }, exportRoutes);

// log.success('All API routes mounted successfully');

// // 404 handler with enhanced logging
// app.use((req, res) => {
//   const error404 = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
//   log.error('404 - API route not found', error404);
//   res.status(404).json({
//     msg: 'API route not found',
//     path: req.originalUrl,
//     method: req.method,
//     timestamp: new Date().toISOString(),
//     suggestion: 'Check the API documentation for available routes'
//   });
// });

// // Global error handler with comprehensive error logging
// app.use((err, req, res, next) => {
//   // Log the full error details
//   log.error('Global error handler triggered', err);
  
//   // Log request context
//   log.error(`Request context: ${req.method} ${req.originalUrl}`);
//   log.error(`Request IP: ${req.ip || req.connection.remoteAddress}`);
//   log.error(`User Agent: ${req.get('User-Agent') || 'Unknown'}`);
  
//   if (req.body && Object.keys(req.body).length > 0) {
//     const sanitizedBody = { ...req.body };
//     if (sanitizedBody.password) sanitizedBody.password = '***HIDDEN***';
//     if (sanitizedBody.otp) sanitizedBody.otp = '***HIDDEN***';
//     if (sanitizedBody.passcode) sanitizedBody.passcode = '***HIDDEN***';
//     if (sanitizedBody.token) sanitizedBody.token = '***HIDDEN***';
//     log.error(`Request body: ${JSON.stringify(sanitizedBody, null, 2)}`);
//   }

//   // Handle different types of errors
//   let statusCode = 500;
//   let message = 'Internal server error';

//   if (err.name === 'ValidationError') {
//     statusCode = 400;
//     message = 'Validation error';
//     log.error('Mongoose validation error', err);
//   } else if (err.name === 'CastError') {
//     statusCode = 400;
//     message = 'Invalid ID format';
//     log.error('Mongoose cast error', err);
//   } else if (err.code === 11000) {
//     statusCode = 409;
//     message = 'Duplicate key error';
//     log.error('MongoDB duplicate key error', err);
//   } else if (err.name === 'JsonWebTokenError') {
//     statusCode = 401;
//     message = 'Invalid token';
//     log.error('JWT error', err);
//   } else if (err.name === 'TokenExpiredError') {
//     statusCode = 401;
//     message = 'Token expired';
//     log.error('JWT expired error', err);
//   } else if (err.type === 'entity.parse.failed') {
//     statusCode = 400;
//     message = 'Invalid JSON format';
//     log.error('JSON parse error', err);
//   } else if (err.status) {
//     statusCode = err.status;
//     message = err.message;
//   }

//   res.status(statusCode).json({
//     msg: message,
//     error: process.env.NODE_ENV === 'development' ? {
//       name: err.name,
//       message: err.message,
//       stack: err.stack
//     } : message,
//     timestamp: new Date().toISOString(),
//     requestId: req.id || 'unknown'
//   });
// });

// // Start server with comprehensive logging
// app.listen(PORT, () => {
//   console.log('\n' + '='.repeat(80));
//   log.success(`🚀 Cricket Tournament Manager Backend Started`);
//   log.info(`Server running on port ${PORT}`);
//   log.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
//   log.info(`MongoDB URI: ${process.env.MONGO_URI ? 'Configured' : 'Not configured'}`);
//   log.info(`Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
//   log.info(`Process ID: ${process.pid}`);
//   log.info(`Node version: ${process.version}`);
//   log.info(`Logs directory: ${logsDir}`);
//   log.info(`Available at: http://localhost:${PORT}`);
//   console.log('='.repeat(80) + '\n');

//   // Log server statistics every 5 minutes
//   setInterval(() => {
//     const memUsage = process.memoryUsage();
//     const heapUsedMB = Math.round(memUsage.heapUsed / 1024 / 1024);
//     const uptimeSeconds = Math.round(process.uptime());
//     log.info(`Server stats - Memory: ${heapUsedMB}MB, Uptime: ${uptimeSeconds}s, DB: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
//   }, 5 * 60 * 1000);
// });

// // Comprehensive error event handlers
// process.on('unhandledRejection', (reason, promise) => {
//   log.critical('Unhandled Promise Rejection detected', reason);
//   log.error(`Promise: ${promise}`);
//   // Don't exit process, just log the error for debugging
// });

// process.on('uncaughtException', (err) => {
//   log.critical('Uncaught Exception detected - Server will exit', err);
//   log.error(`Error origin: ${err.origin || 'unknown'}`);
  
//   // Graceful shutdown
//   mongoose.connection.close(() => {
//     log.info('MongoDB connection closed due to uncaught exception');
//     process.exit(1);
//   });
// });

// process.on('warning', (warning) => {
//   log.warning(`Node.js warning: ${warning.name} - ${warning.message}`, warning);
// });

// process.on('exit', (code) => {
//   log.info(`Process exiting with code: ${code}`);
// });

// // Memory leak detection
// const memoryLeakCheck = () => {
//   const memUsage = process.memoryUsage();
//   const heapUsedMB = memUsage.heapUsed / 1024 / 1024;
//   if (heapUsedMB > 500) { // Alert if memory usage exceeds 500MB
//     log.warning(`High memory usage detected: ${Math.round(heapUsedMB)}MB`);
//   }
// };

// setInterval(memoryLeakCheck, 2 * 60 * 1000); // Check every 2 minutes

// module.exports = app;




/**
 * Main server.js - Cricket Tournament Manager Backend
 * Robust and production-ready with comprehensive logging, error handling, API routing,
 * MongoDB connection, authentication, and graceful shutdown.
 */

require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// Import routes
const authRoutes = require('./routes/auth');
const tournamentRoutes = require('./routes/tournaments');
const teamRoutes = require('./routes/teams');
const playerRoutes = require('./routes/players');
const matchRoutes = require('./routes/matches');
const scoringRoutes = require('./routes/scoring');
const pointsRoutes = require('./routes/points');
const leaderboardRoutes = require('./routes/leaderboard');
const exportRoutes = require('./routes/export');

const app = express();
const PORT = process.env.PORT || 5000;

// Create logs directory if missing
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
  console.log('📁 Created logs directory');
}

// Console colors for log visibility
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgRed: '\x1b[41m',
  bgYellow: '\x1b[43m',
};

// Logging utility that logs to console and files
const logToFile = (level, message, error = null) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    timestamp,
    level,
    message,
    ...(error && {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
        code: error.code,
      },
    }),
    process: {
      pid: process.pid,
      memory: process.memoryUsage(),
      uptime: process.uptime(),
    },
  };

  const logFile = path.join(logsDir, `${level}-${timestamp.slice(0,10)}.log`);
  try {
    fs.appendFileSync(logFile, JSON.stringify(logEntry) + '\n');
  } catch (fileError) {
    console.error('Failed to write to log file:', fileError.message);
  }
};

const log = {
  info: (msg) => {
    const s = `${colors.blue}ℹ️  INFO${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    logToFile('info', msg);
  },
  success: (msg) => {
    const s = `${colors.green}✅ SUCCESS${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    logToFile('success', msg);
  },
  warning: (msg, error) => {
    const s = `${colors.yellow}⚠️  WARNING${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    if (error) console.log(`${colors.yellow}Stack: ${error.stack}${colors.reset}`);
    logToFile('warning', msg, error);
  },
  error: (msg, error) => {
    const s = `${colors.red}❌ ERROR${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    if (error) {
      console.log(`${colors.red}Name: ${error.name}${colors.reset}`);
      console.log(`${colors.red}Message: ${error.message}${colors.reset}`);
      console.log(`${colors.red}Stack: ${error.stack}${colors.reset}`);
    }
    logToFile('error', msg, error);
  },
  critical: (msg, error) => {
    const s = `${colors.bgRed}${colors.white}💥 CRITICAL${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    if (error) {
      console.log(`${colors.bgRed}${colors.white}CRITICAL DETAILS:${colors.reset}`);
      console.log(`${colors.red}Name: ${error.name}${colors.reset}`);
      console.log(`${colors.red}Message: ${error.message}${colors.reset}`);
      console.log(`${colors.red}Stack: ${error.stack}${colors.reset}`);
    }
    logToFile('critical', msg, error);
  },
  request: (method, url, status, duration = null, error) => {
    const color =
      status >= 500 ? colors.red : status >= 400 ? colors.yellow : colors.green;
    const durText = duration ? ` (${duration} ms)` : '';
    const s = `${colors.cyan}🌐 REQUEST${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${colors.bright}${method}${colors.reset} ${url} ${color}${status}${colors.reset}${durText}`;
    console.log(s);
    if (status >= 400 && error) {
      console.log(`${colors.red}Request Error: ${error.message}${colors.reset}`);
    }
    logToFile('request', `${method} ${url} - ${status}${durText}`, error);
  },
  database: (msg, error) => {
    const s = `${colors.magenta}🗄️ DATABASE${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    if (error) console.log(`${colors.red}DB Error: ${error.message}${colors.reset}`);
    logToFile('database', msg, error);
  },
  auth: (msg, error) => {
    const s = `${colors.yellow}🔐 AUTH${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    if (error) console.log(`${colors.red}Auth Error: ${error.message}${colors.reset}`);
    logToFile('auth', msg, error);
  },
  match: (msg, error) => {
    const s = `${colors.green}🏏 MATCH${colors.reset} ${colors.dim}[${new Date().toLocaleTimeString()}]${colors.reset} ${msg}`;
    console.log(s);
    if (error) console.log(`${colors.red}Match Error: ${error.message}${colors.reset}`);
    logToFile('match', msg, error);
  },
};

// Middleware to log requests with timing and error detection
app.use((req, res, next) => {
  const start = Date.now();
  let requestError = null;

  log.info(`Incoming ${req.method} request to ${req.url} from ${req.ip || req.connection.remoteAddress}`);

  if (['POST', 'PUT', 'PATCH'].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
    const sanitized = {...req.body};
    ['password','otp','passcode','token'].forEach(field => {
      if (sanitized[field]) sanitized[field] = '***HIDDEN***';
    });
    log.info(`Request body: ${JSON.stringify(sanitized)}`);
  }

  const originalJson = res.json;
  res.json = function(data) {
    const duration = Date.now() - start;
    if (data && (data.error || (data.msg && data.msg.toLowerCase().includes('error')) || res.statusCode >= 400)) {
      requestError = new Error(data.error || data.msg || 'Request failed');
    }
    log.request(req.method, req.url, res.statusCode, duration, requestError);
    if (duration > 1000) {
      log.warning(`Slow request detected: ${req.method} ${req.url} took ${duration} ms`);
    }
    return originalJson.call(this, data);
  };

  req.setTimeout(30000, () => {
    const timeoutError = new Error(`Request timeout: ${req.method} ${req.url}`);
    log.error('Request timed out', timeoutError);
    if (!res.headersSent) {
      res.status(408).json({msg: 'Request timeout'});
    }
  });

  next();
});

// CORS configuration
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET','POST','PUT','PATCH','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
log.info('CORS middleware configured');

// Body parsers with proper error handling
app.use(express.json({
  limit: '10mb',
  verify: (req, res, buf) => {
    try {
      JSON.parse(buf);
    } catch (e) {
      log.error('Invalid JSON payload', e);
      const err = new Error('Invalid JSON format');
      err.status = 400;
      throw err;
    }
  }
}));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
log.info('Request parsing middleware configured');

// MongoDB connection
log.info('Attempting MongoDB connection...');
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
  maxPoolSize: 10,
  // Removed deprecated 'bufferMaxEntries'
}).then(() => {
  log.success('Connected to MongoDB');
  log.database(`Database: ${mongoose.connection.name}`);
}).catch((err) => {
  log.critical('MongoDB connection failed - server exiting', err);
  process.exit(1);
});

// Mongoose event listeners
mongoose.connection.on('connected', () => log.database('Mongoose connected'));
mongoose.connection.on('error', (err) => log.error('Mongoose error', err));
mongoose.connection.on('disconnected', () => log.warning('Mongoose disconnected'));
mongoose.connection.on('reconnected', () => log.success('Mongoose reconnected'));
mongoose.connection.on('timeout', () => log.error('Mongoose connection timed out'));
mongoose.connection.on('close', () => log.warning('Mongoose connection closed'));

// Graceful shutdown function
const gracefulShutdown = (signal) => {
  log.warning(`Received ${signal}, closing MongoDB connection...`);
  mongoose.connection.close(() => {
    log.info(`MongoDB connection closed on ${signal}`);
    process.exit(0);
  });
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'UP',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
  });
});

// Root endpoint info
app.get('/', (req, res) => {
  log.info('Root accessed');
  res.json({
    message: 'Cricket Tournament Manager Backend API',
    version: '1.0.0',
    status: 'Running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    features: [
      'Multi-tournament management',
      'Admin authentication with session limits',
      'Live scoring with undo/redo',
      'Points table with NRR calculation',
      'Player statistics and leaderboards',
      'Match data export',
      'Public live score viewing'
    ],
    endpoints: {
      auth: '/api/auth',
      tournaments: '/api/tournaments',
      teams: '/api/teams',
      players: '/api/players',
      matches: '/api/matches',
      scoring: '/api/scoring',
      points: '/api/points',
      leaderboard: '/api/leaderboard',
      export: '/api/export',
    }
  });
});

// Middleware wrapper to log errors in routes
const routeErrorHandler = (name) => (req, res, next) => {
  const originalNext = next;
  next = (err) => {
    if (err) log.error(`Error in ${name} route: ${req.method} ${req.originalUrl}`, err);
    originalNext(err);
  };
  next();
};

// Mount API routes with logging
app.use('/api/auth', routeErrorHandler('auth'), (req,res,next) => {
  log.auth(`Auth route: ${req.method} ${req.originalUrl}`);
  next();
}, authRoutes);

app.use('/api/tournaments', routeErrorHandler('tournaments'), (req,res,next) => {
  log.info(`Tournament route: ${req.method} ${req.originalUrl}`);
  next();
}, tournamentRoutes);

app.use('/api/teams', routeErrorHandler('teams'), (req,res,next) => {
  log.info(`Teams route: ${req.method} ${req.originalUrl}`);
  next();
}, teamRoutes);

app.use('/api/players', routeErrorHandler('players'), (req,res,next) => {
  log.info(`Players route: ${req.method} ${req.originalUrl}`);
  next();
}, playerRoutes);

app.use('/api/matches', routeErrorHandler('matches'), (req,res,next) => {
  log.match(`Matches route: ${req.method} ${req.originalUrl}`);
  next();
}, matchRoutes);

app.use('/api/scoring', routeErrorHandler('scoring'), (req,res,next) => {
  log.match(`Scoring route: ${req.method} ${req.originalUrl}`);
  next();
}, scoringRoutes);

app.use('/api/points', routeErrorHandler('points'), (req,res,next) => {
  log.info(`Points route: ${req.method} ${req.originalUrl}`);
  next();
}, pointsRoutes);

app.use('/api/leaderboard', routeErrorHandler('leaderboard'), (req,res,next) => {
  log.info(`Leaderboard route: ${req.method} ${req.originalUrl}`);
  next();
}, leaderboardRoutes);

app.use('/api/export', routeErrorHandler('export'), (req,res,next) => {
  log.info(`Export route: ${req.method} ${req.originalUrl}`);
  next();
}, exportRoutes);

log.success('All API routes mounted');

// 404 handler
app.use((req, res) => {
  const msg = `Route not found: ${req.method} ${req.originalUrl}`;
  log.error(msg);
  res.status(404).json({
    msg: 'API route not found',
    path: req.originalUrl,
    method: req.method,
    timestamp: new Date().toISOString(),
    suggestion: 'Check API documentation for available endpoints',
  });
});

// Global error handler
app.use((err, req, res, next) => {
  log.error('Global error handler caught an error', err);
  log.error(`Request info: ${req.method} ${req.originalUrl} - IP: ${req.ip || req.connection.remoteAddress} - User-Agent: ${req.get('User-Agent')}`);

  // Sanitize sensitive info
  if (req.body) {
    const sanitized = {...req.body};
    ['password','otp','passcode','token'].forEach(f => {
      if (sanitized[f]) sanitized[f] = '***HIDDEN***';
    });
    log.error(`Request body: ${JSON.stringify(sanitized)}`);
  }

  let statusCode = 500;
  let msg = 'Internal Server Error';

  if (err.name === 'ValidationError') {
    statusCode = 400; msg = 'Validation error';
    log.error('Mongoose Validation Error', err);
  } else if (err.name === 'CastError') {
    statusCode = 400; msg = 'Invalid ID format';
    log.error('Mongoose CastError', err);
  } else if (err.code === 11000) {
    statusCode = 409; msg = 'Duplicate key error';
    log.error('MongoDB Duplicate Key', err);
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401; msg = 'Invalid token';
    log.auth('JWT Error', err);
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401; msg = 'Token expired';
    log.auth('JWT Expired', err);
  } else if (err.type === 'entity.parse.failed') {
    statusCode = 400; msg = 'Invalid JSON payload';
    log.error('JSON Parse Error', err);
  } else if (err.status) {
    statusCode = err.status; msg = err.message;
  }

  res.status(statusCode).json({
    msg,
    error: process.env.NODE_ENV === 'development' ? {
      name: err.name,
      message: err.message,
      stack: err.stack,
    } : msg,
    timestamp: new Date().toISOString(),
    requestId: req.id || 'N/A',
  });
});

// Start server
app.listen(PORT, () => {
  console.log('\n' + '='.repeat(80));
  log.success('🚀 Cricket Tournament Manager Backend Started');
  log.info(`Server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode.`);
  log.info(`MongoDB URI: ${process.env.MONGO_URI ? 'Configured' : 'Not Configured'}`);
  log.info(`Client URL: ${process.env.CLIENT_URL || 'http://localhost:3000'}`);
  log.info(`Process ID: ${process.pid}`);
  log.info(`Node.js Version: ${process.version}`);
  log.info(`Logs Directory: ${logsDir}`);
  console.log('='.repeat(80) + '\n');

  // Log performance stats every 5 minutes
  setInterval(() => {
    const memMB = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
    const uptimeS = Math.round(process.uptime());
    log.info(`Memory usage: ${memMB} MB; Uptime: ${uptimeS} s; DB: ${mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected'}`);
  }, 300000);
});

// Event handlers for process-level errors
process.on('unhandledRejection', (reason, promise) => {
  log.critical('Unhandled Promise Rejection', reason);
  log.error(`Promise: ${promise}`);
});

process.on('uncaughtException', (err) => {
  log.critical('Uncaught Exception - exiting', err);
  mongoose.connection.close(() => {
    log.info('Closed MongoDB connection due to exception');
    process.exit(1);
  });
});

process.on('warning', (warning) => {
  log.warning('Node.js Warning', warning);
});

process.on('exit', (code) => {
  log.info(`Process exiting with code ${code}`);
});

// Memory leak check every 2 mins
setInterval(() => {
  const usageMB = process.memoryUsage().heapUsed / 1024 / 1024;
  if (usageMB > 500) {
    log.warning(`High memory usage detected: ${usageMB.toFixed(2)} MB`);
  }
}, 120000);

module.exports = app; // Export for external testing or tooling
