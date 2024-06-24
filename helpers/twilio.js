const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const twilioNumber = process.env.TWILIO_NUMBER;

const twilio = require('twilio');
const client = new twilio(accountSid, authToken);

exports.sendMessage = async (userNumber, message) => {
    try {
        console.log("Message sent", `${message}`);
        await client.messages.create({
            body: message,
            to: `+${userNumber}`,
            // from: twilioNumber,
            messagingServiceSid: 'MGb79a83d019ef7e2fddddf2d3b891cd43',
        });
    } catch (err) {
        // console.log(err.message);
        return err.message;
    }
};
