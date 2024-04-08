const User = require("../models/user");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const JWT_SECRET = process.env.JWT_SECRET;

const generateJwtToken = (_id, password) => {
  return jwt.sign({ _id, password }, JWT_SECRET, {
    expiresIn: "1d",
  });
};

exports.login = async (req, res) => {
  try {
    const user = await User.findOne({ email: req.body.email }).exec();
    if (!user) {
      return res.status(400).json({ error: "User not exist!" });
    }

    const isPassword = await user.authenticate(req.body.password);
    if (!isPassword || user.role !== "user") {
      return res.status(400).json({ error: "Incorrect Password!" });
    }

    const token = generateJwtToken(user._id, user.password);
    const { _id, name, email } = user;
    res.status(200).json({
      token,
      user: { _id, name, email },
    });
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

exports.signup = async (req, res) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email }).exec();
    console.log("existingUser", existingUser);
    if (existingUser) {
      return res.status(400).json({ error: "User already registered" });
    }

    const { name, email, password } = req.body;
    const hash_password = await bcrypt.hash(password, 10);
    const user = new User({
      name,
      email,
      hash_password,
    });
    console.log(user);
    await user.save();
    const token = generateJwtToken(user._id, user.hash_password);
    const { _id } = user;
    return res.status(201).json({
      token,
      user: { _id, name, email },
    });
  } catch (error) {
    return res.status(400).json({error: error.message });
  }
};
