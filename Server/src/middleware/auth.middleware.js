import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const userAuth = async (req, res, next) => {
  try {
    const token = req.headers["authorization"]?.split(" ")[1];

    console.log("Token from request headers:", token);
    if (!token) {
      throw new Error("Access denied, token missing!", 401);
    }

    const secretKey = process.env.JWT_SECRET;
    if (!secretKey) {
      throw new Error("JWT Key missing!", 500);
    }

    const decoded = jwt.verify(token, secretKey);
    let currentUser = null;

    currentUser = {
      id: decoded.id,
      role: decoded.role,
    };

    if (!currentUser) {
      throw new Error("Access Forbidden - Invalid user", 403);
    }

    req.user = currentUser;
    // req.role = decoded.role;
    next();
  } catch (error) {
    next(error);
  }
};

export default userAuth;
