const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../models/user");
const sgMail = require("@sendgrid/mail");
const ErrorResponse = require("../utils/errorResponse");
require("dotenv").config();

const JWT_SECRET = process.env.JWT_SECRET;

const generateJwtToken = (_id, email) => {
  return jwt.sign({ _id, email }, JWT_SECRET, {
    expiresIn: "7d",
  });
};

const generateVerificationCode = () => {
  return Math.floor(10000 + Math.random() * 89999);
  // return 11111;
};

const mailSendFrom = process.env.SENDGRID_EMAIL_FROM;
const mailAPIKey = process.env.SENDGRID_API_KEY;

sgMail.setApiKey(mailAPIKey);

const sendOtp = (email, otp) => {
  const msg = {
    // to: "tir120114@gmail.com",
    to: email,
    from: mailSendFrom,
    subject: "Verification | Evil Eye Remedy",
    text: `DO NOT SHARE THIS WITH ANYONE. Your OTP is ${otp}`,
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
    <div style="margin:50px auto;width:70%;padding:20px 0">
      <div style="border-bottom:1px solid #eee">
        <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
      </div>
      <p>Use the following OTP to complete your Sign Up procedures.</p>
      <p>DO NOT SHARE THIS WITH ANYONE.</p>
      <h2 style="background: rgba(9, 4, 81, 0.80);margin: 0 auto;width: max-content;padding: 0 10px;color: #FFCE70;border-radius: 4px;">${otp}</h2>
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

// exports.login = async (req, res) => {
//   try {
//     const user = await User.findOne({ email: req.body.email }).exec();
//     if (!user) {
//       return res.status(400).json({ error: "User not found" });
//     }

//     const isPasswordValid = await user.authenticate(req.body.password);
//     if (!isPasswordValid) {
//       return res.status(400).json({ error: "Incorrect password" });
//     }

//     const token = generateJwtToken(user._id, user.email);
//     const { _id, name, email } = user;
//     return res.status(200).json({
//       token,
//       user: { _id, name, email },
//     });
//   } catch (error) {
//     return res.status(400).json({ error: error.message });
//   }
// };

exports.login = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email })
      .select("_id name email hash_password otpExpire otpVerified")
      .exec();
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }

    // Check if OTP has expired
    if (!user.otpVerified) {
      const otpExpired = user.otpVerified;
      if (!otpExpired) {
        await User.findByIdAndDelete(user._id);
        return res
          .status(400)
          .json({ error: "OTP expired, please sign up again" });
      }
    }

    const isPasswordValid = await bcrypt.compare(
      req.body.password,
      user.hash_password
    );
    if (!isPasswordValid) {
      return res.status(400).json({ error: "Incorrect password" });
    }

    const token = generateJwtToken(user._id, user.email);
    const { _id, name, email } = user;
    return res.status(200).json({
      token,
      user: { _id, name, email },
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

const otpExpiration = 125;

exports.signup = async (req, res) => {
  try {
    const { _id, name, email, password, confirmPassword } = req.body;

    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    const existingUser = await User.findOne({ email: req.body.email }).select(
      "email otpExpire"
    );
    if (existingUser) {
      // const otpExpired =
      //   new Date() - new Date(existingUser.otpExpire) > otpExpiration * 1000;

      // if (otpExpired) {
      //   await User.findByIdAndDelete(existingUser._id);
      //   return res.status(210).json({
      //     otp_open: false,
      //     error: "OTP verification expired, Sign up again",
      //   });
      // }
      return res.status(202).json({
        error: "User already registered, Please login.",
        otp_open: false,
      });
    }

    let otp = generateVerificationCode();

    const currentTime = new Date();
    let otpExpire = currentTime.setSeconds(
      currentTime.getSeconds() + otpExpiration
    );

    const hash_password = await bcrypt.hash(password, 10);
    const userData = new User({
      _id,
      name,
      email,
      hash_password,
      otp,
      otpExpire,
    });

    const user = await userData.save();

    if (user) {
      sendOtp(email, otp);
      res.status(201).json({
        signupRequest: true,
        message: "Success",
        user: { name, email },
        otp_Check: true,
      });
    }
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

exports.verifyOTP = async (req, res, next) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return next(new ErrorResponse("Please provide an OTP", 400));
  }

  try {
    const user = await User.findOne({ email: req.body.email }).select(
      "+otp otpExpire name email"
    );
    if (!user) {
      return next(new ErrorResponse("Invalid credentials", 401));
    }

    const otpExpired =
      new Date() - new Date(user.otpExpire) > otpExpiration * 1000;

    if (otpExpired) {
      await User.findByIdAndDelete(user._id);
      return res.status(400).json({ error: "OTP verification expired" });
    } else {
      const isMatch = user.otp === req.body.otp;
      if (!isMatch) {
        return res.status(210).json({
          error: "Invalid OTP",
          otpFailed: true,
        });
      }

      await User.findByIdAndUpdate(user._id, { otpVerified: true });

      const token = generateJwtToken(user._id, user.email);
      const { _id, name, email } = user;

      return res.status(200).json({
        token,
        success: true,
        user: { _id, name, email },
      });
    }
  } catch (err) {
    console.error("Error during OTP verification:", err);
    next(err);
  }
};

exports.otpResend = async (req, res) => {
  try {
    const { email } = req.body;

    const existingUser = await User.findOne({ email }).select(
      "email otpExpire"
    );

    if (!existingUser) {
      return res.status(204).json({
        error: "User not found, Sign up again!",
      });
    }

    const otpExpired =
      new Date() - new Date(existingUser.otpExpire) > otpExpiration * 1000;

    if (otpExpired) {
      await User.findByIdAndDelete(existingUser._id);
      return res.status(210).json({
        error: "OTP verification expired, Sign up again!",
        otpFailed: true,
      });
    }

    let otp = generateVerificationCode();

    existingUser.otp = otp;
    existingUser.otpExpire = new Date(
      new Date().getTime() + otpExpiration * 1000
    );
    await existingUser.save();

    sendOtp(email, otp);

    res.status(200).json({
      message: "OTP resent successfully",
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

exports.updateUser = async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email }).exec();
    if (!existingUser) {
      return res.status(400).json({ error: "User not exist" });
    }

    const { name, email } = req.body;
    const _id = existingUser._id;
    await User.findOneAndUpdate({ name: name });
    res.status(201).json({ success: true, user: { _id, name, email } });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

exports.logout = (req, res) => {
  res.clearCookie("refreshToken");
  return res.status(200).json({ success: true, message: "Logged out" });
};
