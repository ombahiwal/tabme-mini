const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PromoSchema = new Schema({
    gastro_id: {
        type: String,
        required: false
    },
    promo: {
        type: String,
        required: true,
        default:"DEFAULT_CODE"
    },
    discountpercent:{
        type:Number, 
        required:true,
        default:0
    },
    discount:{
        type:Number, 
        required:false,
        default:0
    },
    payment_types:{
        type:[],
        required:false,
        default:[]
    },
    options:{
        type:[],
        required:false,
        default:[]
    },
    metadata:{
        type:Object,
        required:false,
        default:{}
    },
    active:{
        type:Boolean,
        required:true,
        default:true
    },
    deleted:{
        type:Boolean,
        required:true,
        default:false
    }
    
},{timestamps: true});


var Promo = mongoose.model('Promo', PromoSchema);

module.exports = Promo;