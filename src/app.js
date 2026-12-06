const express = require("express");
const { connectDB } = require("./config/database");
const cookieParser = require("cookie-parser");
const cors = require("cors");

require("dotenv").config();
require("./utils/cronJob");

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());

const authRouter = require("./routes/auth");
const profileRouter = require("./routes/profile");
const requestRouter = require("./routes/connectionRequest");
const userRouter = require("./routes/user");

app.use("/", authRouter);
app.use("/", profileRouter);
app.use("/", requestRouter);
app.use("/", userRouter);

// app.get("/getallusers", async (req, res) => {
//   try {
//     const users = await userModel.find({});
//     if (users.length === 0) {
//       res.status(404).send("No users found");
//     } else {
//       res.send(users);
//     }
//   } catch (err) {
//     res.status(401).send("Couldnt find user" + err.message);
//   }
// });

// app.get("/user", async (req, res) => {
//   const userEmail = req.body.emailId;

//   try {
//     const user = await userModel.findOne({ emailId: userEmail });
//     if (user.length === 0) {
//       res.status(404).send("User Not Found");
//     } else {
//       res.send(user);
//     }
//   } catch (err) {
//     res.status(401).send("Couldnt find user");
//   }
// });

connectDB()
  .then(() => {
    console.log("DataBase Connected Successfully");
    app.listen(process.env.PORT, () => {
      console.log(`Server is running successfully in port ${process.env.PORT}`);
    });
  })
  .catch((err) => {
    console.error("DataBase Cannot be connected");
  });
