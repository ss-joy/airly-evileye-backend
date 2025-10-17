const jwt = require("jsonwebtoken");

const JWT_SECRET = process.env.JWT_SECRET;
const User = require("../models/user");

exports.requireSignin = (req, res, next) => {
  if (req.headers.authorization) {
    try {
      const token = req.headers.authorization.split(" ")[1];
      const user = jwt.verify(token, JWT_SECRET);
      req.user = user;

      const newToken = jwt.sign(
        { _id: user._id, email: user.email },
        JWT_SECRET,
        {
          expiresIn: "7d",
        }
      );

      res.setHeader("Authorization", `Bearer ${newToken}`);

      next();
    } catch (error) {
      return res.status(401).json({ message: "Authorization failed" });
    }
  } else {
    return res.status(404).json({ message: "Authorization required" });
  }
};

exports.userMiddleware = (req, res, next) => {
  if (req.user.role !== "user") {
    return res.status(400).json({ message: "User access denied" });
  }
  next();
};

exports.adminMiddleware = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    if (!user.isAdmin) {
      return res.status(403).json({ message: "Admin access denied" });
    }
    next();
  } catch (error) {
    return res.status(500).json({ message: "Error verifying admin status" });
  }
};
