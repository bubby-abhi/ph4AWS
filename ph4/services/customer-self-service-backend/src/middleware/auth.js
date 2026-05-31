const jwt = require('jsonwebtoken');
const { AppError } = require('../../../../shared/errorHandler');

module.exports = (req, res, next) => {
  const h = req.headers.authorization;
  if (!h || !h.startsWith('Bearer ')) return next(new AppError('No token', 401));
  try {
    req.user = jwt.verify(h.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch { next(new AppError('Invalid token', 401)); }
};
