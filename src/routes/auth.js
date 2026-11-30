const express = require("express");

const authRouter = express.Router();

const userModel = require("../models/user");

const { validateSignUpData } = require("../utils/validate");
const bcrypt = require("bcrypt");

const validator = require("validator");

authRouter.post("/signup", async (req, res) => {
  try {
    // validation of data
    validateSignUpData(req);

    // hashing Password
    const { firstName, lastName, emailId, password } = req.body;
    const passwordHash = await bcrypt.hash(password, 10);

    // creating a new instance of  an user Model
    const user = new userModel({
      firstName,
      lastName,
      emailId,
      password: passwordHash,
    });

    const savedUser = await user.save();

    const tokens = await savedUser.getJwt();

    res.cookie("token", tokens, {
      expires: new Date(Date.now() + 8 * 3600000),
    });
    res.send({ message: "User Signed up successfully", data: savedUser });
  } catch (err) {
    res.status(400).send("Error : " + err.message);
  }
});

authRouter.post("/login", async (req, res) => {
  try {
    const { emailId, password } = req.body;
    if (!validator.isEmail(emailId)) {
      throw new Error("Invalid EmailId");
    }
    const user = await userModel.findOne({ emailId: emailId });
    if (!user) {
      throw new Error("Invalid Credentials");
    }
    const isPasswordCorrect = await user.validatePassword(password);
    if (isPasswordCorrect) {
      const tokens = await user.getJwt();

      res.cookie("token", tokens, {
        expires: new Date(Date.now() + 8 * 3600000),
      });
      res.send(user);
    } else {
      throw new Error("Invalid Credentials");
    }
  } catch (err) {
    res.status(401).send("Error: " + err.message);
  }
});

authRouter.post("/logout", (req, res) => {
  try {
    res.cookie("token", null, { expires: new Date(Date.now()) });
    res.send("Logged Out Successfully");
  } catch (err) {
    res.status(401).send("Error : " + err.message);
  }
});

module.exports = authRouter;
