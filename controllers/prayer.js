const { sendMessage } = require("../helpers/twilio");
const Prayer = require("../models/prayer");
const sgMail = require("@sendgrid/mail");
require("dotenv").config();

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
const stripe = require("stripe")(stripeSecretKey);

const BASE_URL = process.env.BASE_URL;

const mailSendFrom = process.env.SENDGRID_EMAIL_FROM;
const mailAPIKey = process.env.SENDGRID_API_KEY;

sgMail.setApiKey(mailAPIKey);

//guest myself, donot notify
//login donot notify
const sendPrayerInfoToGiftMyselfEmail = (email, name) => {
  const msg = {
    // to: "tir120114@gmail.com",
    to: email,
    from: mailSendFrom,
    subject: `🧿 - The Evil Eye prayer has been said for you - 🧿`,
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
    <div style="margin:50px auto;width:70%;padding:20px 0">
      <div style="border-bottom:1px solid #eee">
        <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
      </div>
      <div style="border-bottom:1px solid #eee">
      <a href="" style="font-size:1.4em;color: #090451;text-decoration:none;font-weight:600">
        ${name}, We hope you feel better. Be kind to each other and be kind to the Earth.
      </a>
        
      <p style="font-size:0.9em;">Regards,<br />Evil Eye Remedy</p>
      <p style="font-size:0.9em">Web: <a href="https://evileyeremedy.com" target="_blank" style="color: #111; font-size: 0.9em;">evileyeremedy.com</a></p>

      <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
        <p>Evil Eye Remedy</p>
      </div>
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

//guest donot notify
const sendPrayerInfoToGiftElseEmail = (email, giftName) => {
  const msg = {
    // to: "tir120114@gmail.com",
    to: email,
    from: mailSendFrom,
    subject: `🧿 - The Evil Eye prayer has been said for ${giftName} - 🧿`,
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
    <div style="margin:50px auto;width:70%;padding:20px 0">
      <div style="border-bottom:1px solid #eee">
        <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
      </div>
      <div style="border-bottom:1px solid #eee">
      <a href="" style="font-size:1.4em;color: #090451;text-decoration:none;font-weight:600">
        We hope ${giftName} feels better. Be kind to each other and be kind to the Earth.
      </a>
        
      <p style="font-size:0.9em;">Regards,<br />Evil Eye Remedy</p>
      <p style="font-size:0.9em">Web: <a href="https://evileyeremedy.com" target="_blank" style="color: #111; font-size: 0.9em;">evileyeremedy.com</a></p>

      <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
        <p>Evil Eye Remedy</p>
      </div>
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

//guest else, donot notify
//login myself, login else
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
        
      <p style="font-size:0.9em;">Regards,<br />Evil Eye Remedy</p>
      <p style="font-size:0.9em">Web: <a href="https://evileyeremedy.com" target="_blank" style="color: #111; font-size: 0.9em;">evileyeremedy.com</a></p>

      <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
        <p>Evil Eye Remedy</p>
      </div>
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

//login gift
const sendPrayerInfoToEmailGift = (email, name, giftName) => {
  const msg = {
    // to: "tir120114@gmail.com",
    to: email,
    from: mailSendFrom,
    subject: `🧿 - ${giftName}, the Evil Eye prayer has been said for you - 🧿`,
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
    <div style="margin:50px auto;width:70%;padding:20px 0">
      <div style="border-bottom:1px solid #eee">
        <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
      </div>
      <div style="border-bottom:1px solid #eee">
      <a href="" style="font-size:1.4em;color: #090451;text-decoration:none;font-weight:600">
        We hope you feel better. This gift was sent to you by 
      </a>
      <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">${name}</a>
      <a href="" style="font-size:1.4em;color: #090451;text-decoration:none;font-weight:600">
        . Be kind to each other and be kind to the Earth.
      </a>

      <p style="font-size:0.9em;">Regards,<br />Evil Eye Remedy</p>
      <p style="font-size:0.9em">Web: <a href="https://evileyeremedy.com" target="_blank" style="color: #111; font-size: 0.9em;">evileyeremedy.com</a></p>

      <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
        <p>Evil Eye Remedy</p>
      </div>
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

const sendPrayerInfoToEmailLoginNotNotify = (email, name, giftName) => {
  const msg = {
    // to: "tir120114@gmail.com",
    to: email,
    from: mailSendFrom,
    subject: `🧿 - ${name}, the Evil Eye prayer has been said for ${giftName} - 🧿`,
    html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
    <div style="margin:50px auto;width:70%;padding:20px 0">
      <div style="border-bottom:1px solid #eee">
        <a href="" style="font-size:1.4em;color: #FFCE70;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
      </div>
      <div style="border-bottom:1px solid #eee">
      <a href="" style="font-size:1.4em;color: #090451;text-decoration:none;font-weight:600">
        We hope ${giftName} feels better. Be kind to each other and be kind to the Earth.
      </a>
        
      <p style="font-size:0.9em;">Regards,<br />Evil Eye Remedy</p>
      <p style="font-size:0.9em">Web: <a href="https://evileyeremedy.com" target="_blank" style="color: #111; font-size: 0.9em;">evileyeremedy.com</a></p>

      <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
        <p>Evil Eye Remedy</p>
      </div>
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

//guest myself, donot notify,
//login donot notify
const sendPrayerInfoToGuestMyselfPhone = (phone, name) => {
  const message = `🧿 - ${name}, The Evil Eye prayer has been said for you - 🧿
We hope you feel better. Be kind to each other and be kind to the Earth.

Web: evileyeremedy.com`;

  sendMessage(phone, message);
  // console.log(message);
};

//guest donot notify,
const sendPrayerInfoToGuestElsePhone = (phone, giftName) => {
  const message = `🧿 - The Evil Eye prayer has been said for ${giftName}- 🧿
We hope ${giftName} feels better. Be kind to each other and be kind to the Earth.

Web: evileyeremedy.com`;

  sendMessage(phone, message);
  // console.log(message);
};

//guest else,
//login myself, login else
const sendPrayerInfoToPhone = (phone, name) => {
  const message = `🧿 - ${name}, the Evil Eye prayer has been said for you - 🧿
We hope you feel better. Be kind to each other and be kind to the Earth.

Web: evileyeremedy.com`;

  sendMessage(phone, message);
  // console.log(message);
};

//login gift

const sendPrayerInfoToPhoneGift = (phone, name, giftName) => {
  const message = `🧿 - ${giftName}, the Evil Eye prayer has been said for you - 🧿
We hope you feel better. This gift was sent to you by ${name}. Be kind to each other and be kind to the Earth.

Web: evileyeremedy.com`;

  sendMessage(phone, message);
  // console.log(message);
};

const sendPrayerInfoToPhoneLoginNotNotify = (phone, name, giftName) => {
  const message = `🧿 - ${name}, the Evil Eye prayer has been said for ${giftName} - 🧿
We hope ${giftName} feels better. Be kind to each other and be kind to the Earth.

Web: evileyeremedy.com`;

  sendMessage(phone, message);
  // console.log(message);
};

exports.prayer = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      discountedPrice,
      createdBy,
      guest,
      gift,
      giftName,
      recipient,
    } = req.body;

    let prayerData;

    if (guest) {
      prayerData = new Prayer({
        name,
        email,
        phone,
        price: discountedPrice,
        isGuest: guest,
        gift,
        giftName,
        recipient,
      });
    } else {
      prayerData = new Prayer({
        name,
        email,
        phone,
        price: discountedPrice,
        createdBy,
        isGuest: guest,
        gift,
        giftName,
        recipient,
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
  const { sessionId, prayerId, prayerCount } = req.body;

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

    if (prayerCount == 100) {
      prayer.prayerDone = true;
      await prayer.save();

      const { name, email, phone, gift, giftName, isGuest, recipient } = prayer;

      //guest mode only

      if (isGuest) {
        if (recipient === "myself") {
          if (email) {
            sendPrayerInfoToGiftMyselfEmail(email, name);
          } else if (phone) {
            sendPrayerInfoToGuestMyselfPhone(phone, name);
          }
        } else {
          if (gift) {
            //don't send notification
            if (email) {
              sendPrayerInfoToGiftElseEmail(email, giftName);
            } else if (phone) {
              sendPrayerInfoToGuestElsePhone(phone, giftName);
            }
          } else {
            if (email) {
              sendPrayerInfoToEmail(email, giftName);
            } else if (phone) {
              sendPrayerInfoToPhone(phone, giftName);
            }
          }
        }
      } else {
        if (recipient === "myself") {
          if (email) {
            sendPrayerInfoToEmail(email, name);
          } else if (phone) {
            sendPrayerInfoToPhone(phone, name);
          }
        } else {
          if (gift) {
            //don't send notification
            if (email) {
              sendPrayerInfoToEmailLoginNotNotify(email, name, giftName);
            } else if (phone) {
              sendPrayerInfoToPhoneLoginNotNotify(email, name, giftName);
            }
          } else {
            if (email) {
              sendPrayerInfoToEmailGift(email, name, giftName);
            } else if (phone) {
              sendPrayerInfoToPhoneGift(phone, name, giftName);
            }
          }
        }
      }

      // if (gift) {
      //   // console.log("gift", email, name, giftName);

      //   //previous
      //   if (email && phone) {
      //     sendPrayerInfoToEmailGift(email, name, giftName);
      //     sendPrayerInfoToPhoneGift(phone, name, giftName);
      //   } else if (email) {
      //     sendPrayerInfoToEmailGift(email, name, giftName);
      //   } else if (phone) {
      //     sendPrayerInfoToPhoneGift(phone, name, giftName);
      //   }
      // } else if (recipient === "someone_else") {
      //   if (gift && giftName) {
      //     if (email && phone) {
      //       sendPrayerInfoToEmailGift(email, name, giftName);
      //       sendPrayerInfoToPhoneGiftNotChecked(phone, name, giftName);
      //     } else if (email) {
      //       sendPrayerInfoToEmailGift(email, name, giftName);
      //     } else if (phone) {
      //       sendPrayerInfoToPhoneGiftNotChecked(phone, name, giftName);
      //     }
      //   } else if (giftName) {
      //     if (email && phone) {
      //       sendPrayerInfoToEmail(email, giftName);
      //       sendPrayerInfoToPhone(phone, giftName);
      //     } else if (email) {
      //       sendPrayerInfoToEmail(email, giftName);
      //     } else if (phone) {
      //       sendPrayerInfoToPhone(phone, giftName);
      //     }
      //   } else {
      //     if (email && phone) {
      //       sendPrayerInfoToEmail(email, name);
      //       sendPrayerInfoToPhone(phone, name);
      //     } else if (email) {
      //       sendPrayerInfoToEmail(email, name);
      //     } else if (phone) {
      //       sendPrayerInfoToPhone(phone, name);
      //     }
      //   }
      // } else {
      //   {
      //     // console.log("normal", email, name, giftName);
      //     if (email && phone) {
      //       sendPrayerInfoToEmail(email, name);
      //       sendPrayerInfoToPhone(phone, name);
      //     } else if (email) {
      //       sendPrayerInfoToEmail(email, name);
      //     } else if (phone) {
      //       sendPrayerInfoToPhone(phone, name);
      //     }
      //   }
      // }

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
    }

    if (prayer.paymentDone && prayer.prayerDone) {
      return res.status(202).json({
        paymentStatus: false,
        prayerDone: prayer.prayerDone,
        message: "Prayer is already done",
      });
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session && session.payment_status === "paid") {
      prayer.paymentDone = true;
      await prayer.save();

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

    return res.status(200).json({
      prayerStart: true,
      message: "Session is valid.",
    });
  } catch (err) {
    res.status(500).json({ prayerStart: false, message: err.message });
  }
};
