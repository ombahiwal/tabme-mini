const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PaymentLiteSchema = new Schema({
    user:{
      type:Object,
      required:true, 
      default:{}
    },
    payment:{
      type:Object,
      required:true, 
      default:{
          payment_type:"qr",
          method:"-",
          amount:0.0,
          currency:"EUR",
      }
    },
    merchant:{
        type:Object,
        required:true, 
        default:{
            merchant_id:"",
            merchant_type:"",
        } 
    },
    merchant_id:{
        type:String,
        required:false,
        default:"-"
    },
    request_payload:{
        type:Object,
        required:false,
        default:{},
    },
    api_response:{
        type:Object,
        required:true,
        default:{}
    },
    alias:{
        type:String,
        required:false,
        default:""
    },
    state:{
        type:String,
        required:true,
        default:'initiated'
    },
    meta_data:{
        type:Object,
        required:false,
        default:{}
    },
    user_note:{
        type:String,
        required:false, 
        default:null
    }
},{timestamps: true});


var PaymentLite = mongoose.model('PaymentLite', PaymentLiteSchema);

module.exports = PaymentLite;