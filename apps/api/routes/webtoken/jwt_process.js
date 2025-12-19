const jwt = require('jsonwebtoken');
const secret = "tabme-secret-2021-abcxyz";



exports.authCheck = (token)=>{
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


exports.createToken = (payload)=>{
    var token = jwt.sign(payload, secret, {
        expiresIn: 86400 * 2 // expires in 24 hours * 2
      });
      // console.log(token);
    return token;
}

exports.decodeToken = (token)=>{
  var decoded_token = jwt.verify(token, secret, (err,decoded) => {
    // console.log('DECODE', err, decoded);
    if(!err){
      return decoded
    }else{
      return false
    }
    
  });
  // console.log(decoded_token)
    // console.log(token);
  return decoded_token;
}

