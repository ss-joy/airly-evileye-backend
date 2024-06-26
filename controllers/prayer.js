const { sendMessage } = require("../helpers/twilio");
const Prayer = require("../models/prayer");
const sgMail = require("@sendgrid/mail");
require("dotenv").config();

const mailSendFrom = "info@evileyeremedy.com";

sgMail.setApiKey(
  process.env.SENDGRID_API_KEY ||
    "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"
);

const stripe = require("stripe")(
  "***REMOVED***"
);

const BASE_URL = process.env.BASE_URL;

const sendPrayerInfoToEmail = (email, name) => {
  const msg = {
    // to: "tir120114@gmail.com",
    to: email,
    from: mailSendFrom,
    subject: `🧿 - ${name}, the Evil Eye prayer has been said for you - 🧿`,
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
    <div style="margin:50px auto;width:70%;padding:20px 0">
      <div style="border-bottom:1px solid #eee">
        <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
      </div>
      <div style="border-bottom:1px solid #eee">
      <a href="" style="font-size:1.4em;color: #090451;text-decoration:none;font-weight:600">
        We hope you feel better. Be kind to each other and be kind to the Earth.
      </a>
    </div>
    </div>
  </div>`,
  };

  sgMail
    .send(msg)
    .then(() => {
      console.log("Email sent");
    })
    .catch((error) => {
      console.error(error);
    });
};

const sendPrayerInfoToPhone = (phone, name) => {
  const message = `🧿 - ${name}, the Evil Eye prayer has been said for you - 🧿
We hope you feel better. Be kind to each other and be kind to the Earth.`;

  sendMessage(phone, message);
};

exports.prayer = async (req, res, next) => {
  try {
    const { name, email, phone, discountedPrice, createdBy, guest } = req.body;

    let prayerData;

    if (guest) {
      prayerData = new Prayer({
        name,
        email,
        phone,
        price: discountedPrice,
        guest,
      });
    } else {
      prayerData = new Prayer({
        name,
        email,
        phone,
        price: discountedPrice,
        createdBy,
        guest,
      });
    }

    const prayer = await prayerData.save();

    const { _id } = prayer;

    const returnPrayerData = {
      ...prayerData,
      prayerId: _id,
    };

    if (prayer) {
      // if (email && phone) {
      //   sendPrayerInfoToEmail(email, name);
      //   sendPrayerInfoToPhone(phone);
      // } else if (email) {
      //   sendPrayerInfoToEmail(email, name);
      // } else if (phone) {
      //   sendPrayerInfoToPhone(phone);
      // }

      res
        .status(201)
        .json({ prayer: returnPrayerData, success: true, message: "Success" });
    }
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
};

exports.validateCoupon = async (req, res) => {
  const { couponCode } = req.body;

  try {
    const coupon = await stripe.coupons.retrieve(couponCode);
    const discountPercentage = coupon.percent_off || 0;

    res.json({
      valid: true,
      coupon: coupon.id,
      discountPercentage: discountPercentage,
    });
  } catch (error) {
    res.json({
      valid: false,
    });
  }
};

exports.paymentCheckout = async (req, res) => {
  const { prayerId, name, price, couponCode } = req.body;
  try {
    let sessionParams = {
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: "Evil Eye Remedy for : " + name,
            },
            unit_amount: Math.round(price * 100),
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: `${BASE_URL}/?payment=success&session_id={CHECKOUT_SESSION_ID}&prayer_id=${prayerId}`,
      cancel_url: `${BASE_URL}/?payment=canceled&prayer_id=${prayerId}`,
    };

    if (couponCode) {
      sessionParams.discounts = [{ coupon: couponCode }];
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    const finalAmount = session.amount_total;

    if (prayerId) {
      const prayer = await Prayer.findById(prayerId);
      if (prayer) {
        prayer.checkoutSessionID = session.id;
        // prayer.paymentDone = done;
        await prayer.save();
      }
    }

    res.json({
      success: true,
      sessionId: session.id,
      finalAmount: finalAmount,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.verifyCheckoutSession = async (req, res) => {
  const { sessionId, prayerId, timeCount } = req.body;

  try {
    const prayer = await Prayer.findById(prayerId);
    if (!prayer) {
      return res
        .status(404)
        .json({ paymentStatus: false, message: "Prayer not found." });
    }
    if (prayer.checkoutSessionID !== sessionId) {
      return res.status(400).json({
        paymentStatus: false,
        prayerDone: false,
        message: "Session ID does not match the user's session.",
      });
    }

    prayer.paymentDone = true;
    prayer.timeCount = timeCount;
    await prayer.save();

    if (prayer.paymentDone && prayer.prayerDone) {
      return res.status(202).json({
        paymentStatus: false,
        prayerDone: prayer.prayerDone,
        message: "Prayer is already done",
      });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session && session.payment_status === "paid") {
      return res.status(200).json({
        paymentStatus: true,
        prayerDone: false,
        message: "Session is valid.",
      });
    } else {
      return res.status(400).json({
        paymentStatus: false,
        message: "Invalid session ID or payment not successful.",
      });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.recitePrayer = async (req, res) => {
  const { prayerId } = req.body;

  try {
    const prayer = await Prayer.findById(prayerId);
    if (!prayer) {
      return res.status(404).json({ message: "Prayer not found." });
    }

    const { name, email, phone, timeCount } = prayer;

    // if(timeCount == 100) {
    //   prayer.prayerDone = true;
    // } else {
    //   prayer.prayerDone = false;
    // }
    prayer.prayerDone = true;
    await prayer.save();

    const prayerPart1 = process.env.RECITE_PRAYER_1;
    const prayerPart2 = process.env.RECITE_PRAYER_2;
    const prayerPart3 = process.env.RECITE_PRAYER_3;
    const prayerPart4 = process.env.RECITE_PRAYER_4;

    const prayerWord =
      prayerPart1 +
      " " +
      name +
      prayerPart2 +
      " " +
      name +
      prayerPart3 +
      " " +
      name +
      prayerPart4;

    if (!prayerWord) {
      console.log("Prayer reading failed");
    }

    if (prayer && timeCount == 100) {
      if (email && phone) {
        sendPrayerInfoToEmail(email, name);
        sendPrayerInfoToPhone(phone, name);
      } else if (email) {
        sendPrayerInfoToEmail(email, name);
      } else if (phone) {
        sendPrayerInfoToPhone(phone, name);
      }
    }

    return res.status(200).json({
      prayerStart: true,
      message: "Session is valid.",
      timeCount: timeCount,
    });
  } catch (err) {
    res.status(500).json({ prayerStart: false, message: err.message });
  }
};
