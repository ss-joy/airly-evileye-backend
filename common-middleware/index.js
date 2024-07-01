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

exports.adminMiddleware = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(400).json({ message: "Admin access denied" });
  }
  next();
};
