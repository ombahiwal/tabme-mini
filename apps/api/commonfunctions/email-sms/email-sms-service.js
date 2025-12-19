// Code for sending Email and SMS Notifications
// SEND EMAIL
const nodemailer = require('nodemailer');
const EmailTemplates = require('./email-templates');
const { SNSClient, PublishCommand, SetSMSAttributesCommand } = require('@aws-sdk/client-sns');
const WinOrderHelper  = require('./TabmeWinOrder');

const smsEnabled = String(process.env.FEATURE_SMS || 'false').toLowerCase() === 'true';
let snsClient = null;

if (smsEnabled) {
  const region = process.env.AWS_REGION || 'eu-central-1';
  snsClient = new SNSClient({
    region,
    credentials:
      process.env.AWS_AKI && process.env.AWS_SAK
        ? {
            accessKeyId: process.env.AWS_AKI,
            secretAccessKey: process.env.AWS_SAK
          }
        : undefined
  });
} else {
  console.log('[sms] AWS SNS disabled for local development');
}


function formatPhoneNumber(num, country){
  return num;
}

async function sendSMSRestaurant(params){
  if (!smsEnabled || !snsClient) {
    console.log('[sms] Restaurant SMS skipped', params);
    return;
  }
  try {
    await snsClient.send(new PublishCommand(params));
    console.log('Restaurant SMS SENT');
  } catch (err) {
    console.log('[sms] Restaurant SMS failed', err);
  }
}


async function sendSMSUser(params){
  /*
    Message: 'Hello from tabme Server!',
    MessageStructure: 'string',
    PhoneNumber: '+919373130909',
  */
  if (!smsEnabled || !snsClient) {
    console.log('[sms] User SMS skipped', params);
    return;
  }

  console.log(params);
  
  try {
    await snsClient.send(new SetSMSAttributesCommand({ attributes: { DefaultSMSType: 'Transactional' } }));
    await snsClient.send(new PublishCommand(params));
    console.log('SMS SENT');
  } catch (err) {
    console.log('[sms] SMS failed', err);
  }

}

async function sendEmail(data){
        let locale = 'en-us';
        let mail_body = "";
        // dont send for served
        if(data.update_params.status === 'Served'){
          return
        }
        if(data.gastro.country === 'Germany'){
          locale = 'de-de';
          if(data.update_params.status === 'Received' ){
            mail_body = `Danke für deine tabme-Bestellung ${String(data.order._id).slice(18, 24).toUpperCase()}. Das ${data.order.rname} hat sie erhalten und wird sie sobald wie möglich bearbeiten.`;
          }else if(data.update_params.status === 'Preparing'){
            mail_body = `Deine tabme-Bestellung ${data.order.rname} wird nun bearbeitet.`;
          }else if(data.update_params.status === 'Completed'){
            mail_body = 'Danke, dass Sie tabme verwenden. Ihr Bestellung ist abgeschlossen.'
          }else if(data.update_params.status === 'Cancelled'){
            mail_body = 'Die Bestellung wurde vom Restaurant aufgrund eines Problems storniert. Alle Online-Zahlungen werden innerhalb von 7 Werktagen zurückerstattet. Wenden Sie sich bei Problemen mit der Bestellung an das Restaurant oder den tabme-Support.'
          }
        }else{
          if(data.update_params.status === 'Served' || data.update_params.status === 'Preparing'){
            return
          }
        }
        
        let mail_template = EmailTemplates.orderMailTemplate({order:data.order, body:mail_body, update_params:data.update_params, locale, metadata:{}});
        let mailerConfig = {    
          host: "smtpout.secureserver.net",  
          secure: true,
          secureConnection: false,
          port: 465,
          debug:true,
          auth: {
              user: process.env.TABME_EMAIL,
              pass: process.env.TABME_EMAIL_PASS
          }
      };
      let transporter = nodemailer.createTransport(mailerConfig);

      // Stage the Email
      let mailOptions = {
        from: mailerConfig.auth.user,
        to:data.order.user.email,
        subject:mail_template.subject,
        html:mail_template.html
      };

      transporter.sendMail(mailOptions, function (error) {
        if (error) {
            console.log('error:', error);
        }else{
            console.log('EMAIL : SENT - ', mailOptions.to);
        }
      });
}




async function sendMailPaymentLite(data){

    let mail_template = EmailTemplates.paymentSuccessMailTemplate({body:data.body, payment_lite:data.payment_lite});
    let mailerConfig = {    
      host: "smtpout.secureserver.net",  
      secure: true,
      secureConnection: false,
      port: 465,
      debug:true,
      auth: {
          user: process.env.TABME_EMAIL,
          pass: process.env.TABME_EMAIL_PASS
      }
  };
  let transporter = nodemailer.createTransport(mailerConfig);

  // Stage the Email
  let mailOptions = {
    from: mailerConfig.auth.user,
    to:data.payment_lite.user.email,
    subject:mail_template.subject,
    html:mail_template.html
  };

  transporter.sendMail(mailOptions, function (error) {
    if (error) {
        console.log('error:', error);
    }else{
        console.log('EMAIL : SENT - ', mailOptions.to);
    }
  });

}

// Winorder JSON/XML notification
async function sendMailWinOrder(data){
  console.log("Winorder Email")
  let mailerConfig = {    
    host: "smtpout.secureserver.net",  
    secure: true,
    secureConnection: false,
    port: 465,
    debug:true,
    auth: {
        user: process.env.TABME_EMAIL,
        pass: process.env.TABME_EMAIL_PASS
    }
};
    let transporter = nodemailer.createTransport(mailerConfig);

    // Stage the Email
    // var tablenum = data.order.tablenum;
    let mailOptions = {
      from: mailerConfig.auth.user,
      to:data.gastro.info['winorder'],
      subject:String(data.order._id).slice(18, 24).toUpperCase()+" - Tabme WinOrder",
      html:"WinOrder Attachment.",
      attachments:[{
        filename: data.order._id+'.json',
        content: JSON.stringify(WinOrderHelper.TabmeToWinOrder(data.order)),
        contentType: 'application/json'
      }]
    }; 

    transporter.sendMail(mailOptions, function (error) {
      if (error) {
          console.log('error:', error);
      }else{
          console.log('EMAIL : SENT - ', mailOptions.to);
      }
    });

}

// Sends Email and SMS
async function sendMailOrderUpdate(data){

    // SMS
      // sendSMSUser({
      //   Message: `${data.update_params.status} : Ihr Tabme Auftrag #${String(data.order._id).slice(18, 24).toUpperCase()} für ${data.order.cart.currency} ${data.order.cart.totalCost.toFixed(2)} am ${data.order.rname}. verfolgen : https://app.tabme.io/order/${data.order._id}`,
      //   MessageStructure: 'string',
      //   PhoneNumber: formatPhoneNumber(data.order.user.phone, data.gastro.country),
      // });
  
    // Email
     sendEmail(data);
     var data2 = new Object(data);
     // Notify Orders to lorenz
     
     if(data.update_params.status === 'Received'){
      data2.order.user.email = "lorenz@tabme.info";
      // data2.order.user.email = data.gastro.info['winorder'];
      sendEmail(data2);
      // Winorder Email Integration first notification
      // console.log(data.winorder, data.gastro.info, data.gastro.info['winorder'])
      if(data.gastro.info['winorder']){
        sendMailWinOrder(data);
      }
      //  sendSMSRestaurant({
      //    Message:`Sie haben einen neuen Tabme Auftrag erhalten!\nBestell-ID : #${String(data.order._id).slice(18,24).toUpperCase()}\nBestellpreis : ${data.order.cart.currency} ${data.order.cart.totalCost.toFixed(2)}\nNr.Artikel : ${data.order.cart.itemCount}\nbitte prüfen Sie das Dashboard.`,
      //    MessageStructure: 'string',
      //    PhoneNumber:data.gastro.phone
      //  })
     }
}

module.exports = {
  sendMailOrderUpdate:sendMailOrderUpdate,
  sendMailPaymentLite:sendMailPaymentLite,
  sendMailWinOrder:sendMailWinOrder
}