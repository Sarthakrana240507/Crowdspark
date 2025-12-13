const verifyRole = (roles = []) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ 
        message: "❌ Forbidden: You don't have permission to access this resource." });
    }
    next();
  };
};

module.exports = verifyRole;