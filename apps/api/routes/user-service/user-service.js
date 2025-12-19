//mongod --dbpath data --bind_ip 127.0.0.1
const mongoose = require('mongoose');
const express = require('express');
const router = express.Router();
var cors = require ('cors');
router.use(cors());
const nodemailer = require('nodemailer');
// var QRCode = require('qrcode');
var path = require('path');
const jwt = require('jsonwebtoken');
// const cookieParser = require('cookie-parser');
// const session = require('express-session');
const crypt = require('./internal_modules/crypt');
// var app = express();
const secret = "tabme secret";

// Connect to MongoDB

// // const url = 'mongodb://localhost:27017/tabme-test';
// const url = "mongodb+srv://tabme-test:tabme@cluster0.7so8c.mongodb.net/tabme-test?retryWrites=true&w=majority";
// try{
//   const connect = mongoose.connect(url, { useNewUrlParser: true, useUnifiedTopology: true, 'useCreateIndex': true, 'useFindAndModify':false});
// }catch(e){
//   console.log("Could not connect MongoDB server at : ", url);
//   exit();
// }

// Add Token Authentication Later
// const withAuth = require('./tokenmiddleware');
// Verify Tokens
// app.get('/secret', withAuth, (req, res) =>{
//   res.send('Token Verified');
  
// });

// Express config
// app.use(express.json());
// app.use(express.urlencoded({ extended: false }));
// app.use(cookieParser());
// app.use(session(
//   {secret: "tabme secret",
//    resave: true,
//    saveUninitialized: true}));

// Models 
    const Users = require('../../models/user');
    // const Dishes = require('../../models/dishes');
    // const Menu = require('../../models/menu');
    const Gastro = require('../../models/gastro');
    const QR = require('../../models/qr');
    // const Order = require('../../models/order');
    // const Payment = require('../../models/payment');
    const VCode = require('../../models/vcode');

// // Pages and routing 

// var cors = require ('cors');
// app.use(cors());

// Auth JWT
async function authCheck(token, email){
  console.log("Authori : ", token);
  try {
    const decoded = jwt.verify(token, secret);
    const userfromdb = await Users.findOne({ email: decoded.email }).exec();
    if (userfromdb && userfromdb.email === decoded.email && (!email || decoded.email === email)) {
      return { response: "User Token Verified", valid: true, userfromdb };
    }
    return { response: "User Token Invalid", valid: false };
  } catch (err) {
    console.log("Errors :", err);
    return { response: "User Token Invalid", valid: false };
  }
}



// Update User Info     

const removeEmptyOrNull = (obj) => {
      Object.keys(obj).forEach(k =>
        (obj[k]  && typeof obj[k] === 'object') && removeEmptyOrNull(obj[k]) ||
        (!obj[k] && obj[k] !== undefined) && delete obj[k]
      );
      return obj;
    };


router.post('/user/update', async function(req, res){
      console.log("User Request : UPDATE INFO");
      console.log(req.body);   
      var user_update = removeEmptyOrNull(req.body);
      delete user_update.email;
      // console.log({user:removeEmptyOrNull(req.body)});
      try{  
        const user = await Users.findOneAndUpdate(
          {_id:user_update._id},
          user_update,
          {new:true}
        ).lean();
        if(user){
          console.log('User Updated!');
          delete user.password;
          return res.status(200).json({msg:"User Info Updated!", success:true, user:{...user, password:""}});
        }else{
          console.log('User NOT Updated!');
          return res.status(200).json({msg:"Not Updated!", success:false, user:null});
        }
      }catch(e){
        console.log(e);
        return res.status(200).json({msg:"Some Error Occured", success:false, user:null});
      }
    });
    

router.post('/gastro/update', async function(req, res){
  console.log("Restaurant Request : UPDATE INFO");
  console.log(req.body);    
  console.log({gastro:removeEmptyOrNull(req.body)});

  
  try {
    const gastro = await Gastro.findOneAndUpdate(
      {_id:req.body._id},
      removeEmptyOrNull(req.body),
      {new:true}
    ).lean();
    if(gastro){
      console.log("Restaurant Request : UPDATE INFO - SUCCESS");
      res.sendFile(path.join(__dirname + '/public/pages/updated.html'));
    }else{
      return res.status(200).json({msg:"Not Updated!", success:false});
    }
  } catch (err) {
    console.log(err);
    return res.status(200).json({msg:"Not Updated!", success:false});
  }
});

// Update Profile Information Async
router.post('/gastro/update/async', async function(req, res){
  // Object - updates{} and _id:(restaurant id)
  console.log("Restaurant Request : UPDATE INFO AYNC");
  console.log(req.body.updates);    
  console.log({gastro:removeEmptyOrNull(req.body.updates)});

  
  try {
    const gastro = await Gastro.findOneAndUpdate(
      {_id:req.body._id},
      removeEmptyOrNull(req.body.updates),
      {new:true}
    ).lean();
    if(gastro){
      console.log("Restaurant Request : UPDATE INFO ASYNC- SUCCESS", gastro);
      gastro.password = "";
      res.status(200).json({success:true, msg:"Updated!", restaurant:gastro});
    }else{
      return res.status(200).json({msg:"Not Updated!", success:false});
    }
  } catch (err) {
    console.log(err);
    return res.status(200).json({msg:"Not Updated!", success:false});
  }
});


// Update Profile Information Async
router.post('/gastro/update/info', async function(req, res){
  // Object - updates{} and _id:(restaurant id)
  console.log("Restaurant Request : UPDATE INFO Object");
  console.log(req.body.updates);    
  console.log({gastro:removeEmptyOrNull(req.body.updates)});

  
  try {
    const gastro = await Gastro.findOneAndUpdate(
      {_id:req.body._id},
      removeEmptyOrNull(req.body.updates),
      {new:true}
    ).lean();
    if(gastro){
      console.log("Restaurant Request : UPDATE INFO Object- SUCCESS", gastro);
      gastro.password = "";
      res.status(200).json({success:true, msg:"Updated!", restaurant:gastro});
    }else{
      return res.status(200).json({msg:"Not Updated!", success:false});
    }
  } catch (err) {
    console.log(err);
    return res.status(200).json({msg:"Not Updated!", success:false});
  }
});



// Update Gastro Alias

async function checkAliasAvailable(request){
  try {
    const gastro = await Gastro.findOne({_id:request.gastro}).exec();
    if(gastro){
      console.log(gastro);
    }
  } catch (err) {
    console.log(err);
  }
}

router.post('/gastro/update/qr/alias', async function(req, res){
  console.log('RESTAURANT REQUEST - UPDATE QR ALIAS');
  try {
    const existingAlias = await Gastro.findOne({alias:req.body.alias}).exec();
    if(existingAlias){
      console.log("Found", existingAlias);
      if(req.body.gastro === existingAlias._id.toString()){
        return res.status(200).json({msg:'Entered Alias is Same!', success:false});
      }
      return res.status(200).json({msg:'Alias Not Available!', success:false});
    }

    const gastro = await Gastro.findOneAndUpdate(
      {_id:req.body.gastro},
      {alias:req.body.alias},
      {new:true}
    ).exec();

    if(!gastro){
      return res.status(200).json({msg:'Alias Not Updated!', success:false});
    }

    try {
      await QR.updateMany(
        {gastro:req.body.gastro},
        {alias:"", gastro:"", gastro_url:req.body.gastro}
      ).exec();
      return res.status(200).json({msg:'New Alias Updated!, Old QRs Removed', success:true});
    } catch (err) {
      console.log(err);
      return res.status(200).json({msg:'New Alias Updated!, Old QRs not Removed', success:true});
    }
  } catch (err) {
    console.log(err);
    return res.status(200).json({msg:'Alias Not Updated!', success:false});
  }
});


// router.post('/')

// Insert User info to DB
router.post('/ruser', async function(request, res){
  // console.log(request.body.user.email);

  // Check if already  exists
  try {
    const user = await Users.findOne({email:request.body.user.email}).exec();

    // Log the request on terminal
    var new_user_body = request.body.user;
    console.log(new_user_body);

    if(user != null){
      console.log(user);
      return res.status(200).json({response: "User Already Exists!", exists:true, created:false});
    }

    new_user_body.password = crypt.encrypt(new_user_body.password);
    const newUser  = await Users.create(new_user_body);
    if(newUser){
      var mail_data = {
        to:new_user_body.email,
        subject: "Your Tabme Account has been Created!",
        html:`<body>
        <img src="${process.env.CDN_URL}/public_assets/tabme-logo-proto-small.png" />
        <hr/>
        <br/><p>
        Dear ${new_user_body.fname}, 
        <br/>
        <b>Congratulations!, Welcome Aboard!</b><br/> Thank You for choosing tabme.<br/>
        <br/>
        Your Account with "tabme." has been created with email - ${new_user_body.email}.
        <br/>
        Please <a href="${process.env.APP_URL}">Login</a> to verify your account.
        </p>
        <hr/>
        Regards, 
        <br/>
        Team tabme.
        </body>
        `
      }
      
      sendMail(mail_data);
      return res.status(200).json({response: "Registered Successfully, Welcome Aboard!", exists:false, created:true})
    }
    return res.status(200).json({response: "Could Not Register.", exists:false, created:false});
  } catch (err) {
    return res.status(500).send(err);
  }
});


router.post('/checktoken', async (req, res)=>{
  const token = req.headers.authorization;
  console.log("Authori : ", token);
  try {
    const decoded = jwt.verify(token, secret);
    const userfromdb = await Users.findOne({email:req.body.email}).exec();
    if(userfromdb && userfromdb.email === decoded.email && decoded.email === req.body.email){
      return res.status(200).json({response:"User Token Verified", valid:true}); 
    }
    return res.status(200).json({response:"User Token Invalid", valid:false});
  } catch (err) {
    console.log("Errors :", err);
    if(err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError'){
      return res.sendStatus(403);
    }
    return res.status(500).send(err);
  }
});



// Login User to App with CreateJWT
router.post('/loginuser', async function(request, res){
  // console.log(request.body.user.email);

  // Check if user exists
  try {
    const user = await Users.findOne({email:request.body.user.email}).exec();

    // Log the request on terminal
    var user_body = request.body.user;
    console.log(user_body);

    if(user == null){
      return res.status(200).json({response: "User Does Not Exist", exists:false, login:false});
    }

    if(user_body.password === crypt.decrypt(user.password)){
      console.log("cookie", request.cookies);
      const payload = {email: user_body.email};
      console.log(payload)
      const token = jwt.sign(payload, secret, {
        expiresIn: '24h'
      });
      console.log("Token-", token);
      res.cookie('token', token, { httpOnly: true });
      res.cookie('user2', 'test', {path:'/'});
      const userData = user.toObject();
      delete userData.password;
      console.log("pass correct");
      if(request.session.login){
        console.log("Session correct");
        var data = request.session.data;
        return res.status(200).json({response: "User Already LoggedIn in a Window", login:true, exists:true, data});
      }
      console.log("Session incorrect");
      request.session.data = userData;
      request.session.login = true;
      console.log("User correct");
      return res.status(200).json({response: "Credentials Valid! - Logged In.", login:true, exists:true, data:{user:userData}, token:token});
    }
    return res.status(200).json({response: "Credentials Invalid! - Please Try Again!", login:false, exists:null});
  } catch (err) {
    return res.status(500).send(err);
  }
});

// Logout User from App and destroy Session
router.post('/logoutuser', async function(request, res){
  // console.log(request.body.user.email);
  try{
    const user = await Users.findOne({email:request.body.user.email}).exec();

    var user_body = request.body.user;
    console.log(user_body);

    if(user == null){
      return res.status(200).json({response: "User Does Not Exist", exists:false});
    }

    if(user_body.email == user.email){
      if(request.session.login){
        console.log(request.session.data);
        request.session.destroy();
        return res.status(200).json({response: "User Logged Out!", login:false, exists:true});
      }
      return res.status(200).json({response: "User Already LoggedOut ", login:false, exists:true});
    }
    return res.status(200).json({response: "User Credentials InValid!", login:false, exists:null});
  }catch(e){
    console.log(e);
    return res.status(200).json({response: "Some Error Occured!", login:false, exists:null});
  }
});


// Insert Gastro info to DB
router.post('/rgastro', async function(request, res){
  console.log(request.body.gastro.name);

  // Check if already  exists
  try {
    const gastro = await Gastro.findOne({email:request.body.gastro.email}).exec();

    var new_gastro_body = request.body.gastro;
    console.log(new_gastro_body);

    if(gastro != null){
      console.log(gastro);
      return res.status(200).json({response: "Gastro Already Exists!", exists:true, created:false});
    }

    new_gastro_body.password = crypt.encrypt(new_gastro_body.password);
    const newGastro  = await Gastro.create(new_gastro_body);
    if(newGastro){
      var mail_data = {
        to:new_gastro_body.email,
        subject: "Your Tabme Account has been Created!",
        html:`<body>
        <img src="${process.env.APP_URL}/public_assets/tabme-logo-proto-small.png" />
        <hr/>
        <br/><p>
        Dear ${new_gastro_body.fname}, 
        <br/>
        <b>Congratulations! Welcome Aboard!</b><br/> Thank You for choosing tabme.<br/>
        <br/>
        Your Account for <b>${new_gastro_body.rname}</b> has been created with email - ${new_gastro_body.email}.
        <br/>
        Please <a href="${process.env.RESTAURANT_APP_URL}">Login</a> to verify your account.
        </p>
        <hr/>
        Regards, 
        <br/>
        Team tabme.
        </body>
        `
      }
      
      sendMail(mail_data);
      try{
        await QR.create({
          gastro:newGastro._id,
          alias:"",
          table_number:"0",
          gastro_url:""
        })
      }catch(e){
        console.log(e);
      }
     
      return res.status(200).json({response: "New Gastro Created!", created:true, email: newGastro.email})
    }
    return res.status(200).json({response: "Could Not Register.", exists:false, created:false});
  } catch (err) {
    return res.status(500).send(err);
  }
});

// Change Merchant, Restaurant Password to dashboard 
router.post('/update/pass', async function(request, res){
  console.log(request.body);
  // Check if user exists
  try {
    const gastro = await Gastro.findOne({_id:request.body['data'].r_id}).exec();

    var gastro_body = request.body.data;

    if(gastro == null){
      return res.status(200).json({response: "Profile Does Not Exist", exists:false, success:false});
    }

    if(gastro_body.old_password == crypt.decrypt(gastro.password)){
      var update_pass_params = {password:crypt.encrypt(gastro_body.new_password2)}
      if(gastro_body.new_password2 === gastro_body.new_password1){
        try{  
          const restaurant = await Gastro.findOneAndUpdate({_id:gastro_body.r_id}, update_pass_params, {new:true}).exec();
          if(restaurant){
            console.log('Restaurant Password Updated!', gastro_body.r_id);
            var mail_data = {
              to:restaurant.email,
              subject: "Tabme Account Alert- Password Changed!",
              html:`<body>
              <img src="${process.env.CDN_URL}/public_assets/tabme-logo-proto-small.png" />
              <hr/>
              <br/><p><b></b><br/> Your login password for tabme dashboard has been changed. If not done by you, please contact <a href="mailto:info@tabme.info">info@tabme.info<a/><br/></p>
              <hr/>
              </body>
              `
            }
            sendMail(mail_data);
            return res.status(200).json({response: "Password Changed Successfully!",  exists:true, data:{gastro}, success:true});       
          }
          return res.status(200).json({msg:"Not Updated!", success:false, user:null});
        }catch(e){
          console.log(e);
          return res.status(200).json({msg:"Some Error Occured", success:false, user:null});
        }
      }
      return res.status(200).json({response: "New Passwords Does not Match!", exists:null, success:false});
    }
    return res.status(200).json({response: "Invalid Password!", exists:null, success:false});
  } catch (err) {
    return res.status(500).send(err);
  }
});



// Login Gatro to App 
router.post('/logingastro', async function(request, res){

  try {
    const gastro = await Gastro.findOne({email:request.body.gastro.email.toLowerCase()}).exec();

    var gastro_body = request.body.gastro;

    if(gastro == null){
      return res.status(200).json({response: "Gastro Does Not Exist", exists:false});
    }

    if(gastro_body.password == crypt.decrypt(gastro.password)){
      const gastroData = gastro.toObject();
      delete gastroData.password;

      if(request.session.login){
        var data = request.session.data;
        if(data && data.password){
          delete data.password;
        }
        return res.status(200).json({response: "Gastro Already LoggedIn ", login:true, exists:true, data});
      }
      request.session.data = gastroData;
      request.session.login = true;

      const payload = {email: gastro_body.email};
      const token = jwt.sign(payload, secret, {
        expiresIn: '24h'
      });
      gastroData.password = "";
      return res.status(200).json({response: "Gastro Credentials Valid! - LoggedIn", login:true, exists:true, data:{gastro:gastroData, token:token}});
    }
    return res.status(200).json({response: "Gastro Credentials InValid!", login:false, exists:null});
  } catch (err) {
    return res.status(500).send(err);
  }
});


// Logout Gastro from App and destroy Session
router.post('/logoutgastro', async function(request, res){
  // console.log(request.body.user.email);

  // Check if user exists
  try {
    const gastro = await Gastro.findOne({email:request.body.gastro.email}).exec();

    var gastro_body = request.body.gastro;

    if(gastro == null){
      return res.status(200).json({response: "Gastro Does Not Exist", exists:false});
    }

    if(gastro_body.email == gastro.email){
      if(request.session.login){
        request.session.destroy();
        return res.status(200).json({response: "Gastro Logged Out!", login:false, exists:true});
      }
      return res.status(200).json({response: "Gastro Already LoggedOut ", login:false, exists:true});
    }
    return res.status(200).json({response: "Gastro Credentials InValid!", login:false, exists:false});
  } catch (err) {
    return res.status(500).send(err);
  }
});


/* API for Menu Creation

 - Menu Creation
 - Menu Sub-Categories
 - Dishes
    - Uniqueness of Dishes all across
 - Suggestion : Create a Dynamic Form for Menu Creation 
      and render the form once into a one big JSON, which will represent the Menu
      Menu 
        - Sub-Menu (Starter, Lunch, Breakfast Etc)
        - Dishes - add or remove - dish name, ca
        - Options in Dishes - (half handi, full handi)
*/

async function sendMail(data){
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
let mailOptions = {
  from: mailerConfig.auth.user,
  to: data.to,
  subject: data.subject,
  html: data.html
};
transporter.sendMail(mailOptions, function (error) {
  if (error) {
      // console.log('error:', error);
  } else {
      // console.log('EMAIL : SENT - ', data.to);
  }
});
}


// VCode  - req - id(gastro or user), email
// Create  
var ObjectId = mongoose.Types.ObjectId;

router.post('/vcode/send', async (req, res)=>{
  try {
    const existingCode = await VCode.findOne({user_id:req.body.id}).exec();
    if(existingCode){
      var mail_data = {
        to:req.body.email,
        subject: "Tabme Verification Code. - "+existingCode.vcode,
        html:`<body>
        <img src="${process.env.CDN_URL}/public_assets/tabme-logo-proto-small.png" />
        <hr/>
        <br/><p><b>${existingCode.vcode}, </b><br/> Your Six Digit User Verification Code for tabme. <br/></p>
        <hr/>
        </body>
        `
      }
      sendMail(mail_data);
      return res.status(200).json({success:true, msg:"Verfication Code sent"});
    }

    var random_code_6 = Math.floor(100000 + Math.random() * 900000);
    var newVCode = new Object({});
    newVCode.user_id = req.body.id;
    newVCode.vcode = random_code_6;
    await VCode.create(newVCode);
    var mail_data = {
      to:req.body.email,
      subject: "Tabme Verification Code. - "+random_code_6,
      html:`<body>
      <img src="${process.env.CDN_URL}/public_assets/tabme-logo-proto-small.png" />
      <hr/>
      <br/><p><b>${random_code_6}, </b><br/> Your Six Digit User Verification Code for Corona List. <br/></p>
      <hr/>
      </body>
      `
    }
    sendMail(mail_data);
    return res.status(200).json({success:true, msg:"Verfication Code sent"});
  } catch (err) {
    console.log(err);
    return res.status(200).json({success:false});
  }
});

router.post('/vcode/check', async (req, res)=>{
  try {
    const vcode = await VCode.findOne({$or:[{user_id:req.body.id}, {vcode:req.body.vcode}]}).exec();
    if(vcode && vcode.vcode === req.body.vcode){
      return res.status(200).json({success:true, msg:"Verification Code Valid!", vcode_id:vcode._id});
    }
    return res.status(200).json({success:false, msg:"Verification Code Invalid!"});
  } catch (err) {
    console.log(err);
    return res.status(200).json({success:false, msg:"Some Error Occured!"});
  }
});

 
router.get('/', (req, res) => {
  res.send('Hello World!, from tabme.! API - USER SEVICE')
});

module.exports = router;
// app.listen(8002, function () {
//   console.log('User Service listening on port 8002!');
//  });