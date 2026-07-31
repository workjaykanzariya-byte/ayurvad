const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'ayurvade_access_token_secret_2026_key';

// Authenticate customer or admin JWT
async function protect(req, res, next) {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.accessToken) {
      token = req.cookies.accessToken;
    } else if (req.query && req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required. Token missing.' });
    }

    const decoded = jwt.verify(token, ACCESS_SECRET);

    // Check if user is Admin
    if (decoded.role) {
      const admin = await prisma.admin.findUnique({ where: { id: decoded.id } });
      if (!admin) {
        return res.status(401).json({ success: false, message: 'Admin session invalid.' });
      }
      req.user = { id: admin.id, username: admin.username, email: admin.email, role: admin.role, isAdmin: true };
    } else {
      // Normal Customer
      const user = await prisma.user.findUnique({ where: { id: decoded.id } });
      if (!user) {
        return res.status(401).json({ success: false, message: 'User session invalid.' });
      }
      req.user = { id: user.id, email: user.email, name: user.name, phone: user.phone, isAdmin: false };
    }

    next();
  } catch (error) {
    console.error('JWT Verification Error:', error.message);
    return res.status(401).json({ success: false, message: 'Session expired or token invalid.' });
  }
}

// Restrict to specified roles (Admins only)
function restrictTo(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ success: false, message: 'Access denied. Administrator privileges required.' });
    }
    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ success: false, message: `Access denied. Requires one of these roles: ${allowedRoles.join(', ')}` });
    }
    next();
  };
}

module.exports = { protect, restrictTo };
