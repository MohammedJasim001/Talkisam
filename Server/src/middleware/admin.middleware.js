export const adminMiddleware = (req, res, next) => {
  console.log("Admin middleware executed", req.user,);
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied. Admin only." });
  }
};
