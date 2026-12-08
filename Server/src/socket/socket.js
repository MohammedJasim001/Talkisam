import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Server } from "socket.io";
import Message from "../model/message.model.js";
import User from "../model/user.model.js";

export const setupSocket = (httpServer) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_ORIGIN || "http://localhost:5173",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("Authentication required"));
    }

    try {
      const payload = jwt.verify(token, process.env.JWT_SECRET);

      const userId =
        typeof payload === "object" ? payload.id || payload.sub : undefined;

      if (!userId) {
        return next(new Error("Invalid token"));
      }

      socket.data.userId = userId;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;

    console.log("Connected:", userId);

    // Each user joins their private room
    socket.join(`user:${userId}`);

    socket.emit("user:connected", {
      userId,
    });

    // Send message
    socket.on("message:send", async (payload = {}, callback) => {
      const { receiverId, text } = payload;
      const senderId = socket.data.userId;

      if (!mongoose.isValidObjectId(receiverId)) {
        callback?.({ success: false, message: "Invalid recipient." });
        return;
      }

      const recipientId = new mongoose.Types.ObjectId(receiverId).toString();

      if (typeof text !== "string" || !text.trim()) {
        callback?.({ success: false, message: "Message text is required." });
        return;
      }

      try {
        const recipientExists = await User.exists({ _id: recipientId });
        if (!recipientExists) {
          callback?.({ success: false, message: "Recipient not found." });
          return;
        }

        const message = await Message.create({
          sender: senderId,
          receiver: recipientId,
          text: text.trim(),
        });

        const savedMessage = await Message.findById(message._id)
          .populate("sender", "username email")
          .populate("receiver", "username email");

        io.to(`user:${recipientId}`).emit("message:receive", savedMessage);

        callback?.({
          success: true,
          message: savedMessage,
        });
      } catch (error) {
        console.error("Failed to send socket message:", error);
        callback?.({
          success: false,
          message: "Unable to send message.",
        });
      }
    });

    socket.on("disconnect", () => {
      console.log("Disconnected:", userId);
    });
  });

  return io;
};
