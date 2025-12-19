const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const infoSchema = new Schema({
        paypal_client_id:{
            type:String,
            required:false,
            default:"-"
        },
        telegram_chat_id:{
            type:String,
            required:false, 
            default:"-"
        },
        razorpay_account_id:{
            type:String,
            required:false,
            default:"-"
        },
        winorder:{
            type:String,
            required:false,
            default:null
        },
        delivery:{
            type:Object, 
            required:false,
            default:{delivery_msg:"",
            delivery_fee:0.00,
            delivery_time:25,
            delivery_open:true}
        },
        pickup:{
            type:Object, 
            required:false,
            default:{
                pickup_msg:"",
                pickup_address:"",
                pickup_time:25,
                pickup_open:true
            }
        },
        table:{
            type:Object, 
            required:false,
            default:{
            table_open:true,
            table_msg:" ",
            table_time:25, 
            table_count:20,
            }
        }
    
},{timestamps: true});


const gastroInfoSchema = new Schema({
   
    fname: {
        type: String,
        required: true
    },
    lname: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    password: {
        type: String,
        required: true
    },
    city:{
        type:String,
        required:false
    },
    address: {
        type: String,
        required: true
    },
    country: {
        type: String,
        required: true
    },
    region: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: true
    },
    zip: {
        type: String,
        required: true
    },
    location:{
        type:String, 
        required:true
    },
    rname:{
        type:String,
        required:true
    },
    rphone: {
        type: String,
        required: true
    },
    bname: {
        type: String,
        required: false
    },
    logo:{
        type:String, 
        required:false
    },
    qr_url:{
        type:String,
        required:false
    },
    about:{
        required:false,
        type:String,
        default:""
    },
    image:{
        type:String,
        required:false,
        default:""
    },
    active_menu_id:{
        type:String,
        default:"",
        required:true
    },
    bank_code:{
        type:String,
        required:true,
        default:null,
    },
    bank_account_number:{
        type:String,
        required:true,
        default:null,
    },
    bank_beneficiary:{
        type:String,
        required:true,
        default:null,
    },
    alias:{
        type:String,
        required:true, 
        default:""
    },
    info:{
        type:infoSchema,
        required:false, 
        default:{
            razorpay_account_id:"",
            paypal_client_id:"",
            telegram_chat_id:"",
            delivery:{
                delivery_msg:" ",
                delivery_fee:0.00,
                delivery_time:25,
                delivery_open:true
            },
            pickup:{
                pickup_msg:" ",
                pickup_address:" ",
                pickup_time:25,
                pickup_open:true
            },
            table:{
                table_open:true,
                table_msg:" ",
                table_time:25, 
                table_count:20,
            }
        }
    },
    open:{
        type:Boolean,
        default:true,
        required:false
    },
    pickup_time:{
        type:String,
        required:false, 
        default:"-"
    },
    stripe_account_id:{
        type:String,
        required:false,
        default:""
    },
    time_opening:{
        type:String,
        required:false,
        default:"00:00"
    },
    time_closing:{
        type:String,
        required:false,
        default:"00:00"
    },
    payment_methods:{
        type:[],
        required:false,
        default:['stripe']
    },
    auto_accept:{
        type:Boolean,
        required:false,
        default:false
    },
    order_options:{
        type:[],
        required:false,
        default:['table', 'delivery', 'pickup']
    },
    mode:{
        type:Boolean,
        required:false,
        default:true
    },
},{timestamps: true});

var Gastro = mongoose.model('Gastro', gastroInfoSchema);

module.exports = Gastro;
