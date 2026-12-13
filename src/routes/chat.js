const express = require("express");

const { authUser } = require("../middleware/auth");
const ChatModel = require("../models/chat");
const ChatRouter = express.Router();

ChatRouter.get("/chat/:targetUserId", authUser, async (req, res) => {
  try {
    const { targetUserId } = req.params;
    const userId = req.user._id;

    let chat = await ChatModel.findOne({
      participants: { $all: [userId, targetUserId] },
    }).populate({
      path: "messages.senderId",
      select: "firstName lastName userImage ",
    });

    if (!chat) {
      chat = await ChatModel.create({
        participants: [userId, targetUserId],
        messages: [],
      });
      await chat.save();
    }
    res.json(chat);
  } catch (err) {
    console.error("Error fetching chat:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

module.exports = ChatRouter;
