const jwt = require('jsonwebtoken');
const tabme_secret = "tabme-secret-2021-abcxyz";


function createToken(){
    var token = jwt.sign({ id: user._id }, tabme_secret, {
        expiresIn: 86400 // expires in 24 hours
      });
      console.log(token);
    return token;
}

