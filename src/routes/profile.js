const express = require("express");

const router = express.Router();

const { authUser } = require("../middleware/auth");

const userModel = require("../models/user");

const validator = require("validator");

const { validateProfileEditData } = require("../utils/validate");

router.get("/profile/view", authUser, async (req, res) => {
  try {
    const user = req.user;
    console.log("user : ", user);

    res.send(user);
  } catch (err) {
    res.status(400).send("Error : " + err.message);
  }

  //res.send("cookies check");
});

router.put("/profile/edit", authUser, async (req, res) => {
  try {
    if (!validateProfileEditData(req)) {
      throw new Error("Invalid Edit Request ");
    }

    const data = req.body;

    if (!validator.isURL(data?.userImage)) {
      throw new Error("Invalid Image");
    }

    if (data?.skills?.length > 10) {
      throw new Error("Skills cannot be more than 10");
    }

    const loggedInUser = req.user;

    Object.keys(req.body).forEach((key) => (loggedInUser[key] = req.body[key]));

    await loggedInUser.save();
    // const updateUser = await userModel.findByIdAndUpdate(
    //   { _id: loggedInUser._id },
    //   req.body,
    //   { runValidators: true },
    // );
    //  res.send(`${loggedInUser.firstName}, your profile is updated successfully`);

    res.json({
      message: `${loggedInUser.firstName}, your profile is updated successfully`,
      data: loggedInUser,
    });
  } catch (err) {
    res.status(401).send("Error : " + err.message);
  }
});

// app.patch("/profile", async (req, res) => {
//   try {
//     const data = req.body;
//     if (data?.skills?.length > 10) {
//       throw new Error("Skills length should not be greater than 10");
//     }
//     await userModel.findOneAndUpdate({ _id: data.userId }, data, {
//       runValidators: true,
//     });
//     res.send("Data updated successfully");
//   } catch (err) {
//     res.status(401).send("Something Went Wrong" + err);
//   }
// });

module.exports = router;
