//mongod --dbpath data --bind_ip 127.0.0.1
const mongoose = require('mongoose');
const express = require('express');
const axios = require('axios');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
const addmenuRouter = require('./routes/addMenu');
const router = express.Router();

const secret = process.env.TABME_SECRET;
const {
  shouldUseS3,
  storeFileFromPath,
  storeBuffer,
  publicPathForKey
} = require('../../utils/storage');
// Create Invoice PDF
const { createInvoice } = require("./functions/createInvoicePDF.js");

// Create CSV
const Papa = require('papaparse');
// Mailer
// const nodemailer = require('nodemailer');
const MessageNotifications = require('../../commonfunctions/email-sms/email-sms-service');
const TGNotifications = require('../../commonfunctions/telegram/TGOrderNotification');

  // Models 
    const Users = require('../../models/user');
    // const Dishes = require('../../models/dishes');
    const Menu = require('../../models/menu');
    const Gastro = require('../../models/gastro');
    const QR = require('../../models/qr');
    const Order = require('../../models/order');
    // const Payment = require('../../models/payment');
    // const VCode = require('../../models/vcode');
// // Pages and routing 

var cors = require ('cors');
router.use(cors());



// Auth
const removeEmptyOrNull = (obj) => {
  Object.keys(obj).forEach(k =>
    (obj[k] && typeof obj[k] === 'object') && removeEmptyOrNull(obj[k]) ||
    (!obj[k] && obj[k] !== undefined) && delete obj[k]
  );
  return obj;
};

// Auth JWT
function authCheck(token){

  console.log("Authori : ", token);
  var decoded = jwt.verify(token, secret, (err, user) => {
  console.log("Errors :", err);
  if (err) return res.json({valid:false}).sendStatus(403);
  Users.findOne( {email:user.email},(err2, userfromdb)=> {
    // Error call back - server error
    if (err) return false;
    if(userfromdb!==null){
      if(userfromdb.email === user.email && user.email === req.body.email){
        // User is valid.
        return true; 
      }else{
        // User is not valid or Malicious Token.
        return false;
      }
    }else{
      // User is not valid or Malicious Token.
      return false;
    }
  });

  });
}

function   symbolCode(code){
  var currentSymbol = "X";
      switch(code){
          case "EUR":
          currentSymbol = '€';
          break;

          case "INR":
          currentSymbol = '₹';
          break;

          case "GBP":
          currentSymbol = '£';
          break;

          case "JPY":
          currentSymbol = '¥';
          break;

          case "USD":
          currentSymbol = '$';
          break;
      }

  return currentSymbol;
}



function sendOrderUpdate(data){
  
  var order_notification_data = {
    update_params: data.update_params,
    order:data.order,
    gastro:null
  };  

   Gastro.findOne({_id:data.order.gastro_id}, (err2, gastro)=>{
        if(err2){
          return res.status(200).json({success:false});
        }
        // console.log(gastro);
        if(gastro){

          gastro.password = "";
          gastro.bank_code = "";
          gastro.bank_beneficiary = "";
          gastro.bank_account_number = gastro.bank_account_number !== 'NA';
          // Send SMS and Email from here
          // gastro = restaurant
          order_notification_data.gastro = gastro;
          order_notification_data.winorder = gastro.info.winorder;
          MessageNotifications.sendMailOrderUpdate(order_notification_data);
          // Telegram notification
          try{
            if(order_notification_data.update_params.status === 'Received')
                TGNotifications.sendTGOrderNotification(data.order, gastro.info.telegram_chat_id ? gastro.info.telegram_chat_id : 1497346029, order_id=data.order_id)
          }catch(e){
            console.log('ERROR at TG', e)
          }
        } 
      });
}

// Create Invoice from order obj

function createInvoiceAndUpload(order){
// console.log('ORDER UPDATE child REQUEST : CREATE RECEIPT', order);
function format_name_uscore(name){
  return name.split('_')[0];
}
  const txt_options = (options, flag=true)=>{
    // var strarr = []
    var str = "";
   
    options.map((opt)=>{
      if(opt.values.length >0){
        str = str + format_name_uscore(opt.title)+ ": " ; 
        opt.values.map((val)=>{
          str = str+val.value+". ";
        });
        str += "\n";
      }
      });
      if(options.length === 0 && flag){
        return "-"
      }
    return str
  }
  var shippingInfo;
  if(order.user.guest){
    shippingInfo = {
      name: order.user.fname + " " + order.user.lname,
      address: "Guest",
      country:"",
      postal_code:"",
      state:"",
      city:"",
      phone:order.user.phone,
      email:order.user.email
    }
  }else{
    shippingInfo = {
      name: order.user.fname + " " + order.user.lname,
      address : order.user.address,
      country : order.user.country,
      state : order.user.region,
      city : "",
      postal_code:order.user.zip,
      phone:order.user.phone,
      email:order.user.email
    }
  }
  var invoice = {
    
    shipping: shippingInfo,
    items: [],
    payment_id:order.paymentInfo,
    subtotal: order.cart.cartTotal.toFixed(2) * 100,
    amount: order.cart.totalCost.toFixed(2) * 100,
    invoice_nr: order._id,
    tax:order.cart.tax.toFixed(2) * 100,
    taxpercent:order.cart.taxpercent,
    promo:order.cart.promo.toFixed(2) * 100,
    discount:order.cart.discountpercent,
    tip: order.cart.tip.toFixed(2) * 100,
    delivery_fee:order.cart.delivery_fee.toFixed(2) * 100,
    order_id:order._id,
    currency:order.cart.currency,
    taxlabel:order.cart.taxlabel,
    status:order.status
  };
  // Make Dish Info
 
  var newObj;
  var txt ="";
  var count_opt=0;
  var options_desc = "";
  order.cart.dishes.map((dish)=>{
      
    // // console.log(dish)
    
    // New Obj
        // // console.log(dish.optionSets);
        
        dish.optionSets.map((optobj)=>{
          count_opt +=1;
          newObj = new Object({});
          options_desc = ""
          if(optobj.optionset.length >0){
              txt = txt_options(optobj.optionset);
              if(txt !== "")
                  options_desc += `${txt}`;
          }
           if(options_desc === ""){
              options_desc = "-";
            }
            newObj.item =  count_opt + '. ' + dish.name;
            newObj.basePrice = dish.basePrice.toFixed(2) * 100;
            newObj.quantity = optobj.option_dish_count;
            newObj.addonPrice = optobj.option_price.toFixed(2) * 100;
            newObj.amount = (newObj.basePrice + newObj.addonPrice) * newObj.quantity;
            newObj.description = options_desc;
            invoice.items.push(newObj);
        });
     
      
      
  });


  
  // console.log('invoice OBJ : ', invoice);
  // Create Invoice
  var invoice_path = `${__dirname}/user_invoices/"+order._id+".pdf`;
  createInvoice(invoice, invoice_path);

  // Upload Invoice - shifted as internal function to createInvoice.
  // uploadFile(invoice_path,"user_invoices/"+order._id+".pdf");

  return
}

// Create order_receipt - 
const uploadFile = async (fileName, key) => {
  try {
    await storeFileFromPath(fileName, key);
    console.log(`Stored file ${key}`);
  } catch (err) {
    console.log('File upload error', err);
    throw err;
  }
};


// File upload handling (uses S3 in prod, disk locally)
const multer = require('multer');

const resolveAssetKey = (req) => {
  const restaurantId = req.headers.restaurant || 'unknown';
  const type = req.headers.type || 'logo';
  switch (type) {
    case 'banner':
      return `user_public_assets/banners/${restaurantId}.png`;
    case 'logo':
      return `user_public_assets/logos/${restaurantId}.png`;
    case 'item_image': {
      const menuId = req.headers.menu_id || 'default';
      const itemId = req.headers.item_id || Date.now();
      return `user_public_assets/menus/${menuId}/items/${itemId}.png`;
    }
    default:
      return `user_public_assets/misc/${restaurantId}-${Date.now()}.png`;
  }
};

const assetKey = (req) => {
  if (!req.generatedAssetKey) {
    req.generatedAssetKey = resolveAssetKey(req);
  }
  return req.generatedAssetKey;
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: Number(process.env.ASSET_UPLOAD_LIMIT_BYTES || 5 * 1024 * 1024)
  }
});

const persistUploadedAsset = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, msg: 'No file uploaded' });
  }

  try {
    const key = assetKey(req);
    const { location } = await storeBuffer(req.file.buffer, key, req.file.mimetype);
    return res.status(200).json({ msg: 'Uploaded!', success: true, location: publicPathForKey(key), storageLocation: location });
  } catch (err) {
    console.error('Asset upload failed', err);
    return res.status(500).json({ success: false, msg: 'Upload failed', error: err.message });
  }
};

router.post('/upload/logo', upload.single('upl'), persistUploadedAsset);
router.post('/upload/banner', upload.single('upl2'), persistUploadedAsset);
router.post('/upload/item_image', upload.single('upl_item_image'), persistUploadedAsset);


// Update Menu with ID 

router.post('/menu/update', async (req, res)=>{
  // request body - menu id, menu obj
  // console.log('MENU UPDATE REQUEST - ', req.body.menu_id);
  try{
  var update_params =  req.body.menu;
  var menu_update_query = await Menu.findOneAndUpdate({_id:req.body.menu_id},update_params, (err, menu)=>{
    if(!err){
      if(menu)
        return res.status(200).json({msg:"Menu Updated!", success:true});
      else
      return res.status(200).json({msg:"Menu Not Updated, Some Error Occured!", success:false});
    }else{
      // console.log(err);
    }

  }).exec().catch(e=>{
    // console.log("Menu Request : Not Found", e);
    return res.status(200).json({msg:"Menu Not Found!", success:false});
  });
 }catch(e){
  // console.log('MENU EDIT FAILED', e);
 } 

});

// Fetch Menu List of a restaurant

router.post('/menu/fetch', async (req, res)=>{

  /* Request Body
    - gastro_id, restaurant_id
   */
  
  // console.log("MENU Request : FETCH RST ALL - ", req.body.restaurant_id);
  try{
    var menus = await Menu.find({owner_id : req.body.restaurant_id}).sort({createdAt: -1}).exec((err, menu)=>{
      // console.log('menus - ', menu);
      if(!err)
      if(menu.length > 0){    
        return res.status(200).json({msg:"Menus Found!", success:true, menus:menu});
      }else{
        return res.status(200).json({msg:"Menus Not Found!", success:false, menus:menu});
      }
    });
  }catch(e){
    // console.log(e)
    // return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
  }

});



// Order Creation Service

/* Function to check Cart Items adn 

-- Get 
  - Cart
  - menu_id
  - restaurant_id
  - dishes
    - dish_id
    - optionIdSets

*/



// fetch open orders of a restaurant

router.post('/order/fetch/open', async (req, res)=>{

  /* Request Body
    - gastro_id, restaurant_id
    - open
   */
  
  // // console.log("Order Request : FETCH OPEN - ", req.body.restaurant_id);
  if(!req.body.filter){
    try{
      var page = req.body.page ? req.body.page : 0;
      var perPage = req.body.perpage ? req.body.perpage : 1000; 
      var orders = await Order.find({$and:[{gastro_id : req.body.restaurant_id}, {open : req.body.open}]}).sort({createdAt: -1}).limit(perPage).skip(perPage * page).exec((err, order)=>{
        if(!err){
          // // console.log("Order Fetched : ", order);
          
          return res.status(200).json({msg:"Orders Found!", success:true, orders:order})

        }else{
          return res.status(200).json({msg:"Orders Not Found!", success:false, order:order});
        }
      });
    }catch(e){// console.log(e)
      return res.status(200).json({msg:"Orders Not Found!", success:false, order:[]});
      // return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
    }
  }else{


    // Filter with time

    try{
      
      // console.log('Order Date Sort - ', req.body.filter.start, req.body.filter.end);
      var orders = await Order.find(
        {$and:[{gastro_id : req.body.restaurant_id}, {open : req.body.open},
          { 'createdAt': {
          $gte: new Date(req.body.filter.start),
          $lt: new Date(req.body.filter.end)
          }}]
      }).sort({createdAt: -1}).exec((err, order)=>{
        if(!err){
          // // console.log("Order Fetched : ", order);
          return res.status(200).json({msg:"Orders Found!", success:true, orders:order})

        }else{
          return res.status(200).json({msg:"Orders Not Found!", success:false, order:order});
        }
      });
      // console.log(orders);
    }catch(e){
      // console.log(e)
      return res.status(200).json({msg:"Orders Not Found!", success:false, order:[]});
      
      // return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
    }
  }


});



// Return Orders
router.post('/order/fetch', (req, res)=>{
  /* Request Body
    - order_id  
   */
  // // console.log("Order Request : FETCH - ", req.body.order_id);
  try{
   var order = Order.findOne({_id:req.body.order_id}).then((order, err)=>{
      if(!err){
        // // console.log("Order Fetched");
        return res.status(200).json({msg:"Order Found!", success:true, order:order});
      }else{
        return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
      }
    }).catch(error =>{
        // // console.log('Some Error Occured : ', error);
        // console.log('Order Request : Not Found!');
        return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
    });
  
  }catch(e){
    // console.log("Some Errrrr : ", e);
    return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
  }
});

// fetch orders of a single user

router.post('/order/fetch/user', async (req, res)=>{

  /* Request Body
    - user_email 
   */
  // console.log("Order Request : FETCH - ", req.body.user_email);
  try{
    var page = req.body.page ? req.body.page : 0;
    var perPage = req.body.perpage ? req.body.perpage : 10;  
    var orders = await Order.find({user_email:req.body.user_email}).sort({createdAt:-1}).limit(perPage).skip(perPage * page).exec((err, order)=>{
      if(!err){
        // console.log("Order Fetched : ", err);
        
        return res.status(200).json({msg:"Orders Found!", success:true, orders:order})

      }else{
        return res.status(200).json({msg:"Orders Not Found!", success:false, order:order});
      }
    });
  }catch(e){
    // console.log(e)
    // return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
  }


});


// Refund Request 

function refundOrder(order){
  // Refund if Stripe
  // console.log('Order Cancelled, Initiate Refund');
  try{
    if(order.cart.pmethod === 'Stripe Express'){
      axios.post('https://localhost:'+process.env.PORT+'/api/v1/ps/stripe/refund', {order:order}).reject(createError(
        'Request failed with some status code'
      ));
    }
  }catch(e){
    // console.log('Refund Errr', e);
  }
   return
}


// Update Order 

router.post('/order/update', async (req, res)=>{

  // console.log("Order Request : UPDATE - ", req.body.order_id);
  var update_params = {
    status : "",
    open: "",
    isComplete: ""
  }
  update_params.status = req.body.status;
  update_params.open = req.body.open;
  update_params.isComplete = req.body.isComplete;
  try{
    var order_update_query = await Order.findOneAndUpdate({_id:req.body.order_id},update_params, (err, order)=>{
      // // console.log(err);
      if(!err){
        // console.log("Order Request : Order Found and UPDATED.");
        
        // If closed,
        // create and send receipt
        // if(update_params.open === false){
          // Send Mail
          var dt_order = new Date(order.createdAt);
          dt_order = ('0'+(dt_order.getMonth()+1)).slice(-2)+ '/'+ ('0'+dt_order.getDate()).slice(-2)+'/'+dt_order.getFullYear()+' at '+('0'+dt_order.getHours()).slice(-2)+":"+('0'+dt_order.getMinutes()).slice(-2);
          var mail_data = {
            order:order,
            update_params:update_params
          } 
          sendOrderUpdate(mail_data);

          // Issue Refund
          if(update_params.status === 'Cancelled'){
            refundOrder(order);
          }
          
        // }
        return res.status(200).json({msg:"Order Found and Updated!", success:true});
      }else{
        return res.status(200).json({msg:"Order Not Updated!", success:false});
      }

    }).exec().catch(e=>{
      // console.log("Order Request : Not Found");
      return res.status(200).json({msg:"Order Not Found!", success:false});
    });
    // Create Receipt when order open update request is false. that means the order is going to be closed.
    if(order_update_query && update_params.open === false){
      createInvoiceAndUpload(order_update_query);
    }
  
  }catch(e){
    // return res.status(200).json({msg:"Orders Not Found!", success:false});
    // console.log(e);
  }



  /* Request Body
    - order_id
    - status
    - open
  
  Update 
    - 

   */ 

});



// Create Order in DB Function

async function create_order(order){
  var newOrder  = await Order.create(order).then( (obj, err)=> {
    // console.log("New Order ID : ", obj._id);
    payment_id =  obj._id
    // console.log("Order Request : Logged in DB");
    if(obj._id)
      console.log("Order Request : Success!\n---------------");
    else
      console.log("Order Request : Failed!\n---------------");

    return payment_id;
  });
}


router.post('/order/create', (req, res)=>{

  // console.log("---------------\nOrder Request : Received", req.body);

  var order_request = req.body;
  
  try{
    if(order_request.guest){
      console.log("User Type : Guest")
    }else{
      console.log("User Type : Regular")
    }
  }catch(e){
      console.log(e)
  }
 

  var order_object = {
    gastro_id: order_request.restaurant_id,
    user:order_request.user,
    user_email:order_request.user.email,
    menu_id:order_request.menu_id,
    tablenum:order_request.tablenum,
    cart:order_request.cart,
    rname:order_request.rname,
    paymentInfo:order_request.paymentInfo,
    isComplete:false,
    open:true,
    status:"Received"
  }
  console.log(order_object);
  // var c = create_order(order_object).then((obj,err) =>{
  //   console.log(obj, err)
  // });
  try{

    var newOrder  = Order.create(order_object).then( (obj, err)=> {
      // console.log("New Order ID : ", obj._id);
        order_id =  obj._id
      // console.log("Order Request : Logged in DB");
      if(obj._id){
        try{
        var order = order_object;
        var dt_order = new Date(obj.createdAt);
        dt_order = ('0'+(dt_order.getMonth()+1)).slice(-2)+ '/'+ ('0'+dt_order.getDate()).slice(-2)+'/'+dt_order.getFullYear()+' at '+('0'+dt_order.getHours()).slice(-2)+":"+('0'+dt_order.getMinutes()).slice(-2);
        var mail_data = {
          order:obj,
          order_id:obj._id,
          update_params:{
            open:true,
            status:"Received",
            isComplete:false
          }
        }
        sendOrderUpdate(mail_data);
        // console.log("Order Request : Success!\n---------------");
        return res.status(200).json({success:true, order_id:order_id, order:obj});
        }catch(e){
          // console.log(e);
          return res.status(200).json({success:false, order_id:order_id});
        }
      }
      else{
        // console.log("Order Request : Failed!\n---------------");
        return res.status(200).json({success:false, order_id:order_id});
      }
    });
  }catch(e){
    return res.status(200).json({success:false, order_id:order_id}); 
  }
  
  // Receive order creation object 
  // if guest false
    // verify user data from db
  // if guest true 
    // continue with user object received
  // verify data
    /*
     -   
     - 
     - 
    */
  // return res.status(200).json({msg:"Hello"});

});


router.use('/addmenu', addmenuRouter);

// Menu Service 
router.post('/addmenu', addmenuRouter);

// temporary Restaurant Menu Fetch from Restaurant owner_id
router.post('/getmenu', (req, res)=>{
  try{
  Menu.findOne( {owner_id:req.body.owner_id, _id:req.body.menu_id},(err, menu)=> {
    // console.log("GET Request for Menu:", req.body.menu_id);
    if(menu!==null){
      return res.status(200).json({msg:"Menu Found!", success:true, menu:menu});
    }else{
        return res.status(200).json({msg:"Menu Does Not Exists!", success:false});
    }
  });
  }catch(e){
    return res.status(200).json({msg:"Some Error Occured!", success:false});
  }
});

// return data on qr scan or url invoke
var ObjectId = mongoose.Types.ObjectId;

router.post('/getqr', (req ,res)=>{
  
  try{
    // console.log("QR Scanned - ", req.body.alias);
  const qrid = req.body.id;
  const alias = req.body.alias;
  var objId = new ObjectId( (qrid.length < 12) ? "123456789012" : qrid ); 
  // Write proper $OR Query, not working for dual, try creat Object id
  // Check QR
  QR.find({$or:[{alias:alias}, {_id:objId}]}, (err, qr)=>{
    
    // // console.log(qr, err);
    
    if(err){
      return res.status(200).json({success:false});
    }
    try{
    if(qr){
      const gastro_id = qr[0].gastro;
      const tnum = qr[0].table_number;
      // Fetch Gastro
      Gastro.findOne({_id:gastro_id}, (err2, gastro)=>{
        if(err2){
          return res.status(200).json({success:false});
        }
        // // console.log(gastro);
        if(gastro){

          gastro.password = "";
          gastro.bank_code = "";
          gastro.bank_beneficiary = "";
          gastro.bank_account_number = gastro.bank_account_number !== 'NA';
        
          // Fetch Menu
          Menu.findOne({_id:gastro.active_menu_id}, (err3, menu)=>{
            if(err3){
              return res.status(200).json({success:false});
            }
            if(menu){
              return res.status(200).json({gastro,table_number:tnum, menu,success:true, qr:qr[0]});
            }
          });
        } 
      });
    }else{
      return res.status(402);
    }
  }catch(e){
    return res.status(200).json({success:false});
  }
   

  });
  }catch(e){
    // console.log(e);
    return res.status(200).json({success:false});
  }
});

// add qr object to db

router.post('/addqr', async (req, res)=>{
  // console.log('REQUEST : CREATE QR ', req.body);
  try{
  var newQR = await QR.create(req.body).then((qr, err)=>{
    // console.log(err, qr);   
    if(!err){
      return res.status(200).json({success:true, qr:qr});
    }else{
      return res.status(200).json({success:false, qr:qr});
    }
  });
  // console.log(newQR);
  }catch(e){
    return res.status(200).json({success:false});
  }
});

router.post('/allqr', async (req, res)=>{

  // console.log('REQUEST : GET ALL QRs ', req.body);
  try{
      await QR.find({gastro : req.body.gastro}).sort({createdAt: -1}).exec((err, qr)=>{
        if(!err)
        if(qr.length > 0){    
          return res.status(200).json({msg:"QRs Found!", success:true, qrs:qr});
        }else{
          return res.status(200).json({msg:"QRs Not Found!", success:false, qrs:qr});
        }
      });
  }catch(e){
    // console.log(e);
  }
});


router.post('/updateqr', async (req, res)=>{
  
  QR.findOneAndUpdate({_id:req.body._id}, removeEmptyOrNull(req.body), (err, qr)=>{
    if(!err){
      // console.log("Restaurant Request : UPDATE or SYNC QR - SUCCESS", req.body);
      res.status(200).json({msg:"QR Code Synchronised!", success:true });
      // return res.status(200).json({msg:"Found and Updated!", success:true});
    }else{
      return res.status(200).json({msg:"QR Not Found!", success:false});
    }
  });

});

// Get Data CSV
router.post('/coronalist/get', async (req, res)=>{
  // console.log('CORONA LIST REQUEST  - ', req.body.gastro, req.body.vcode_id);
  // // console.log(__filename, __dirname);
  if(!req.body.vcode_id){
    return res.status(200).json({msg:"Invalid Request!", success:false});
    
  }else{
    // console.log('Supplied VCode ID- ', req.body.vcode_id)
  }
  
  // await VCode.findOne({$or:[ { user_id : req.body.gastro }, {vcode:req.body.vcode}]});
// gatro, vcode_id
  await  Order.find({gastro_id:req.body.gastro}, (err, orders)=>{
    if(!err){
      if(orders)
      if(orders.length > 0){
        // console.log('Fetched Orders and Users');
        var data_json_array = [];
        var data_json = new Object({});
        orders.map((order)=>{
          data_json_array.push(new Object({
            time:order.createdAt,
            table_number:order.tablenum,
            fname:order.user.fname,
            lname:order.user.lname,
            email:order.user_email,
            phone:order.user.phone,
            guest:order.user.guest,
            address:order.user.address,
            zip:order.user.zip,
            region:order.user.region,
            country:order.user.country
          }));
          
        });
        // // console.log(data_json_array);
        var csv = Papa.unparse(data_json_array);
          // // console.log(csv);
          // let csvContent = "data:text/csv;charset=utf-8,";
          // downloadCSV(csv)
          try{
          fs.writeFile(`${__dirname}/csv_files/${req.body.gastro}.csv`, csv, function(err) {
            if(err) {
              // console.log(err)
                return res.status(200).json({msg:"No Orders Found", success:false});
            }else{
              // console.log("The file was saved!");
              uploadFile(`${__dirname}/csv_files/${req.body.gastro}.csv`, `coronalist/${req.body.vcode_id}.csv`)
              return res.status(200).json({msg:"File Generated!", success:true, url:`${process.env.CDN_URL}/coronalist/${req.body.vcode_id}.csv`});
            }
        }); 
      }catch(e){}
          
        
      }else{
        return res.status(200).json({msg:"No Orders Found", success:false});
      }
      
      
    }else{
      return res.status(200).json({msg:"No Orders Found", success:false});
    }
    
  });
});


router.post('/dev/map/restaurants', (req, res)=>{
  var restaurants = [];
  // console.log('---=Map Fetch Request=---');
  try{
      Gastro.find({}, (err2, gastro)=>{
        if(err2){
          return res.status(200).json({success:false});
        }
        // // console.log(gastro);
        // var r_loc;
        if(gastro){
          gastro.map((restaurant)=>{
              //remove credentials
              // r_loc = ;
            restaurants.push(new Object({
              _id:restaurant._id, 
              location:restaurant.location.split(",").map(Number),
              rname:restaurant.rname,
              alias:restaurant.alias,
              open:restaurant.open,
              address: restaurant.address,
              zip:restaurant.zip,
              region:restaurant.region,
              country:restaurant.country,
              about:restaurant.about,
              full_address: restaurant.address + " " + restaurant.zip + " " + restaurant.region + " " + restaurant.country
            }));
          // console.log('Map Fetch  : ', restaurant._id);
          });
          res.status(200).json({success:true, msg:"Restaurants Fetched!", count:restaurants.length, restaurants:restaurants});
          
        } 
      });
  }catch(e){
    // console.log(e);
    res.status(200).json({success:false, msg:"some error occured!", error:e});
  }
 
});


//// Link
const link_system= require('./routes/link_system');
router.use('/tlinks', link_system);

// Cloud Printing 
const cloud_printing  = require('./routes/cloudprinting');
router.use('/print', cloud_printing);
// Twillio Test
const twillio_test = require('./routes/twillio_test');
router.use('/twilio', twillio_test);

router.get('/', (req, res) => {
  res.send('Hello World!, from tabme.! API - DATA SERVICE ')
});


// error handler
router.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.json(err);
});


module.exports = router;
// app.listen(8004, function () {
//   console.log('Data Service listening on port 8004!');
//  });
