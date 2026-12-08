import express from "express";

import { getMessages } from "../controller/message.controller.js";
import userAuth from "../middleware/auth.middleware.js";

const router = express.Router();

router.get("/:userId", userAuth, getMessages);

export default router;
