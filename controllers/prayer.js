const Prayer = require("../models/prayer");

const sendPrayerInfoToEmail = (email) => {
  console.log("Email sent", `Email: ${email}`);
};

const sendPrayerInfoToPhone = (phone) => {
  console.log("Message sent", `Phone: ${phone}`);
};

exports.prayer = async (req, res, next) => {
  try {
    const { name, email, phone, price, createdBy } = req.body;

    const prayerData = new Prayer({
      name,
      email,
      phone,
      price,
      createdBy,
    });

    const prayer = await prayerData.save();

    if (prayer) {
      if (email && phone) {
        sendPrayerInfoToEmail(email);
        sendPrayerInfoToPhone(phone);
      } else if (email) {
        sendPrayerInfoToEmail(email);
      } else if (phone) {
        sendPrayerInfoToPhone(phone);
      }

      res.status(201).json({ prayer, success: true, message: "Success" });
    }
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};
