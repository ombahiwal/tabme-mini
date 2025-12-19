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
      (!obj[k] && obj[k] !== undefined) && delete obj[k]
    );
    return obj;
  };

const Promo = require('../../../models/promo');

router.post('/create/empty', async (req, res, next) => {
    console.log('CREATE EMPTY REQUEST'); 
    if(req.body.pass === 'tabme123'){
        var newPromo  = await Promo.create({}).then( (obj, err)=> {
            console.log(obj, err);
            if(!err){
                res.status(200).json({promo_data:obj, success:true});
            }else{
                res.status(200).json({promo_data:obj, success:false});
            }
        });
    }else{
        res.status(200).json({ success:false});
    }
    
});


// router.post('/create', async (req, res, next) => {
//     console.log('Hello Promo'); 
//     var newPayment  = await Promo.create({}).then( (obj, err)=> {
//         console.log(obj, err);
//     });
// });

// To get promo with gastro Id

router.post('/get/user', async (req, res, next) => {
    /*
        - Get - user side with gastro Id and Promo Value
        - req - restaurant_id and value (actual code)
    */
   var request = req.body;
   console.log('PROMO USER REQUEST ', req.body)
   Promo.findOne({gastro_id: request.restaurant_id, promo:request.value}).then( (obj, err)=> {    
    if(!err){
        // if not null
        if(obj){
            res.status(200).json({promo_data:obj, success:true}) 
        }else{
            res.status(200).json({promo_data:null, success:false})             
        }
    }else{
            res.status(200).json({promo_data:null, success:false}) 
    }        
    });
});

router.post('/get/restaurant', async (req, res, next) => {
    /*
        - Get for restaurant with gastro Id 
        - req - restaurant_id
    */
   var request = req.body;
   console.log('PROMO RESTAURANT REQUEST ', req.body)
   Promo.find({gastro_id: request.restaurant_id, deleted:false}).then( (obj, err)=> {    
    if(!err){
            res.status(200).json({promo_data:obj, success:true}) 
    }else{
            res.status(200).json({promo_data:null, success:false}) 
    }        
    });
});

router.post('/list', async (req, res, next) => {
    /*
        - List all promocode public api.
    */
   var request = req.body;

   console.log('PROMO LIST REQUEST ', req.body)
   Promo.find({deleted:request.deleted ? request.deleted : false}).sort({createdAt: -1}).exec((err, list)=>{    
    if(!err){
            res.status(200).json({promo_data:list, success:true}) 
    }else{
            res.status(200).json({promo_data:null, success:false}) 
    }        
    });
});

router.post('/verify', async (req, res, next) => {
    console.log('PROMO VERIFY REQUEST - ',req.body); 
    try{
    // get with promocode ID test - 6064747ddb66631e61eeb9fb
    Promo.findOne({_id: req.body._id}).then( (obj, err)=> {    
        if(!err){
            if(obj)
                res.status(200).json({promo_data:obj, success:true}) 
            else
                res.status(200).json({promo_data:null, success:false}) 
        }else{
                res.status(200).json({promo_data:null, success:false}) 
        }        
        });
    }catch(e){
        res.status(200).json({promo_data:null, success:false}) 
    }
});

// router.post('/create', async (req, res, next) => {
//     console.log('PROMO CREATE REQUEST - ',req.body); 

//     // get with promocode ID test - 6064747ddb66631e61eeb9fb
//     Promo.findOne({_id: req.body._id}).then( (obj, err)=> {    
//         if(!err){
//                 res.status(200).json({promo_data:obj, success:true}) 
//         }else{
//                 res.status(200).json({promo_data:null, success:false}) 
//         }        
//         });
// });


router.post('/create', async (req, res, next) => {
    console.log('PROMO CREATE REQUEST - ',req.body); 
    // console.log('CREATE EMPTY REQUEST'); 
    /*
            - gastro_id (id)
            - promo (string)
            - discountpercent (number)
            - discount (number)
            - payment_types []
            - options []
            - active Bool 
    */
    var request = req.body;
    request.promo = request.promo.toUpperCase()
    console.log(request);
    // TODO: Add header autentication
    try{
        if(true){
            var newPromo  = await Promo.create(request).then( (obj, err)=> {
                console.log(obj, err);
                if(!err && obj){
                    return res.status(200).json({promo_data:obj, success:true});
                }else{
                    return res.status(200).json({promo_data:obj, success:false});
                }
            });
        }else{
            return res.status(200).json({ success:false});
        }
    }catch(e){
        console.log('PROMO CREATE ERR ',e);
        return res.status(200).json({ success:false});
    }
});


router.post('/update', async (req, res, next) => {
    console.log('PROMO UPDATE REQUEST - ',req.body); 
    /*
        - gastro_id (id)
        - promo (string)
        - discountpercent (number)
        - discount (number)
        - payment_types []
        - options []
        - active Bool 
    */
    var request = req.body;
    console.log(request);
    try{
        if(true){
            var newPromo  = await Promo.findOneAndUpdate({_id:request._id}, removeEmptyOrNull(request)).then( (obj, err)=> {
                console.log(obj, err);
                if(!err && obj){
                    res.status(200).json({promo_data:obj, success:true});
                }else{
                    res.status(200).json({promo_data:obj, success:false});
                }
            });
        }else{
            res.status(200).json({ success:false});
        }
    }catch(e){
        console.log('PROMO UPDATE ERR ',e);
        return res.status(200).json({ success:false});
    }
});



router.post('/delete', async (req, res, next) => {
    console.log('PROMO DELETE REQUEST - ',req.body); 
    /*
        - gastro_id (id)
        - promo (string)
        - discountpercent (number)
        - discount (number)
        - payment_types []
        - options []
        - active Bool 
    */
    var request = req.body;
    console.log(request);
    try{
        if(true){
            var newPromo  = await Promo.findOneAndUpdate({_id:request._id}, {deleted:true}).then( (obj, err)=> {
                console.log(obj, err);
                if(!err && obj){
                    res.status(200).json({promo_data:obj, success:true});
                }else{
                    res.status(200).json({promo_data:obj, success:false});
                }
            });
        }else{
            res.status(200).json({ success:false});
        }
    }catch(e){
        console.log('PROMO UPDATE DELETE ERR ',e);
        return res.status(200).json({ success:false});
    }
});


module.exports = router;