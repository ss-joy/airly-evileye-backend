const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const ErrorResponse = require("../utils/errorResponse");
const sgMail = require("@sendgrid/mail");
require("dotenv").config();

const mailSendFrom = process.env.SENDGRID_EMAIL_FROM;
const mailAPIKey = process.env.SENDGRID_API_KEY;

sgMail.setApiKey(mailAPIKey);

const resetPasswordLink = (resetLink, email) => {
  const msg = {
    // to: "tir120114@gmail.com",
    to: email,
    from: mailSendFrom,
    subject: "Reset Password | CONFIDENTIAL | Evil Eye Remedy",
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
    <div style="margin:50px auto;width:70%;padding:20px 0">
      <div style="border-bottom:1px solid #eee">
        <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
      </div>
      <p>Click on the following link to reset your password. DO NOT SHARE THIS WITH ANYONE.</p>
      <a href=${resetLink} style="margin: 0 auto;width: max-content;padding: 0 10px;border-radius: 4px;">${resetLink}</a>
      <p style="font-size:0.9em;">Regards,<br />Evil Eye Remedy</p>
      <p style="font-size:0.9em">Web: <a href="https://evileyeremedy.com" target="_blank" style="color: #111; font-size: 0.9em;">evileyeremedy.com</a></p>
      <hr style="border:none;border-top:1px solid #eee" />
      <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
        <p>Evil Eye Remedy</p>
      </div>
    </div>
  </div>`,
  };

  sgMail
    .send(msg)
    .then(() => {})
    .catch((error) => {
      console.error(error);
    });
};

exports.updatePassword = async (req, res, next) => {
  let { email, newPassword, confirmPassword } = req.body;

  if (!email || !newPassword || !confirmPassword) {
    return next(
      new ErrorResponse("Please provide valid email and/or password", 400)
    );
  }

  const newPasswordHashed = await bcrypt.hash(newPassword, 10);

  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    if (newPassword !== confirmPassword) {
      return res.status(201).json({ error: "Passwords do not match" });
    }

    await User.findOneAndUpdate(
      { email: email },
      { hash_password: newPasswordHashed }
    );
    res.status(200).json({ success: true, message: "Password updated" });
  } catch (err) {
    next(err);
  }
};

exports.resetPassword = async (req, res, next) => {
  let { email, newPassword, confirmPassword } = req.body;

  if (!email || !newPassword || !confirmPassword) {
    return next(
      new ErrorResponse("Please provide valid email and/or password", 400)
    );
  }

  const newPasswordHashed = await bcrypt.hash(newPassword, 10);

  try {
    const user = await User.findOne({ email }).select("+password");
    if (!user) {
      return next(new ErrorResponse("Invalid credentials", 401));
    }

    if (newPassword !== confirmPassword) {
      return next(new ErrorResponse("Passwords do not match", 400));
    }

    await User.findOneAndUpdate(
      { email: email },
      { hash_password: newPasswordHashed }
    );
    res
      .status(201)
      .json({ success: true, message: "Password reset successfully" });
  } catch (err) {
    next(err);
  }
};

exports.generateResetPasswordLink = async (req, res, next) => {
  let { email } = req.body;

  if (!email) {
    return next(new ErrorResponse("Please provide valid email ", 400));
  }

  const resetToken = (Math.random() + 1).toString(36).substring(4);
  // const resetToken = 22222;
  const resetTokenExpiryDate = new Date();
  resetTokenExpiryDate.setHours(resetTokenExpiryDate.getHours() + 24);
  const resetLink = `${process.env.BASE_URL}/?pass_series_token=${resetToken}&identity=${email}`;

  //https://localhost:3000/?pass_series_token=22222&identity=xxx@gmail.com

  try {
    await User.findOneAndUpdate(
      { email: email },
      {
        resetToken: resetToken,
        resetTokenExpiryDate: resetTokenExpiryDate,
      }
    );
    resetPasswordLink(resetLink, email);
    res
      .status(200)
      .json({ success: true, message: "Link has been send to your email" });
  } catch (err) {
    next(err);
  }
};

exports.resetPasswordFromLink = async (req, res, next) => {
  let { email, resetToken, newPassword, confirmPassword } = req.body;

  if (!email || !resetToken || !newPassword || !confirmPassword) {
    return res.status(201).json({
      error: "Please provide valid credentials.",
    });
  }

  const newPasswordHashed = await bcrypt.hash(newPassword, 10);

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        error: "Invalid credentials.",
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(201).json({
        error: "Passwords do not match.",
      });
    }

    const currentDate = new Date();

    if (user.resetTokenExpiryDate < currentDate) {
      return res.status(201).json({
        error: "Reset link expired.",
      });
    }

    if (user.resetToken !== resetToken) {
      return res.status(201).json({
        error: "Reset token expired.",
      });
    }

    await User.findOneAndUpdate(
      { email: email },
      { hash_password: newPasswordHashed }
    );
    res.status(200).json({ message: "Password reset successfully" });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
};
