import * as authService from "../services/auth.service.js";
import jwt from "jsonwebtoken";

export const login = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await authService.login(email, password);
    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      },
    );
    const publicUser = {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role,
    };
    res.setHeader("Authorization", `Bearer ${token}`);
    res.status(200).json({
      message: "Login successful",
      accessToken: token,
      user: publicUser,
    });
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};
