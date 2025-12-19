var express = require('express');
var router = express.Router();
// Auth JWT
const Menu = require('../../../models/menu2');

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

router.post('/', (req, res)=>{
  var token = req.body.token;
  console.log('Add menu request', req.body.menu);

  /* Auth Gastro
    Gastro.findOne( {email:req.body.user.email},(err, gastro)=> {
        console.log(gastro);
    });
  */

   Menu.findOne( {owner_id:req.body.menu.owner_id, name:req.body.menu.name},(err, menu)=> {
        console.log("Addition Request for Menu:", menu);
        if(menu===null){
            try{
                var newMenu = Menu.create(req.body.menu).then((resolve, reject)=>{
                        // Some code
                        if(resolve){
                            return res.status(200).json({msg:"Success!", success:true});
                        }else{
                            return res.status(200).json({msg:"Failure!", success:false});
                        }
                }).catch((er)=>{
                  console.log(er)
                    return res.status(200).json({msg:"Failure!", success:false});
                });
                // var error = newMenu.validateSync();
               
            }catch(e){
                console.log(e);
            }
        }else{
            return res.status(200).json({msg:"Menu with Name : "+req.body.menu.name+" Already Exists!", success:false});
        }

    });
  

});
module.exports = router;
