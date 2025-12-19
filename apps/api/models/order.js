const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const OrderSchema = new Schema({
    gastro_id: {
        type: String,
        required: false
    },
    user:{
        type:Object,
        required:true,
        default:{_id:null}
    },
    user_email:{
        type:String, 
        required:true,
        default:null 
    },
    rname:{
        type:String, 
        required:true,
        default:null
    },
    menu_id:{
        type:String, 
        required:false,
        default:""
    },
    tablenum:{
        type:Number,
        required:true,
        default:""
    },
    cart:{
        type:Object,
        required:false,
        default:{}
    },
    paymentInfo:{
        type:Object,
        required:true,
        default:{}
    },
   
    isComplete:{
        type:Boolean,
        required:true,
        default:false
    },
    open:{
        type:Boolean,
        required:true,
        default:true
    },
    status:{
        type:String,
        required:true,
        default:"Received"
    }
    
},{timestamps: true});


var Order = mongoose.model('Order', OrderSchema);

module.exports = Order;

 // metadata:{
    //   type:Object,
    //   required:false, 
    //   default:{
    //       pickup:{
    //         time:"00:00",
    //         date:new Date(),
    //       }
    //   }  
    // },