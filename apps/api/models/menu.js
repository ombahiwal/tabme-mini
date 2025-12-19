const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const optionValueSchema = new Schema({
    value:{
        type:String
    },
    addPrice:{
        type:Number,
    }
},{timestamps: true});

const optionSchema = new Schema({
    title:{
        type:String
    }, 
    type:{
        type:String
    },
    required:{
        type:Boolean
    },
    values:[optionValueSchema]
},{timestamps: true});

const dishSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: false,
    },
    category:{
        type:String,
        required: true    
    },
    subcategory:{
        type:String,
        required: false   
    },
    price:{
        type: Number,
        require: true
    },
    discount:{
        type: Number,
        default:0
    },
    allergen:{
        type:String,
        required:false,
    },
    allergenList:{
        type:[],
        default:[]
    },
    veg:{
        type:String
    },
    active: {
        type:Boolean,
        default:true,
        required:false
    },
    itemtype: {
        type:String,
        default:"A"
    },
    options:[optionSchema],
    image:{
        type:Boolean,
        required:true,
        default:false
    },
    
},{timestamps: true});

const menuSchema = new Schema({
    name: {
        type: String,
        required: true
    },
    dishes:{
        type:[dishSchema],
        required:true
    },
    owner_id:{
        type:String,
        required: true
    },
    categories:{
        type:[]
    },
    subcategories:{
        type:[]
    },
    allChoices:{
        type:[],
        required:false,
        default:[]
    }

    
},{timestamps: true});

var Menu = mongoose.model('Menu', menuSchema);
module.exports = Menu;


/*

{
            paypal_client_id:"",
            delivery:{
                delivery_msg:,
                delivery_fee:0.00,
                delivery_time:25,
                delivery_open:true
            },
            pickup:{
                pickup_msg:"",
                pickup_address:"",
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
*/