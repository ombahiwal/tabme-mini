const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const optionValueSchema = new Schema({
    value:{
        type:String
    },
    addPrice:{
        type:Number,
    },
    description:{
        type:String,
        required:false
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
        required: true,
    },
    category:{
        type:String,
        required: false    
    },
    price:{
        type: Number,
        require: true
    },
    allergen:{
        type:String,
        required:true,
    },
    active:{
        type:Boolean,
        required:false,
        default:true
    },
    image:{
        type:String,
        required:true,
        default:'false'
    },
    options:[optionSchema],
},{timestamps: true});

var Dishes = mongoose.model('Dish', dishSchema);
module.exports = Dishes;