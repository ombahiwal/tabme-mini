const express = require('express');
const router = express.Router();
// const jwtu = require('../web_token/jwt_process');
// const url = 'mongodb://localhost:27017/tabme-test';
// const url = "mongodb+srv://tabme-test:tabme@cluster0.7so8c.mongodb.net/tabme-test?retryWrites=true&w=majority";
// try{
//   const connect = mongoose.connect(url, { useNewUrlParser: true, useUnifiedTopology: true, 'useCreateIndex': true });
// }catch(e){
//   console.log("Could not connect MongoDB server at : ", url);
//   exit();
// }

const removeEmptyOrNull = (obj) => {
    Object.keys(obj).forEach(k =>
      (obj[k] && typeof obj[k] === 'object') && removeEmptyOrNull(obj[k]) ||
      (!obj[k] && obj[k] !== undefined) && delete obj[k]);
    return obj;
  };

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFromNumber = process.env.TWILIO_TEST_FROM_NUMBER || '+15005550006';
  const twilioToNumber = process.env.TWILIO_TEST_TO_NUMBER || '+15005550006';
  const twilioConfigured = Boolean(accountSid && authToken);
  const client = twilioConfigured ? require('twilio')(accountSid, authToken) : null;
  

router.post('/sms/send', async (req, res, next) => {
    console.log('Twilio Test');
    if (!client) {
      return res.status(503).json({
        success: false,
        message: 'Twilio credentials are not configured. Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN.'
      });
    }

    try {
      const message = await client.messages.create({
        body: `Hi there! This is an automated test message from Twilio`,
        from: twilioFromNumber,
        to: twilioToNumber
      });
      console.log(message.sid);
      res.json({ success: true, sid: message.sid });
    } catch (error) {
      console.error('Failed to send Twilio test message', error);
      res.status(500).json({ success: false, message: 'Unable to send Twilio message' });
    }
});

module.exports = router