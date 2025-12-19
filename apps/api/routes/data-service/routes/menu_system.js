var express = require('express');
var router = express.Router();
// Auth JWT
const Menu = require('../../../models/menu2');
const MenuConfig = require('../../../models/menu_config');

function baseURLParserGet(burl, getIndex){
    return burl.split('/').at(getIndex);  
}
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

router.post('/add/menu', (req, res)=>{
    var token = req.body.token;
    console.log('Add menu request', req.body.menu);
  
    /* Auth Gastro
      Gastro.findOne( {email:req.body.user.email},(err, gastro)=> {
          console.log(gastro);
      });
    */
  
     Menu.findOne({owner_id:req.body.menu.owner_id, name:req.body.menu.name},(err, menu)=> {
          console.log("Addition Request for Menu:", menu);
          if(menu===null){
              try{
                  var newMenu = Menu.create(req.body.menu).then((resolve, reject)=>{
                          // Some code
                          if(resolve){
                              return res.status(200).json({msg:"SUCCESS", success:true});
                          }else{
                              return res.status(200).json({msg:"FAILURE", success:false});
                          }
                  }).catch((er)=>{
                      console.log(er);
                      return res.status(200).json({msg:"FAILURE", success:false});
                  });
                  // var error = newMenu.validateSync();
                 
              }catch(e){
                  console.log(e);
              }
          }else{
              return res.status(200).json({msg:"ALREADY_EXISTS", success:false});
          }
  
      });
    
  
  });

router.post('/create/default', (req, res)=>{
  
  /*
  requestbody
  owner_id,
  type
  */
      try{

      switch(req.body.type){
        case 'menu_config':
        const DefaultMenuConfig = {
          owner_id:req.body.owner_id
        };
        var newMenuConfig = MenuConfig.create(DefaultMenuConfig).then((resolve, reject)=>{
          // Some code
          // console.log(resolve)
            if(resolve){
                return res.status(200).json({msg:"SUCCESS", success:true, menu_config:resolve});
            }else{
                return res.status(200).json({msg:"FAILURE", success:false, menu_config:null});
            }
          }).catch((er)=>{
          console.log(er);
          return res.status(200).json({msg:"FAILURE", success:false});
          });
        break;
        case 'modifier_group':
        
        MenuConfig.findOne( {owner_id:req.body.owner_id},(err2, menuconfigfromdb)=> {
          // Error call back - server error
          if (err2) return false;
          if(menuconfigfromdb!==null){
              console.log(menuconfigfromdb);
              var newModGroups = menuconfigfromdb.modifier_groups
              newModGroups.push({
                title:"test",
                optional_id:"Optional ID test",
                type:"single",
                required:true,
                values:[],
                calculation_type:'default'
              })
              var update_params = {
                modifier_groups:newModGroups
              }
              console.log(update_params)
              var newMenuConfig = MenuConfig.findOneAndUpdate({owner_id:req.body.owner_id},update_params, (err, menu_config)=>{
                if(!err){
                  console.log(err)
                  if(menu_config){
                    // fetch and send updated menuconfig
                    MenuConfig.findOne( {owner_id:req.body.owner_id},(err2, menuconfigfromdb)=> {
                      return res.status(200).json({msg:"Menu Config Updated!", success:true, menu_config:menuconfigfromdb});
                    });
                      
                  }

                  else
                    return res.status(200).json({msg:"Menu Not Updated, Some Error Occured!", success:false});
                }else{
                  // console.log(err);
                }
            
              }).exec().catch(e=>{
                // console.log("Menu Request : Not Found", e);
                return res.status(200).json({msg:"Menu Not Found!", success:false});
              });

          }else{
            // Config is not valid or Malicious Token.
            return false;
          }
        }).exec().catch(e=>{
          // console.log("Menu Request : Not Found", e);
          return res.status(200).json({msg:"Menu Config Not Found!", success:false});
        });
        
        break;
        default:
        const DefaultMenu = {
          owner_id:req.body.owner_id
        };
          var newMenu = Menu.create(DefaultMenu).then((resolve, reject)=>{
                // Some code
                // console.log(resolve)
                if(resolve){
                    return res.status(200).json({msg:"SUCCESS", success:true, menu:resolve});
                }else{
                    return res.status(200).json({msg:"FAILURE", success:false, menu:null});
                }
            }).catch((er)=>{
            console.log(er);
            return res.status(200).json({msg:"FAILURE", success:false});
            });
      }
      }catch(e){
          console.log(e);
      }
});


router.post('/update', async (req, res)=>{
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

router.post('/fetchall', async (req, res)=>{

  /* 
  Find by owner_id
  Request Body 
    owner_id
    - gastro_id, restaurant_id
   */
  
  console.log("MENU Request : FETCH RST ALL - ", req.body.owner_id);
  try{
    var menus = await Menu.find({owner_id : req.body.owner_id}).sort({createdAt: -1}).exec((err, menu)=>{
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

// from restaurant id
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

router.post('/fetch/menuconfig', (req, res)=>{
  try{
  MenuConfig.findOne( {owner_id:req.body.owner_id},(err, menuc)=> {
    // console.log("GET Request for Menu:", req.body.menu_id);
    if(menuc!==null){
      return res.status(200).json({msg:"Menu Config Found!", success:true, menuconfig:menuc});
    }else{
      var newMenuConfig = MenuConfig.create({owner_id:req.body.owner_id}).then((resolve, reject)=>{
        // Some code
        console.log(resolve)
        if(resolve){
            return res.status(200).json({msg:"Created New Menu Config", menuconfig:resolve, success:true});
        }else{
            return res.status(200).json({msg:"FAILURE", success:false});
        }
          }).catch((er)=>{
              console.log(er);
              // return res.status(200).json({msg:"FAILURE", success:false});
          });
        // return res.status(200).json({msg:"Menu Config Not Exists!", success:false});
    }
  });
  }catch(e){
    return res.status(200).json({msg:"Some Error Occured!", success:false});
  }
});



// Config operations
router.post('/:pool/:type', async (req, res)=>{
  // console.log('ITEM -',req.body.owner_id, req.body.items);
  // Array of Items (items)
  /*
    Cats, 
    SubCats,


  */
  console.log(req.params.pool, req.params.type, req.body);

  MenuConfig.findOne( {owner_id:req.body.owner_id},(err2, menuconfigfromdb)=> {
    // Error call back - server error
    if (err2) return false;
    if(menuconfigfromdb!==null){
        var update_params;
        console.log(menuconfigfromdb);
        switch(req.params.pool){

          // ITEMS
          case 'item':
          var newItems = menuconfigfromdb.items;
          // baseURLParserGet(req.baseUrl, -1);
  
          switch(req.params.type){
            case 'add':
              newItems.push(...req.body.items);
              break;
  
            case 'remove':
              // newItems = newItems.filter((item) => item._id !== req.body.items._id);
              newItems = newItems.filter( x => !req.body.items.has(x));
              break;
  
            case 'update':
              // newItems = newItems;
              // An array of Item Objects with ref of _id          
              newItems.map(obj => req.body.items.find(o => o._id === obj._id) || obj);
              break;
          }
          
           update_params = {
            items:newItems
          }

          break;

          // CATEGORIES
          // req - array of categories
          case 'category':
          var newCategories = menuconfigfromdb.categories;
          // baseURLParserGet(req.baseUrl, -1);
          
          switch(req.params.type){
            case 'add':
              newCategories.push(...req.body.cats);
              break;
  
            case 'remove':
              // newItems = newItems.filter((item) => item._id !== req.body.items._id);
              newCategories = newCategories.filter( x => !req.body.cats.has(x));
              break;
  
            case 'update':
              // newItems = newItems;
              // An array of Item Objects with ref of _id          
              newCategories.map(obj => req.body.cats.find(o => o._id === obj._id) || obj);
              break;
          }
          
         update_params = {
            categories:newCategories
          }
          break;

          // CATEGORIES
          // req - array of subcategories
          case 'subcategory':
          var newsubCategories = menuconfigfromdb.subcategories;
          // baseURLParserGet(req.baseUrl, -1);
          
          switch(req.params.type){
            case 'add':
              newsubCategories.push(...req.body.subcats);
              break;
  
            case 'remove':
              // newItems = newItems.filter((item) => item._id !== req.body.items._id);
              newsubCategories = newCategories.filter( x => !req.body.subcats.has(x));
              break;
  
            case 'update':
              // newItems = newItems;
              // An array of Item Objects with ref of _id          
              newsubCategories.map(obj => req.body.cats.find(o => o._id === obj._id) || obj);
              break;
          }
          
         update_params = {
            subcategories:newsubCategories
          }
          break;

        }

        console.log(update_params);
        var param_url_msg = req.params.pool + '/'+req.params.type;
        var newMenuConfig = MenuConfig.findOneAndUpdate({owner_id:req.body.owner_id},update_params, (err, menu_config)=>{
          if(!err){
            console.log(err)
            if(menu_config){
              // fetch and send updated menuconfig
              MenuConfig.findOne( {owner_id:req.body.owner_id},(err2, menuconfigfromdb)=> {
                return res.status(200).json({msg:param_url_msg, success:true, menu_config:menuconfigfromdb});
              });
            }
            else
              return res.status(200).json({msg:param_url_msg+'_error', success:false});
          }else{
            // console.log(err);
          }
      
        }).exec().catch(e=>{
          // console.log("Menu Request : Not Found", e);
          return res.status(200).json({msg:"Menu Not Found!", success:false});
        });

    }else{
      // Config is not valid or Malicious Token.
      return false;
    }
  }).exec().catch(e=>{
    // console.log("Menu Request : Not Found", e);
    return res.status(200).json({msg:"Menu Config Not Found!", success:false});
  });
});

module.exports = router;