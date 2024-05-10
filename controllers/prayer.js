const Prayer = require("../models/prayer");
require("dotenv").config();

const stripe = require("stripe")(
  "***REMOVED***"
);

const BASE_URL = process.env.BASE_URL;

const sendPrayerInfoToEmail = (email) => {
  console.log("Email sent", `Email: ${email}`);
};

const sendPrayerInfoToPhone = (phone) => {
  console.log("Message sent", `Phone: ${phone}`);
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
      if (email && phone) {
        sendPrayerInfoToEmail(email);
        sendPrayerInfoToPhone(phone);
      } else if (email) {
        sendPrayerInfoToEmail(email);
      } else if (phone) {
        sendPrayerInfoToPhone(phone);
      }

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
  const { sessionId, prayerId } = req.body;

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

    prayer.prayerDone = true;
    await prayer.save();

    return res.status(200).json({
      prayerStart: true,
      message: "Session is valid.",
    });
  } catch (err) {
    res.status(500).json({ prayerStart: false, message: err.message });
  }
};
