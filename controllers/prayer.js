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

    const prayerData = new Prayer({
      name,
      email,
      phone,
      price: discountedPrice,
      createdBy,
      guest,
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

      res
        .status(201)
        .json({ prayer: prayerData, success: true, message: "Success" });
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
  const { name, price, couponCode } = req.body;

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
      success_url: `${BASE_URL}/prayer?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${BASE_URL}/prayer?canceled=true`,
      // success_url: `${BASE_URL}`,
      // cancel_url: `${BASE_URL}`,
    };

    if (couponCode) {
      sessionParams.discounts = [{ coupon: couponCode }];
    }

    const session = await stripe.checkout.sessions.create(sessionParams);

    const finalAmount = session.amount_total;

    console.log(session.status, session.id);

    res.json({
      success: true,
      sessionId: session.id,
      finalAmount: finalAmount,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
