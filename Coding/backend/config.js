module.exports = {
  // Read JWT secret from environment for better security.
  // Fallback is only for local/dev convenience.
  secretOrKey: process.env.JWT_SECRET || 'dev-jwt-secret-change-in-prod',
};


