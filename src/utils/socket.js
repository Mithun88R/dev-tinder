const socket = require("socket.io");

const crypto = require("crypto");
const ChatModel = require("../models/chat");

const generateRoomId = (userId1, userId2) => {
  const sortedIds = [userId1, userId2].sort();
  const concatenatedIds = sortedIds.join("_");
  return crypto.createHash("sha256").update(concatenatedIds).digest("hex");
};

const initializeSocket = (server) => {
  const io = socket(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("New User Connected");

    socket.on("join_room", ({ userId, targetUserId }) => {
      const roomId = generateRoomId(userId, targetUserId);
      socket.join(roomId);
      console.log(`User ${userId} joined room: ${roomId}`);
    });

    socket.on(
      "send_message",
      async ({ firstName, userImage, senderId, receiverId, message }) => {
        try {
          const roomId = generateRoomId(senderId, receiverId);
          let chat = await ChatModel.findOne({
            participants: { $all: [senderId, receiverId] },
          });
          if (!chat) {
            chat = new ChatModel({
              participants: [senderId, receiverId],
              messages: [],
            });
          }
          chat.messages.push({
            senderId,
            text: message,
            status: "sent",
          });
          await chat.save();
          // NEW: Get the latest saved message
          const savedMessage = chat.messages[chat.messages.length - 1];

          // NEW: Send additional message information
          io.to(roomId).emit("receive_message", {
            _id: savedMessage._id.toString(),
            senderId: savedMessage.senderId.toString(),
            receiverId,
            firstName,
            userImage,
            message: savedMessage.text,
            sentAt: savedMessage.createdAt,
            status: savedMessage.status,
          });
          console.log("Message sent successfully");
        } catch (error) {
          console.error("Error generating room ID:", error);
        }

        console.log(
          `Message sent from ${senderId} to ${receiverId}: ${message}`,
        );
      },
    );

    socket.on("disconnect", () => {
      console.log("User Disconnected", socket.id);
    });
  });
};

module.exports = { initializeSocket };
