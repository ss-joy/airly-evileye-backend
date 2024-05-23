const jwt = require("jsonwebtoken");
const User = require("../models/user");
const ErrorResponse = require("../utils/errorResponse");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

const generateJwtToken = (_id, email) => {
  return jwt.sign({ _id, email }, JWT_SECRET, {
    expiresIn: "1d",
  });
};

const generateVerificationCode = () => {
  // return Math.floor(10000 + Math.random() * 89999);
  return 11111;
};

const sendOtp = (email, otp) => {
  const msg = {
    to: email,
    from: "admin@therapynotewriter.com",
    subject: "Verification | Therapy Note Writer",
    text: `DO NOT SHARE THIS WITH ANYONE. Your Therapy Note OTP is ${otp}`,
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
      <div style="margin:50px auto;width:70%;padding:20px 0">
        <div style="border-bottom:1px solid #eee">
          <a href="" style="font-size:1.4em;color: #3052B5;text-decoration:none;font-weight:600">Therapy Note Writer</a>
        </div>
        <p style="font-size:1.1em">Hi,</p>
        <p>Thank you for choosing Your us. Use the following OTP to complete your Sign Up procedures. DO NOT SHARE THIS WITH ANYONE.</p>
        <h2 style="background: #3052B5;margin: 0 auto;width: max-content;padding: 0 10px;color: #fff;border-radius: 4px;">${otp}</h2>
        <p style="font-size:0.9em;">Regards,<br />Therapy Note Writer</p>
        <hr style="border:none;border-top:1px solid #eee" />
        <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
          <p>Therapy Note Writer</p>
          <p>1600 Amphitheatre Parkway</p>
          <p>California</p>
        </div>
      </div>
    </div>`,
  };
  // sgMail
  //   .send(msg)
  //   .then(() => {
  //     console.log("Email sent", `DO NOT SHARE THIS WITH ANYONE. Your Therapy Note OTP is ${otp}`);
  //   })
  //   .catch((error) => {
  //     console.error(error);
  //   });

  console.log(
    "Email sent",
    `DO NOT SHARE THIS WITH ANYONE. Your Therapy Note OTP is ${otp}, Email: ${email}`
  );
};

const tokenExpiration = 125;

exports.changeEmail = async (req, res) => {
  try {
    const existingUser = await User.findOne({
      email: req.body.newEmail,
    }).exec();
    if (existingUser) {
      return res.status(201).json({ error: "User already registered" });
    }

    let otp = generateVerificationCode();

    const currentTime = new Date();
    let otpExpire = currentTime.setSeconds(
      currentTime.getSeconds() + tokenExpiration
    );

    const { email, newEmail } = req.body;
    const user = await User.findOneAndUpdate(
      { email: email },
      {
        otp: otp,
        otpExpire: otpExpire,
      }
    );

    if (user) {
      sendOtp(newEmail, otp);
      res
        .status(200)
        .json({
          success: true,
          emailOTPSent: true,
          message: "OTP Sent to email",
        });
    }
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

exports.verifyEmailOTP = async (req, res, next) => {
  const { email, newEmail, otp } = req.body;

  if (!email || !newEmail || !otp) {
    return res.status(201).json({ error: "Please provide an OTP" });
  }

  try {
    const user = await User.findOne({ email: req.body.email }).select("+otp");
    if (!user) {
      return res.status(201).json({ error: "Invalid credentials" });
    }

    const isMatch = user.otp === req.body.otp;
    if (!isMatch) {
      return res.status(201).json({ error: "Invalid OTP" });
    }

    const otpExpired =
      new Date() - new Date(user.otpExpire) > tokenExpiration * 1000;

    if (otpExpired) {
      return res.status(201).json({ error: "OTP Expired" });
    } else {
      const updateUser = await User.findByIdAndUpdate(user._id, {
        otpEmailVerified: true,
        email: newEmail,
      });

      if (updateUser) {
        const token = generateJwtToken(user._id, user.email);
        const { _id, name, email, otpEmailVerified } = user;

        return res.status(200).json({
          token,
          success: true,
          message: "Email change sucessfully",
          user: { _id, name, email: newEmail },
        });
      } else {
        return res.status(400).json({ error: error.message });
      }
    }
  } catch (err) {
    console.error("Error during OTP verification:", err);
    next(err);
  }
};
