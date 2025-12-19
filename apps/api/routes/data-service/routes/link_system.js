const express = require('express');
const router = express.Router();
// const jwtu = require('../web_token/jwt_process');
// const url = 'mongodb://localhost:27017/tabme-test';
// const url = "mongodb+srv://tabme-test:tabme@cluster0.7so8c.mongodb.net/tabme-test?retryWrites=true&w=majority";
// try{
//   const connect = mongoose.connect(url, { useNewUrlParser: true, useUnifiedTopology: true, 'useCreateIndex': true });
// }catch(e){
//   // console.log("Could not connect MongoDB server at : ", url);
//   exit();
// }

const removeEmptyOrNull = (obj) => {
    Object.keys(obj).forEach(k =>
      (obj[k] && typeof obj[k] === 'object') && removeEmptyOrNull(obj[k]) ||
      (!obj[k] && obj[k] !== undefined) && delete obj[k]
    );
    return obj;
  };

const TLink = require('../../../models/tlink');

router.post('/create/empty', async (req, res, next) => {
    // console.log('CREATE EMPTY REQUEST'); 
    if(req.body.pass === 'tabme123'){
        var newTLink  = await TLink.create({}).then( (obj, err)=> {
            // console.log(obj, err);
            if(!err){
                res.status(200).json({link_data:obj, success:true});
            }else{
                res.status(200).json({link_data:obj, success:false});
            }
        });
    }else{
        res.status(200).json({ success:false});
    }
    
});


// router.post('/create', async (req, res, next) => {
//     // console.log('Hello link'); 
//     var newPayment  = await link.create({}).then( (obj, err)=> {
//         // console.log(obj, err);
//     });
// });

// To get link with gastro Id

// router.post('/get/user', async (req, res, next) => {
//     /*
//         - Get - user side with gastro Id and link Value
//         - req - restaurant_id and value (actual code)
//     */
//    var request = req.body;
//    // console.log('link USER REQUEST ', req.body)
//    TLink.findOne({gastro_id: request.restaurant_id, link:request.value}).then( (obj, err)=> {    
//     if(!err){
//         // if not null
//         if(obj){
//             res.status(200).json({link_data:obj, success:true}) 
//         }else{
//             res.status(200).json({link_data:null, success:false})             
//         }
//     }else{
//             res.status(200).json({link_data:null, success:false}) 
//     }        
//     });
// });

router.post('/get/restaurant', async (req, res, next) => {
    /*
        - Get for restaurant with gastro Id 
        - req - restaurant_id
    */
   var request = req.body;
   // console.log('TLinks RESTAURANT REQUEST ')
   TLink.find({gastro_id: request.restaurant_id, deleted:false}).then(async (obj, err)=> {    
    //    console.log(request, obj, err)
    if(!err){
        if(obj.length > 0){
            res.status(200).json({link_data:obj[0], success:true}) 
        }else{
            // create 
            var new_tlink = {
                gastro_id:request.restaurant_id,
                active:true,
                deleted:false,
                links:[{
                        label:"Menu",
                        link_address:`menu`,
                        type:"default",
                        active:true
                    },{
                    label:"About",
                    link_address:`about`,
                    type:"default",
                    active:false
                    },
                    {
                        label:"Delivery",
                        link_address:`delivery`,
                        type:"default",
                        active:false
                    },
                    {
                        label:"Pickup",
                        link_address:`pickup`,
                        type:"default",
                        active:false
                    },
                    {
                        label:"Payments",
                        link_address:`pay`,
                        type:"default",
                        active:false
                    }]
            }
            await TLink.create(new_tlink).then( (obj, err)=> {
                // console.log('NEW LINK',obj, err);
                if(!err && obj){
                    return res.status(200).json({link_data:obj, success:true});
                }else{
                    return res.status(200).json({link_data:obj, success:false});
                }
            });
        }
    }else{
            res.status(200).json({link_data:null, success:false}) 
    }        
    });
});

router.post('/list', async (req, res, next) => {
    /*
        - List all linkcode public api.
    */
   var request = req.body;

   // console.log('Link LIST REQUEST ', req.body)
   TLink.find({deleted:request.deleted ? request.deleted : false}).sort({createdAt: -1}).exec((err, list)=>{    
    if(!err){
            res.status(200).json({links_data:list[0], success:true}) 
    }else{
            res.status(200).json({links_data:null, success:false}) 
    }        
    });
});

router.post('/verify', async (req, res, next) => {
    // console.log('link VERIFY REQUEST - ',req.body); 
    try{
    // get with linkcode ID test - 6064747ddb66631e61eeb9fb
    TLink.findOne({_id: req.body._id}).then( (obj, err)=> {    
        if(!err){
            if(obj)
                res.status(200).json({link_data:obj, success:true}) 
            else
                res.status(200).json({link_data:null, success:false}) 
        }else{
                res.status(200).json({link_data:null, success:false}) 
        }        
        });
    }catch(e){
        res.status(200).json({link_data:null, success:false}) 
    }
});



router.post('/add', async (req, res, next) => {
    // console.log('Link CREATE REQUEST - ',req.body); 
    // // console.log('CREATE EMPTY REQUEST'); 
    /*
            - gastro_id (id)
            - link (string)
            - discountpercent (number)
            - discount (number)
            - payment_types []
            - options []
            - active Bool 
    */
    var request = req.body;

    // console.log(request);
    // TODO: Add header autentication
    try{
        if(true){
            var newTLink  = await TLink.create(request).then( (obj, err)=> {
                // console.log(obj, err);
                if(!err && obj){
                    return res.status(200).json({link_data:obj, success:true});
                }else{
                    return res.status(200).json({link_data:obj, success:false});
                }
            });
        }else{
            return res.status(200).json({ success:false});
        }
    }catch(e){
        // console.log('TLINK CREATE ERR ',e);
        return res.status(200).json({ success:false});
    }
});


router.post('/update', async (req, res, next) => {
    // console.log('TLINK UPDATE REQUEST - ',req.body); 
    /*
        - gastro_id (id)
        - label (string)
        - link_address (string)
        - options []
        - active Bool 
    */
    var request = req.body;
    // console.log(request);
    try{
        if(true){
            var newTLink  = await TLink.findOneAndUpdate({_id:request._id}, removeEmptyOrNull(request)).then( (obj, err)=> {
                // console.log(obj, err);
                if(!err && obj){
                    res.status(200).json({link_data:obj, success:true});
                }else{
                    res.status(200).json({link_data:obj, success:false});
                }
            });
        }else{
            res.status(200).json({ success:false});
        }
    }catch(e){
        // console.log('link UPDATE ERR ',e);
        return res.status(200).json({ success:false});
    }
});

router.post('/delete', async (req, res, next) => {
    // console.log('link DELETE REQUEST - ',req.body); 
    /*
        - gastro_id (id)
        - link (string)
        - discountpercent (number)
        - discount (number)
        - payment_types []
        - options []
        - active Bool 
    */
    var request = req.body;
    // console.log(request);
    try{
        if(true){
            var newTLink  = await TLink.findOneAndUpdate({_id:request._id}, {deleted:true}).then( (obj, err)=> {
                // console.log(obj, err);
                if(!err && obj){
                    res.status(200).json({link_data:obj, success:true});
                }else{
                    res.status(200).json({link_data:obj, success:false});
                }
            });
        }else{
            res.status(200).json({ success:false});
        }
    }catch(e){
        // console.log('link UPDATE DELETE ERR ',e);
        return res.status(200).json({ success:false});
    }
});


module.exports = router;