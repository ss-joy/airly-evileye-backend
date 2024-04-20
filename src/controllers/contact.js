const Contact = require("../models/contact");

exports.contact = async (req, res, next) => {
  const { name, email, phone, message } = req.body;

  const contact = new Contact({
    name,
    email,
    phone,
    message,
    createdBy: req.user._id,
  });

  try {
    const msg = {
      to: "admin@therapynotewriter.com", // Change to your recipient
      from: "admin@therapynotewriter.com", // Change to your verified sender
      subject: "Contact Form",

      html: `<div style="font-family: Helvetica,Arial,sans-serif;min-width:1000px;overflow:auto;line-height:2">
                <div style="margin:50px auto;width:70%;padding:20px 0">
                  <div style="border-bottom:1px solid #eee">
                    <a href="" style="font-size:1.4em;color: #3052B5;text-decoration:none;font-weight:600">Therapy Note Writer</a>
                  </div>
                  <p style="font-size:1.1em">Email: ${email}</p>
                  <p style="font-size:1.1em">Name: ${name}</p>
                  <p>Phone: ${phone} </p>
                  <p>${message}</p>
                  <hr style="border:none;border-top:1px solid #eee" />
                  <div style="float:right;padding:8px 0;color:#aaa;font-size:0.8em;line-height:1;font-weight:300">
                    <p>Therapy Note Writer</p>
                    <p>1600 Amphitheatre Parkway</p>
                    <p>California</p>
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

    await contact.save((error, contact) => {
      if (error) return res.status(400).json({ error });
      if (contact) {
        res.status(201).json({ contact, success: true, message: "Success" });
      }
    });
  } catch (err) {
    next(err);
  }
};
