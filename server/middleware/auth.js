const jwt = require('jsonwebtoken');

const authRequired = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  try {
    const secret = process.env.JWT_SECRET || 'development-only-change-me';
    req.user = jwt.verify(header.slice(7), secret);
    next();
  } catch (_err) {
    res.status(401).json({ message: 'Invalid or expired session' });
  }
};

module.exports = authRequired;
