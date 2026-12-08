import express from "express";
import { createUser, getAllUsers } from "../controller/user.controller.js";
import { adminMiddleware } from "../middleware/admin.middleware.js";
import userAuth from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/addUser", userAuth, adminMiddleware, createUser);
router.get("/getAllUsers", userAuth, getAllUsers);

export default router;
