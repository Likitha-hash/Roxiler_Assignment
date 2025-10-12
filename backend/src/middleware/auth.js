const jwt = require('jsonwebtoken');
const { User } = require('../models');
const SECRET = process.env.JWT_SECRET || 'secret_jwt_key';

function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header) return res.status(401).json({ message: 'No token' });
  const token = header.split(' ')[1];
  try {
    const payload = jwt.verify(token, SECRET);
    req.userId = payload.id;
    req.userRole = payload.role;
    next();
  } catch (e) { return res.status(401).json({ message: 'Invalid token' }); }
}

function roleCheck(role) {
  return (req, res, next) => {
    if (req.userRole !== role) return res.status(403).json({ message: 'Forbidden' });
    next();
  };
}

module.exports = { authMiddleware, roleCheck, SECRET };

