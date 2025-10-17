const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_NUMBER;
const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;

const twilio = require("twilio");
const client = new twilio(accountSid, authToken);

exports.sendMessage = async (userNumber, message) => {
  try {
    await client.messages.create({
      body: message,
      to: `+${userNumber}`,
      from: twilioNumber,
      messagingServiceSid: messagingServiceSid,
    });
  } catch (err) {
    return err.message;
    console.log("Twiolio Error: ", err.message);
  }
};

// exports.sendMessage = async (userNumber, message) => {
//   try {
//     const response = await client.messages.create({
//       body: message,
//       to: `+${userNumber}`,
//       from: twilioNumber,
//       messagingServiceSid: messagingServiceSid || undefined, // only include if set
//     });

//     console.log("✅ Message sent:", response.sid);
//     return response;
//   } catch (err) {
//     console.error("❌ Twilio Error:", err.message);
//     return err.message;
//   }
// };
