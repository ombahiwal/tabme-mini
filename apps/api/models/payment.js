const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PaymentSchema = new Schema({
    tablenum: {
        type: String,
        required: false
    },
    user:{
      type:Object,
      required:true, 
      default:{}
    },
    gastro_id:{
        type:String,
        required:true
    },
    request_payload:{
        type:Object,
        required:true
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
    success:{
        type:Boolean,
        required:true,
        default:false
    },
    method:{
        type:String,
        required:true,
        default:"Unknown"
    }
    
},{timestamps: true});


var Payment = mongoose.model('Payment', PaymentSchema);

module.exports = Payment;