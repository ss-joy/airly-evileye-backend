const Prayer = require("../models/prayer");

exports.getHistory = async (req, res) => {
  try {
    const history = await Prayer.find({ createdBy: req.body.id })
      .select("_id name email phone price createdBy createdAt")
      .exec();

    res.status(200).json({ history });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
