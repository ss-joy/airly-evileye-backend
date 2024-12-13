const Contact = require("../models/contact");
const sgMail = require("@sendgrid/mail");

const mailSendFrom = process.env.SENDGRID_EMAIL_FROM;
const mailAPIKey = process.env.SENDGRID_API_KEY;

require("dotenv").config();

sgMail.setApiKey(mailAPIKey);

exports.contact = async (req, res, next) => {
  const { name, email, phone, message } = req.body;

  const contact = new Contact({
    name,
    email,
    phone,
    message,
  });
  const mailSendTo = process.env.SENDGRID_EMAIL_FROM;
  try {
    const msg = {
      // to: "tir120114@gmail.com",
      to: "info@evileyeremedy.com",
      from: mailSendFrom,
      subject: "Contact Form",

      html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
      <div style="margin:50px auto;width:70%;padding:20px 0">
        <div style="border-bottom:1px solid #eee">
          <a href="" style="font-size:1.4em;color: #3052B5;text-decoration:none;font-weight:600">Evil Eye Remedy</a>
        </div>
        <p style="font-size:1.1em">Email: ${email}</p>
        <p style="font-size:1.1em">Name: ${name}</p>
        <p>Phone: ${phone} </p>
        <p>${message}</p>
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

    const savedContact = await contact.save();

    res.status(200).json({
      contact: savedContact,
      success: true,
      message: "Contact sent successfully",
    });
  } catch (err) {
    next(err);
  }
};
