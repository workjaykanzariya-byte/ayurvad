const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'ayurvade_access_token_secret_2026_key';
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'ayurvade_refresh_token_secret_2026_key';

// Generate access token (valid 7 days for admin convenience)
function generateAccessToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    ...(user.role ? { role: user.role } : {}) // Attach role if user is admin
  };
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: '7d' });
}

// Generate refresh token (valid 7 days)
function generateRefreshToken(user) {
  const payload = {
    id: user.id,
    email: user.email,
    ...(user.role ? { role: user.role } : {})
  };
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d' });
}

// Format API validations errors
function formatZodErrors(zodError) {
  return zodError.errors.map(err => ({
    field: err.path.join('.'),
    message: err.message
  }));
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  formatZodErrors
};
