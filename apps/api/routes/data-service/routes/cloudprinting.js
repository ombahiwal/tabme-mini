const express = require('express');
const router = express.Router();
const PrintQ = require('../../../models/printq');
const removeEmptyOrNull = (obj) => {
    Object.keys(obj).forEach(k =>
      (obj[k] && typeof obj[k] === 'object') && removeEmptyOrNull(obj[k]) ||
      (!obj[k] && obj[k] !== undefined) && delete obj[k]);
    return obj;
};

router.post('/cloud/rpi/job/get', async (req, res, next) => {
    // console.log('Get Print Job RPI ');
    await  PrintQ.find({m_id:req.body.m_id, active:true }, (err, queue)=>{
        if(!err){
            res.status(200).json({success:true, queue:queue});
        }else{
            res.status(200).json({success:false, queue:[]});
        }
    });
});

router.post('/cloud/rpi/job/enqueue', async (req, res, next) => {
    // console.log('Print Job RPI ');
    PrintQ.create(req.body.job).then((resolve, reject)=>{
        // Some code
        if(resolve){
            return res.status(200).json({msg:"Success!", success:true});
        }else{
            return res.status(200).json({msg:"Failure!", success:false});
        }
    }).catch((er)=>{
    // console.log(er)
        return res.status(200).json({msg:"Failure!", success:false});
    });
});

router.post('/cloud/rpi/job/dequeue', async (req, res, next) => {
    // console.log('Print Job RPI Dequeue - ', req.body.job_id);
    var update_active = new Object();
    update_active.status = "DEQUEUED";
    update_active.active ='false';
    // // console.log(removeEmptyOrNull(update_active), req.body)
    await PrintQ.findOneAndUpdate({_id:req.body.job_id},update_active, (err, job)=>{
        if(!err){
          if(job)
            return res.status(200).json({msg:"Job Updated!", success:true});
          else
            return res.status(200).json({msg:"Job Not Updated, Some Error Occured!", success:false});
        }else{// console.log(err);
        }

      }).exec().catch(e=>{
        // console.log("Job Request : Not Found", e);
        return res.status(200).json({msg:"Job Not Found!", success:false});
      });
});

module.exports = router