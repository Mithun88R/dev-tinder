const express = require("express");

const router = express.Router();

const { authUser } = require("../middleware/auth");
const ConnectionRequest = require("../models/connectionRequest");
const userModel = require("../models/user");

router.post("/request/send/:status/:toUserId", authUser, async (req, res) => {
  try {
    const fromUserId = req.user._id;
    const toUserId = req.params.toUserId;
    const status = req.params.status;

    const allowedStatus = ["ignored", "interested"];

    if (!allowedStatus.includes(status)) {
      throw new Error("Status invalid");
    }
    if (fromUserId == toUserId) {
      throw new Error("Cannot send connection to yourself");
    }

    const checkToUserId = await userModel.findById({ _id: toUserId });
    console.log("CheckToUserId", checkToUserId);
    if (!checkToUserId) {
      throw new Error("Sending User Not found");
    }
    // check whether any connection request and do not allow duplicate

    const duplicateRequest = await ConnectionRequest.find({
      $or: [
        { fromUserId: fromUserId, toUserId: toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
    });

    console.log("duplicateRequest", duplicateRequest);

    if (duplicateRequest.length > 0) {
      throw new Error("Already Connection Exist");
    }

    const connectionRequest = new ConnectionRequest({
      fromUserId,
      toUserId,
      status,
    });

    const data = await connectionRequest.save();
    res.json({
      message: `${req?.user?.firstName} ${status} ${checkToUserId?.firstName} `,
      data,
    });
    //res.send(user.firstName + " is been connected");
  } catch (err) {
    res.status(400).send("Error : " + err.message);
  }

  //res.send("cookies check");
});

router.post(
  "/request/receive/:status/:requestId",
  authUser,
  async (req, res) => {
    try {
      const loggedInUSer = req.user;
      const status = req.params.status;
      const requestId = req.params.requestId;

      const allowedStatus = ["accepted", "rejected"];

      if (!allowedStatus.includes(status)) {
        throw new Error("Invalid Status");
      }

      // const isRequestId = await userModel.findById({ _id: requestUserId });

      // if (!isRequestId) {
      //   throw new Error("Requested User not found");
      // }

      const requestReceiveData = await ConnectionRequest.findOne({
        _id: requestId,
        toUserId: loggedInUSer._id,
        status: "interested",
      });

      if (!requestReceiveData) {
        throw new Error("Request Connection not found");
      }
      requestReceiveData.status = status;
      const data = await requestReceiveData.save();
      res.json({ message: "Connection request " + status, data });
    } catch (err) {
      res.status(401).send("Error : " + err.message);
    }
  },
);

module.exports = router;
