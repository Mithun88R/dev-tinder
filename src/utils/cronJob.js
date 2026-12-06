const ConnectionRequestModel = require("../models/connectionRequest");

const cron = require("node-cron");
const sendEmail = require("./sendEmail");

const { subDays, startOfDay, endOfDay } = require("date-fns");

cron.schedule("53 15 * * *", async () => {
  console.log("running a task every minute");
  // send email to all users who have send request and not responded for 24 hours
  try {
    const yesterday = subDays(new Date(), 1);

    const yesterdayStart = startOfDay(yesterday);
    const yesterdayEnd = endOfDay(yesterday);

    const pendingRequests = await ConnectionRequestModel.find({
      status: "interested",
      createdAt: {
        $gte: yesterdayStart,
        $lte: yesterdayEnd,
      },
    }).populate("fromUserId toUserId");
    const listOfEmails = [
      ...new Set(pendingRequests.map((request) => request.toUserId.emailId)),
    ];
    console.log(listOfEmails);
    for (const email of listOfEmails) {
      try {
        // send email to each user
        await sendEmail.run(
          email,
          "Connection Request",
          "You have a pending connection request.",
        );
      } catch (err) {
        console.log("Error sending email to " + email + ": " + err.message);
      }
    }
  } catch (err) {
    console.log("Error : " + err.message);
  }
});
