const express = require("express");
const { authUser } = require("../middleware/auth");
const ConnectionRequestModel = require("../models/connectionRequest");
const userModel = require("../models/user");

const USER_SAFE_DATA = "firstName lastName userImage age gender skills";

const router = express.Router();

router.get("/user/request/received", authUser, async (req, res) => {
  try {
    const user = req.user;
    const userConnectionRequest = await ConnectionRequestModel.find({
      toUserId: user._id,
      status: "interested",
    }).populate("fromUserId", USER_SAFE_DATA);
    if (!userConnectionRequest) {
      throw new Error("No Request Received");
    }
    res.json({
      nessage: "Data fetched Successfully",
      data: userConnectionRequest,
    });
  } catch (err) {
    res.status(400).json({ message: `Error : ${err.message} ` });
  }
});

router.get("/user/connections", authUser, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const currentUserConnection = await ConnectionRequestModel.find({
      $or: [
        { toUserId: loggedInUser._id, status: "accepted" },
        { fromUserId: loggedInUser._id, status: "accepted" },
      ],
    })
      .populate("fromUserId", USER_SAFE_DATA)
      .populate("toUserId", USER_SAFE_DATA);
    console.log(currentUserConnection);
    const data = currentUserConnection.map((row) => {
      if (row.fromUserId._id.toString() === loggedInUser._id.toString()) {
        return row.toUserId;
      }
      return row.fromUserId;
    });
    res.json({ data });
  } catch (err) {
    res.status(400).json({ message: "Error : " + err.message });
  }
});

router.get("/user/feed", authUser, async (req, res) => {
  try {
    const loggedInUser = req.user;

    const page = req?.query?.page || 1;
    let limit = req?.query?.limit || 10;
    limit = limit > 50 ? 50 : limit;
    const skip = (page - 1) * limit;

    const connectionRequests = await ConnectionRequestModel.find({
      $or: [{ fromUserId: loggedInUser._id }, { toUserId: loggedInUser._id }],
    }).select("fromUserId toUserId");

    console.log("connectionRequests", connectionRequests);

    const hideUsersFromFeed = new Set();
    connectionRequests.forEach((req) => {
      hideUsersFromFeed.add(req.fromUserId.toString());
      hideUsersFromFeed.add(req.toUserId.toString());
    });

    // Exclude logged-in user as well
    hideUsersFromFeed.add(loggedInUser._id.toString());

    //console.log("hideUsersFromFeed", hideUsersFromFeed);

    const user = await userModel
      .find({
        _id: { $nin: Array.from(hideUsersFromFeed) },
      })
      .select("firstName lastName city gender userImage skills")
      .skip(skip)
      .limit(limit);
    console.log("feed users", user);

    res.send(user);
  } catch (err) {
    res.status(401).json({ message: err.message });
  }
});

module.exports = router;
