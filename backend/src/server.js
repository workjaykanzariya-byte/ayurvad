require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const checkoutRoutes = require('./routes/checkoutRoutes');
const adminRoutes = require('./routes/adminRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

// Security HTTP headers
app.use(helmet({
  crossOriginResourcePolicy: false // Allow loading images across frontend ports
}));

// CORS setup: storefront (3000) and admin-panel (3001), also supporting ngrok tunnels
const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:3000',
  'http://127.0.0.1:3001'
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    const isAllowed = allowedOrigins.includes(origin) || 
                      origin.endsWith('.ngrok-free.app') || 
                      origin.endsWith('.ngrok.io') ||
                      /https?:\/\/.*\.ngrok-free\.app/.test(origin) ||
                      /https?:\/\/.*\.ngrok\.io/.test(origin);
                      
    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static assets from public folder (local uploads)
app.use('/uploads', express.static(path.join(__dirname, '../public/uploads')));

// Rate Limiter for security (Disabled in development/demo mode to prevent lockout)
/*
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per window
  message: { success: false, message: 'Too many requests from this client. Please try again after 15 minutes.' }
});

app.use('/api/', apiLimiter);
*/

// Bind API Routers
app.use('/api/auth', authRoutes);
app.use('/api', productRoutes);
app.use('/api', checkoutRoutes);
app.use('/api', adminRoutes);
app.use('/api', uploadRoutes);

// Healthy check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Ayurvade core server online.', timestamp: new Date() });
});

// Fallback path handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Request URL endpoint not found.' });
});

// Global Error Interceptor
app.use(errorHandler);

// Start listening
app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` AYURVADE CORE API SERVER IS NOW RUNNING           `);
  console.log(` Port: ${PORT} | Environment: ${process.env.NODE_ENV || 'development'} `);
  console.log(` Server URL: http://localhost:${PORT}             `);
  console.log(`====================================================`);
});
