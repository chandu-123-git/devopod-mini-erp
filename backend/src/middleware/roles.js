function authorize(roles = []) {
  return (req, res, next) => {
    if (!roles.length) return next(); // if no roles specified, allow access

    if (!req.user) {
      return res.status(401).json({ message: 'Unauthenticated' });
    }

    if (!roles.includes(req.user.role_name)) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }

    next();
  };
}

module.exports = authorize;
