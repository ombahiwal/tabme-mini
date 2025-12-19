//mongod --dbpath data --bind_ip 127.0.0.1
const Stripe = require('stripe');
// const mongoose = require('mongoose');
const express = require('express');
// const AWS = require('aws-sdk');
// var QRCode = require('qrcode');
// var path = require('path');
// const jwt = require('jsonwebtoken');
// const cookieParser = require('cookie-parser');
// const session = require('express-session');
// const bodyParser = require('body-parser');
const crypto = require('crypto');
const CurrencyFromCode = require('../../commonfunctions/CurrencyFromCode');
const axios = require('axios');
const router = express.Router();
const Payment = require('../../models/payment');
const Order = require('../../models/order');
const PaymentLite = require('../../models/paymentlite');
const Gastro = require('../../models/gastro');
const MessageNotifications = require('../../commonfunctions/email-sms/email-sms-service');

const stripe_key =
  process.env.STRIPE_SK_LIVE ||
  process.env.STRIPE_SECRET_KEY ||
  process.env.STRIPE_SK_TEST ||
  process.env.STRIPE_SK ||
  '';

const resolveStripeRedirect = (fallbackEnvKeys = []) => {
  for (const key of fallbackEnvKeys) {
    if (process.env[key]) {
      return process.env[key];
    }
  }
  return 'http://localhost:3002';
};

const STRIPE_RETURN_URL = resolveStripeRedirect([
  'STRIPE_CONNECT_ACC_RETURN_URL',
  'APP_QR_URL',
  'APP_URL',
]);

const STRIPE_REFRESH_URL = resolveStripeRedirect([
  'STRIPE_CONNECT_ACC_REFRESH_URL',
  'APP_QR_URL',
  'APP_URL',
]);

router.post('/stripe/connect/express/create_account_onboard_link', async (req, res) => {
  try {
    if (!stripe_key) {
      throw new Error('Stripe secret key is not configured');
    }

    const restaurant = req.body.restaurant || {};
    const stripe = new Stripe(stripe_key);
    let accountId = restaurant.stripe_account_id;
    let updatedRestaurant = null;

    if (!accountId) {
      const account = await stripe.accounts.create({
        type: 'express',
        email: restaurant?.info?.email || restaurant?.email || undefined,
        business_profile: {
          name: restaurant?.rname,
          product_description: 'Tabme restaurant payouts',
        },
        capabilities: {
          card_payments: { requested: true },
          transfers: { requested: true },
        },
        metadata: {
          restaurantId: restaurant?._id || '',
          source: 'tabme-api',
        },
      });
      accountId = account.id;

      if (restaurant?._id) {
        updatedRestaurant = await Gastro.findOneAndUpdate(
          { _id: restaurant._id },
          { $set: { stripe_account_id: account.id } },
          { new: true },
        );
      }
    }

    if (!accountId) {
      throw new Error('Unable to determine Stripe account ID');
    }

    const accountLinks = await stripe.accountLinks.create({
      account: accountId,
      refresh_url: STRIPE_REFRESH_URL,
      return_url: STRIPE_RETURN_URL,
      type: 'account_onboarding',
    });

    res.status(200).json({
      success: true,
      accountLinks,
      updated_restaurant: updatedRestaurant,
    });
  } catch (e) {
    console.log(e);
    res.status(200).json({ success: false, error: e.message });
  }
});


router.post('/stripe/connect/express/create_account_login_link', async (req, res)=>{
  /*
    req
    - restaurant - object
    - stripe account ID in restaurant obj
  */
 try{
  const account_id = req.body.restaurant.stripe_account_id;
  const stripe = new Stripe(stripe_key);
  const link = await stripe.accounts.createLoginLink(account_id);
  res.status(200).json({success:true, link:link});
 }catch(e){
   console.log(e);
  res.status(200).json({success:false});
 }
});



function chunkSubstr(str, size) {
  const numChunks = Math.ceil(str.length / size)
  const chunks = new Array(numChunks)

  for (let i = 0, o = 0; i < numChunks; ++i, o += size) {
    chunks[i] = str.substr(o, size)
  }
  return chunks
}

router.post('/stripe/refund', async (req, res)=>{        
 
  var order = req.body.order;
  console.log('STRIPE REFUND REQUEST - ', order.cart.pmethod); 
  try{
      Payment.findOne({_id:order.paymentInfo}, async (err, payment_obj)=>{
        if(!err){
          switch(order.cart.pmethod){
            case 'Stripe Express': 
              console.log('STRIPE REFUND initiated! -')
              // send request to payment server
              const stripe = new Stripe(stripe_key);
              var refund = null
              // Refund User
              try{

              
              refund = await stripe.refunds.create({
                payment_intent: payment_obj.api_response.payment_intent,
                metadata:{order_id:order._id, payment_id:order.paymentInfo}
              });
              console.log('REFUND OBJ- ', refund);
            }catch(e){
              console.log('REFUND ERR- ', e);
            }
              
              
              // Reverse transfer from Connected Account
              // Get transfer list
              console.log('STRIPE CONNECT Fetching REVERSAL!');
               const transfers = await stripe.transfers.list({
                      limit: 2,
                      transfer_group:"group_"+payment_obj.api_response.payment_intent
                    }).then( async (resp, err)=>{
                      console.log(resp, err, resp.data[0].id)                      
                      if(!err && resp){
                        // Revese transfer from stripe connect
                        console.log('STRIPE CONNECT REVERSAL INITIATED!');
                        try{
                          const reversal = await stripe.transfers.createReversal(
                            resp.data[0].id,
                            {
                              refund_application_fee:false, 
                              description:"Reverse Order Cancellation Charge - for " + order._id,  
                              metadata:{
                                order_id:order._id,
                                t_id:resp.data[0].id,
                                p_intent:payment_obj.api_response.payment_intent,
                              }
                            },
                          );
                        }catch(e){
                          console.log('STRIPE CONNECT REVERSAL FAILED1!', e)  
                        }
                      }else{
                        console.log('STRIPE CONNECT REVERSAL FAILED2!',err)
                      }
                    });

              // const paymentIntent = await stripe.paymentIntents.create({
              //   payment_method_types: ['card'],
              //   amount: order.cart.cartTotal,
              //   currency: 'usd',
              //   
              // }, {
              //   stripeAccount: '',
              
              // });
              return res.json({success:true}).status(200);
            break;
            default:
            return
          }
        }else{
          return res.json({success:false}).status(200);
        }
      });
     
  }catch(e){
    return res.json({success:false}).status(200);
  }
});

// Stripe Checkout Session

router.post('/stripe/checkout/create_session', async (req, res)=>{

  try{
    console.log(req.body);
    // console.log(Object.assign({},chunkSubstr(JSON.stringify(req.body.cart), 400)));
  var metadata2 = Object.assign({},["restaurant_info", ...chunkSubstr(JSON.stringify(req.body.restaurant), 400), "bill_info", ... chunkSubstr(JSON.stringify(req.body.billInfo), 400), "cart_info"].concat(chunkSubstr(JSON.stringify(req.body.cart), 400)));
  const cart = req.body.cart;
  // 5% fees
  // const fee = parseInt((cart.totalCost * 100)*0.05);
  // fee set to 0%
  const fee = 0;
  var transfer_data = {};
  var payment_methods = [];
  if(req.body.restaurant.stripe_account_id){
    transfer_data = {destination:req.body.restaurant.stripe_account_id}
  }
  if(req.body.stripe_payment_method){
    payment_methods.concat(req.body.stripe_payment_method);
  }else{
    payment_methods.concat(['card', 'giropay', 'bancontact', 'ideal']);
  }
  // console.log(payment_methods);
  const stripe = new Stripe(stripe_key);
  // const payment_server_url = "http://localhost:8006";
    const session = await stripe.checkout.sessions.create({
      // payment_method_types: ['card'],
      payment_method_types: req.body.stripe_payment_method,
      payment_intent_data: {
              description: "Tabme Order Payment",
              application_fee_amount:fee,
              transfer_data:transfer_data
      },
      line_items: [
        {
          price_data: {
            currency: cart.currency,
            product_data: {
              name: req.body.restaurant.rname + ' Order',
            },
            unit_amount: parseInt(cart.totalCost * 100),
          },
          quantity: 1,
        },
      ],
      metadata:{ ...metadata2},
      billing_address_collection:'auto',
      mode: 'payment',
      success_url: process.env.APP_URL+'/stripe/{CHECKOUT_SESSION_ID}',
      cancel_url: process.env.APP_URL+'/stripe/{CHECKOUT_SESSION_ID}',
      // customer_email:req.body.billInfo.email
    });
    res.status(200).json( {success:true,  id: session.id });

  }catch(e){
    console.log(e);
    res.status(200).json( {success:false});
  }    
});

function parse_metadata(metadata){
  metadata = Object.values(metadata);
  return({
        restaurant: JSON.parse((metadata.slice(1, metadata.indexOf('bill_info'))).join('')),
        user:JSON.parse((metadata.slice(metadata.indexOf('bill_info')+1, metadata.indexOf('cart_info'))).join('')),
        cart:JSON.parse((metadata.slice(metadata.indexOf('cart_info')+1, metadata.length).join(''))),
    });
}

router.post('/stripe/checkout/retrieve_session', async (req, res)=>{

  try{
  if (!stripe_key) {
    throw new Error('Stripe secret key is not configured');
  }
  const stripe = new Stripe(stripe_key);
  const session = await stripe.checkout.sessions.retrieve(
    req.body.session_id
  );
    // console.log(parse_metadata_plite(session.metadata));
  res.status(200).json({success:true, session:session});
  }catch(e){
    console.log(e);
    res.status(200).json( {success:false});
  }

});


router.post('/stripe/checkout/tabme/check_existing_and_create_payment', async (req, res)=>{

  // check if there is a payment object (from stripe payment ID) with the given session object ID, 
  // req - tablenum, user, restaurant_id, pay_req, pay_res (stripe session), success (true / false)

});




router.post('/stripe/checkout/tabme/process_order_session', async (req, res)=>{
    // Req - stripe session_id
  console.log('STRIPE SESSION REQ - ', req.body);
    try{
      const stripe = new Stripe(stripe_key);
      const session = await stripe.checkout.sessions.retrieve(
        req.body.session_id
      );

    if(session.payment_status === 'paid'){

      var restaurant_info = parse_metadata(session.metadata);
          restaurant_info = restaurant_info.restaurant;
      var menu = await axios.post(ORDER_API_URL + "getmenu", {owner_id:String(restaurant_info._id), menu_id:restaurant_info.active_menu_id});

      const payment_record_req = await Payment.findOne({"api_response.payment_intent":session.payment_intent}).exec(async (err, payment_record)=>{
        if(!err){
          console.log('Check P Record - ', payment_record);
          if(payment_record){
            // Payment record found.
              console.log("Found Payment Record (Check Stripe Intent) ---- ", String(payment_record._id));
              const order_record_req = await Order.findOne({"paymentInfo":String(payment_record._id)}).exec(async (err, order_record)=>{
                console.log('order data -', err, order_record);
                if(!err){
                  if(order_record){
                
                    if(order_record.open){
                      return res.status(200).json({success:true, msg: "Order Found", order_data:order_record, session:{payment_status:session.payment_status}, restaurant:restaurant_info, menu:menu.data.menu});
                    }else{
                      return res.status(200).json({success:false, msg:"Order Not Found", restaurant:restaurant_info, menu:menu.data.menu});
                    }
                      
                  }else{
                    return res.status(200).json( {success:false, msg:"Order Records not found!", restaurant:restaurant_info, menu:menu.data.menu});
                    }
                  }else{
                    console.log(err);
                    return res.status(200).json( {success:false, msg:"Error in order records!", restaurant:restaurant_info, menu:menu.data.menu});
                  }
              });
              // return {success:false, msg:"Payment Record Already Exists!", payment_id:payment_record._id};
          }else{
            return res.status(200).json( {success:false, msg:"Payment Record Issue", restaurant:restaurant_info, menu:menu.data.menu});
          }
        }else{
          console.log(err);
          return res.status(200).json( {success:false,msg:"Some Error", restaurant:restaurant_info, menu:menu.data.menu});
        }
      });

    }else{
      
      var info  = parse_metadata(session.metadata);
      var menu = await axios.post(ORDER_API_URL + "getmenu", {owner_id:info.restaurant._id, menu_id:info.restaurant.active_menu_id});
      return res.status(200).json( {success:true, msg:"payment unpaid!", cart:info.cart, restaurant:info.restaurant, session:{payment_status:session.payment_status}, menu:menu.data.menu });
    }

      }catch(e){
        console.log(e);
       return res.status(200).json( {success:false});
      }
    return res.status(200)
});

// const ORDER_API_URL = "http://localhost:8000/api/v1/ds/";
const ORDER_API_URL = process.env.API_URL+"/api/v1/ds/";


async function checkPaymentTabmeCreateOrder(payment_record_request, metadata){

  try{
    var payment;

   payment = await Payment.findOne({"api_response.payment_intent":payment_record_request.pay_res.payment_intent}).exec((err, payment_record)=>{
      if(!err){
        if(payment_record){
          // Payment record found.
            console.log("Found Payment Record (Check Stripe Intent) ---- ", payment_record._id);
            return {success:false, msg:"Payment Record Already Exists!", payment_id:payment_record.id};
        }else{
          // Create New payment Record.
              console.log("Initiate Payment Record Entry ---- ");
              try{
                var paymentObj = {
                  method:"Stripe Express",
                  tablenum:payment_record_request.tablenum,
                  user:payment_record_request.user,
                  gastro_id:payment_record_request.restaurant_id,
                  request_payload:payment_record_request.pay_req,
                  api_response:payment_record_request.pay_res,
                  success:payment_record_request.success === 'paid' ? true : false
                }
                console.log(paymentObj);
          
                var payment_id_tabme = "";
                create_payment_tabme(paymentObj).then((value_id, e)=>{
                  payment_id_tabme = value_id;
                  
                  if(!e){
                      if(paymentObj.success){

                        // Create Order
                        var OrderRequestData = {
                          user:metadata.user,
                          user_email:metadata.user.email,
                          menu_id:metadata.restaurant.active_menu_id,
                          restaurant_id:metadata.restaurant._id,
                          rname:metadata.restaurant.rname,
                          tablenum:metadata.tablenum,
                          cart:metadata.cart,
                          paymentInfo:payment_id_tabme,
                          pickup_time:metadata.restaurant.pickup_time
                        };
                        
                        createOrder(OrderRequestData, payment_id_tabme);


                        return {
                          msg: "Payment Successful!",
                          success:true,
                          p_id:payment_id_tabme
                        };
                      }else{
                        return {
                          confirm: "Payment Failed!",
                          success:false,
                          p_id: payment_id_tabme
                        };

                      }
                }
                });
              }catch(e){
                return {
                  confirm: "Payment Failed!",
                  success:false,
                  payment_id: payment_id_tabme
              };
              }
        }
          
      }else{
        // cannot create
        return {msg:'Payment Record Not Created!', success:false};
      }
    });
  }catch(e){
  return {msg:'Payment Record Not Created!', success:false};
  }
  return payment;
}


async function createOrder(orderinfo, p_id){
  try{
    // setLoading(true);
  var OrderRequestData = orderinfo;
  
      // setShowAlertSuccess(true);
      // Payment Succeeded
      // setLoadingText('Sending Order!');
      
      // Set Payment Info
      // OrderRequestData.paymentInfo =  p_id;          
      OrderRequestData.cart.pmethod = "Stripe Express";
      
      
      // Create Order POST
      var OrderReq = await axios.post(ORDER_API_URL+ 'order/create', OrderRequestData).then((response)=>{
        console.log(response.data);
        return response.data;
      }).finally((obj, err) =>{
        console.log(obj);
      });

      if(!OrderReq.success){
        console.log('Order Creation Failed!');
      }else{
        console.log('Order Creation Success- '), OrderReq._id;
      }
  }catch(e){
    console.log(e);
    console.log('Order Creation Failed!');
  }
}


async function processOrder(session_info){

      // set cart, set restuarant, 

      // Verify payment success.
      // create tabme payment object
      // create Order
      var metadata = parse_metadata(session_info.metadata);
      metadata.tablenum = metadata.cart.tablenum;
      
      // Solution of Guest Orders without entering billing info. 
      // get customer email from session object.
      if(metadata.user.email === false){
          metadata.user.email = session_info.customer_email ? session_info.customer_email  : session_info.customer_details.email;
      }
        

      const payment_record_request = {
        tablenum:metadata.tablenum,
        user: metadata.user,
        restaurant_id:metadata.restaurant._id,
        pay_req:{"msg":"Stripe Request Webhook"},
        pay_res:session_info,
        success:session_info.payment_status
      };

      const check_payment_tabme = await checkPaymentTabmeCreateOrder(payment_record_request, metadata);
      console.log('Payment - OBJ check', check_payment_tabme);
 }

const fulfillOrder = (session) => {
  // TODO: fill me in for session
  console.log("Fulfilling Stripe order", session.id);
  processOrder(session);
}

const create_payment_lite_tabme = async (paymentlite) =>{
  // Create Payment Object in the MongoDB
  var payment_id = "";
  var payment_obj;
  try{
    var newPayment  = await PaymentLite.create(paymentlite).then( (obj, err)=> {
      console.log("DB Payment LITE ID : ", obj._id);
      payment_id =  obj._id
      payment_obj = obj;
      MessageNotifications.sendMailPaymentLite({body:".", payment_lite:obj});
      console.log("Payment Request : Logged in DB");
      if(paymentlite.success){
        console.log("Payment Request : Success!\n---------------");
      }else{
        console.log("Payment Request : Failed!\n---------------");
      }        
    });
  }catch(e){
    console.log(e)
    return false
  } 
  return payment_obj;
}


const fulfilPaymentLiteOrder = async (session) =>{

  console.log("Fulfilling Stripe payment lite order", session.id);

  var session_payment_lite = parse_metadata_plite(session.metadata);
  console.log(session_payment_lite, '1');
  session_payment_lite = session_payment_lite['payment_lite'];
  // console.log(session_payment_lite, '2');
  session_payment_lite.payment.method = "Stripe Connect";
  // var user = {
  //   email:session.customer_details.email
  // }

  // Payment Lite datamodel object from metadata and session 
  const payment_lite_record_request = {
    user: {
      email:session.customer_email ? session.customer_email  : session.customer_details.email
    },
    payment:session_payment_lite.payment,
    merchant:session_payment_lite.merchant,
    merchant_id:session_payment_lite.merchant_id,
    meta_data:session_payment_lite.meta_data,
    api_response:session,
    user_note:session_payment_lite.user_note,
    alias:session_payment_lite.alias,
    request_payload:{"msg":"Stripe Payment Lite Request Webhook"},
    success:session.payment_status,
    state:"paid"
  };
  console.log(payment_lite_record_request, '1')
  const check_payment_lite_tabme = await create_payment_lite_tabme(payment_lite_record_request);
}


const endpointSecret =
  process.env.STRIPE_WEBHOOK_SECRET ||
  process.env.STRIPE_TEST_WEBHOOK_SECRET ||
  '';

router.post('/stripe/webhooks/session_payment', async (req, res)=>{
  console.log('----- Payload from Stripe Webhook Session Payment :', req.body.type);  
  let event = req.body;
  // console.log(req.body);
  // try {
  //   event = stripe.webhooks.constructEvent(payload, sig, endpointSecret);
  // } catch (err) {
  //   console.log(err.message);
  //   return res.status(400).send(`Webhook Error: ${err.message}`);
  // }

  // Handle the checkout.session.completed event
  if (event.type === 'checkout.session.completed') {
    console.log(req.body);
    // const payload = req.body;

  const sig = req.headers['stripe-signature'];
  const stripe = new Stripe(stripe_key);
    const session = event.data.object;
    if(Object.keys(session.metadata).length === 0 && session.metadata.constructor === Object){
      // if no metadata, dont create obj.
      console.log('Stripe webhook empty metadata ');
      res.status(200).json({success:false, event:event});
    }else{
      if(session.metadata[0] === 'payment_lite_info'){
        console.log('payment_lite session...');
        fulfilPaymentLiteOrder(session);
      }else if(session.metadata[0] !== 'payment_lite_info'){
        fulfillOrder(session);
      }
      res.status(200).json({success:true, event:event});
    }
    
  }else{
    res.status(200).json({success:false, event:event});
  }

  // if(event.type === 'payment_intent.failed'){
  //   // con
  //   res.status(200).json({success:false});
  // }
  
});








// Testing Stripe 
const create_payment_tabme = async (payment) =>{
    // Create Payment Object in the MongoDB
    var payment_id = "";
    try{
      var newPayment  = await Payment.create(payment).then( (obj, err)=> {
        console.log("DB Payment ID : ", obj._id);
        payment_id =  obj._id
        console.log("Payment Request : Logged in DB", payment.request_payload);
        if(payment.success)
          console.log("Payment Request : Success!\n---------------");
        else
          console.log("Payment Request : Failed!\n---------------");
      });
    }catch(e){
      console.log(e)
      return false
    } 
    return payment_id;
}



// Element Based. Discarded.
router.post('/charge/stripe', async(req, res)=>{
  
  if (!stripe_key) {
    return res.status(500).json({
      confirm: 'Payment Failed!',
      success: false,
      msg: 'Stripe secret key is not configured',
    });
  }
  const stripe = new Stripe(stripe_key);
  const {id, amount, currency, shipping} = req.body.pay_req;

  console.log('---------------\nPayment Request : Received');
  
  // Staging the Payments Object for Tabme
  var paymentObj = {
    method:"Stripe - debit/credit card",
    tablenum:req.body.tablenum,
    user:req.body.user,
    gastro_id:req.body.restaurant_id,
    request_payload:req.body.pay_req,
    api_response:{data :null},
    success:false
  }

  if(paymentObj.gastro_id === null){
    console.log('Gastro ID : ', paymentObj.gastro_id);
    paymentObj.gastro_id = 'notset';
    create_payment_tabme(paymentObj);
    return res.status(200).json({
      confirm: "Payment Failed!",
      success:false,
      msg: "Restaurant not set!"
    });
    return
  }
  
  // Check Customer?
  // if customer_id is present, 
    // supply cutomerId to payment
  // if not present, create stripe customerid

  // Verify
    /*
      - Dish Prices from cart object.
        - Option Price
        -   
        - Total price
      - User using _id
      - User Token
      - Restaurant using _id

  // Steps
  1. Verify ids and fetch info from db
  2. create or retreive user (stripe)
  3. create payment intent
  4. create order object - on payment success
  . Generate order number
  . Insert Order Object in DB
  . 
  . 
    */

    try{
        const payment = await stripe.paymentIntents.create({
            amount,
            currency:currency,
            description: 'Testing of Tabme',
            payment_method: id, 
            confirm: true,
            shipping:shipping,
            application_fee_amount:123,
            transfer_data:null
        });
        
          paymentObj.api_response = payment;
        

        if(payment.status === 'succeeded'){
          paymentObj.success = true;
        }else{
          paymentObj.success = false;
        }
    }catch(error){
      paymentObj.success = false;
    }

    // Create DB Obj
    // create_payment_tabme(paymentObj);
    var payment_id_tabme = "";
    create_payment_tabme(paymentObj).then((value_id, e)=>{
      payment_id_tabme = value_id;
    if(paymentObj.success){
      return res.status(200).json({
        msg: "Payment Successful!",
        success:true,
        p_id:payment_id_tabme
      });
    }else{
      return res.status(200).json({
        confirm: "Payment Failed!",
        success:false,
        p_id: payment_id_tabme
    });
    }
    });
    

    /// Try Order Creation Mechanism here,

});


// Cash or External Payments

router.post('/charge/cash', async(req, res)=>{
  const {id, amount, currency, shipping} = req.body.pay_req;

  console.log('---------------\nPayment Request : Received Cash');
  
  // Staging the Payments Object for Tabme
  var paymentObj = {
    method:"Cash/External",
    tablenum:req.body.tablenum,
    user:req.body.user,
    gastro_id:req.body.restaurant_id,
    request_payload:req.body.pay_req,
    api_response:{data :null},
    success:false
  }

  if(paymentObj.gastro_id === null){
    console.log('Gastro ID : ', paymentObj.gastro_id);
    paymentObj.gastro_id = 'notset';
    create_payment_tabme(paymentObj);
    return res.status(200).json({
      confirm: "Payment Failed!",
      success:false,
      msg: "Restaurant not set!"
    });
    return
  }
  
  // Check Customer?
  // if customer_id is present, 
    // supply cutomerId to payment
  // if not present, create stripe customerid

  // Verify
    /*
      - Dish Prices from cart object.
        - Option Price
        -   
        - Total price
      - User using _id
      - User Token
      - Restaurant using _id

  // Steps
  1. Verify ids and fetch info from db
  2. create or retreive user (stripe)
  3. create payment intent
  4. create order object - on payment success
  . Generate order number
  . Insert Order Object in DB
  . 
  . 
    */

        
          paymentObj.api_response = {status: 'succeeded', source:'external'};
          paymentObj.success = true;
    
    // Create DB Obj
    // create_payment_tabme(paymentObj);
    var payment_id_tabme = "";
    create_payment_tabme(paymentObj).then((value_id, e)=>{
      payment_id_tabme = value_id;
    if(paymentObj.success){
      return res.status(200).json({
        msg: "Payment Successful!",
        success:true,
        p_id:payment_id_tabme
      });
    }else{
      return res.status(200).json({
        confirm: "Payment Failed!",
        success:false,
        p_id: payment_id_tabme
    });
    }
    });
    /// Try Order Creation Mechanism here,
});


// Paypal Client LITE 



router.post('/lite/paypal/client', async(req, res)=>{
  
  console.log('---------------\nPayment Request : Received PAYPAL CLIENT LITE');
  var request_pl = req.body;
  var paymentLiteObj = {
    user:request_pl.user,
    payment:request_pl.payment_lite.payment,
    merchant_id:request_pl.payment_lite.merchant_id,
    merchant:request_pl.payment_lite.merchant,
    request_payload:request_pl.pay_req,
    alias:request_pl.payment_lite.merchant.alias,
    api_response:request_pl.api_resp,
    state:"paid",
    meta_data:request_pl.payment_lite.meta_data,
    user_note:request_pl.payment_lite.user_note,
    success:true
  }

    // Create DB Obj

    var payment_id_tabme_lite = "";
    create_payment_lite_tabme(paymentLiteObj).then((value, e)=>{
      payment_tabme_lite = value;
        if(paymentLiteObj.success){
          return res.status(200).json({
            msg: "Payment Successful!",
            success:true,
            payment_lite:payment_tabme_lite
          });
        }else{
          return res.status(200).json({
            confirm: "Payment Creation Failed!",
            success:false,
            payment_lite:payment_tabme_lite
        });
        }
    });

});



// Paypal Client Temporary Solution

router.post('/paypal/client', async(req, res)=>{
  
  console.log('---------------\nPayment Request : Received PAYPAL CLIENT');
  
  // Staging the Payments Object for Tabme
  var paymentObj = {
    method:"Paypal Client",
    tablenum:req.body.tablenum,
    user:req.body.user,
    gastro_id:req.body.restaurant_id,
    request_payload:req.body.pay_req,
    api_response:req.body.api_resp,
    success:false
  }

  if(paymentObj.gastro_id === null){
    console.log('Gastro ID : ', paymentObj.gastro_id);
    paymentObj.gastro_id = 'notset';
    create_payment_tabme(paymentObj);
    return res.status(200).json({
      confirm: "Payment Failed!",
      success:false,
      msg: "Restaurant not set!"
    });
    return
  }        
    paymentObj.success = true;
    
    // Create DB Obj
    // create_payment_tabme(paymentObj);
    var payment_id_tabme = "";
    create_payment_tabme(paymentObj).then((value_id, e)=>{
      payment_id_tabme = value_id;
    if(paymentObj.success){
      return res.status(200).json({
        msg: "Payment Successful!",
        success:true,
        p_id:payment_id_tabme
      });
    }else{
      return res.status(200).json({
        confirm: "Payment Failed!",
        success:false,
        p_id: payment_id_tabme
    });
    }
    });
    /// Try Order Creation Mechanism here,
});



// Tabme Payment Lite for Stripe

function parse_metadata_plite(metadata){
  metadata = Object.values(metadata);
  return({
      payment_lite: JSON.parse((metadata.slice(1, metadata.length).join('')))
    });
}

router.post('/lite/stripe/checkout/retrieve_session', async (req, res)=>{

  try{
  if (!stripe_key) {
    throw new Error('Stripe secret key is not configured');
  }
  const stripe = new Stripe(stripe_key);
  const session = await stripe.checkout.sessions.retrieve(
    req.body.session_id
  );
  // console.log(session.metadata);
  var metadata = parse_metadata_plite(session.metadata);
  var pl_obj;
  await PaymentLite.findOne({"api_response.id":req.body.session_id}, async (err, paymentlite_obj)=>{
    if(!err){
      pl_obj = paymentlite_obj;
      if(paymentlite_obj){
          res.status(200).json({success:true, session:session, metadata:metadata, payment_lite:paymentlite_obj});
      }else{
        res.status(200).json( {success:false});
      }    
    }else{
      pl_obj = null;
    }

  });

  }catch(e){
    console.log(e);
    res.status(200).json( {success:false});
  }

});

router.post('/lite/stripe/checkout/create_session', async (req, res)=>{

  try{
    console.log(req.body);
    // console.log(Object.assign({},chunkSubstr(JSON.stringify(req.body.cart), 400)));
    var payment_lite_obj = req.body.payment_lite;
    payment_lite_obj.state = "processing"
  var metadata2 = Object.assign({}, ["payment_lite_info", ... chunkSubstr(JSON.stringify(payment_lite_obj), 400)], 400);

  const payment_lite = req.body.payment_lite;
  const merchant = req.body.merchant;
  // 5% fees
  // const fee = parseInt((cart.totalCost * 100)*0.05);
  // fee set to 0%
  const fee = 0;
  var transfer_data = {};

  if(merchant.stripe_account_id){
    transfer_data = {destination:req.body.merchant.stripe_account_id}
  }
  // if() 
  
  if (!stripe_key) {
    throw new Error('Stripe secret key is not configured');
  }
  const stripe = new Stripe(stripe_key);
  // const payment_server_url = "http://localhost:8006";
    const session = await stripe.checkout.sessions.create({
      // payment_method_types: ['card'],
      payment_method_types: ['card', 'giropay', 'bancontact', 'ideal'],
      payment_intent_data: {
              description: "Tabme Payment Lite",
              application_fee_amount:fee,
              transfer_data:transfer_data
      },
      line_items: [
        {
          price_data: {
            currency: payment_lite.payment.currency,
            product_data: {
              name: merchant.rname + ' Payment Lite Order',
            },
            unit_amount: parseInt(payment_lite.payment.amount * 100),
          },
          quantity: 1,
        },
      ],
      metadata:{ ...metadata2},
      billing_address_collection:'auto',
      mode: 'payment',
      success_url: process.env.PAYAPP_URL+'/'+merchant.alias+'/stripe/{CHECKOUT_SESSION_ID}',
      cancel_url: process.env.PAYAPP_URL+'/'+merchant.alias+'/stripe/{CHECKOUT_SESSION_ID}',
      // customer_email:req.body.billInfo.email
    });
    res.status(200).json( {success:true,  id: session.id });

  }catch(e){
    console.log(e);
    res.status(200).json( {success:false});
  }    
});


router.post('/lite/fetch/payments', async (req, res)=>{
  /*
  merchant_id / restaurant_id
  page
  perpage
  */
 var page = req.body.page ? req.body.page : 0;
 var perPage = req.body.perpage ? req.body.perpage : 10;  
 try{
  var payment_lites = await PaymentLite.find({merchant_id : req.body.merchant_id}).sort({createdAt: -1}).limit(perPage).skip(perPage * page).exec((err, payments)=>{
    console.log('pls - ', payments);
    if(!err)
    if(payments.length > 0){    
      return res.status(200).json({msg:"Payments Found!", success:true, payments:payments});
    }else{
      return res.status(200).json({msg:"Menus Not Found!", success:false, menus:null});
    }
  });
}catch(e){
  console.log(e);
  // return res.status(200).json({msg:"Order Not Found!", success:false, order:order});
}
});




// Braintree
// const checkout = require('./routes/paypal_checkout');
// router.use('/checkout', checkout);

// Promo Codes
const promo_codes = require('./routes/promo_code_process');
router.use('/promo', promo_codes);


router.get('/', (req, res)=>{
  res.send('Payments Service Running...')
});

// error handler
// app.use(function(err, req, res, next) {
//   // set locals, only providing error in development
//   res.locals.message = err.message;
//   res.locals.error = req.app.get('env') === 'development' ? err : {};

//   // render the error page
//   res.status(err.status || 500);
//   res.render('error');
// });


// app.listen(8006, function () {
//   console.log('Payments Service listening on port 8006!');
//  });

//  https://github.com/ombahiwal/tabme-payment-service-build

module.exports = router;