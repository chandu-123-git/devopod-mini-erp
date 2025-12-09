module.exports = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role_name)) {
      return res.status(403).json({ message: "Forbidden: Access denied" });
    }
    next();
  };
};
