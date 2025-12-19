const mongoose = require('mongoose');
const Schema = mongoose.Schema;

// const optionValueSchema = new Schema({
//     value:{
//         type:String
//     },
//     addPrice:{
//         type:Number,
//     }
// },{timestamps: true});

// const optionSchema = new Schema({
//     title:{
//         type:String
//     }, 
//     type:{
//         type:String
//     },
//     required:{
//         type:Boolean
//     },
//     values:[optionValueSchema],
//     calculation_type:{
//         type:String,
//         default:'default'
//     }

// },{timestamps: true});

const itemSchema = new Schema({
    name: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: false,
        default: ""
    },
    category:{
        type:String,
        required: true,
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
    veg:{
        type:String
    },
    active:{
        type:Boolean,
        default:true,
        required:false
    },
    options:{
        type:[],
        default:[],
        required:false
    },
    image:{
        type:Boolean,
        required:true,
        default:false
    },
    images:{
        type:[],
        default:[],
        required:false
    },
    item_discount:{
        type:Object,
        default:{
            flat:0,
            percent:0,
            effective:0,
            promo_id:"-"
        }
    },
    allergens:{
        type:[],
        default:[],
        required:false
    },
    metadata:{
        type:Object,
        default:{},
        required:false
    },
    upcharges:{
        type:Object,
        default:{},
        required:false
    },
    taxes:{
        type:[],
        default:[],
        required:false
    },
    energy_levels:{
        type:Object,
        default:{
            show:false,
            Calories:0,
        },
        required:false
    },
    hour_group_id:{
        type:String,
        required:false,
        default:"default"
    },
    
},{timestamps: true});

const menuSchema = new Schema({
    name: {
        type: String,
        required: true,
        default:"MY DEFAULT MENU"
    },
    menu_type:{
        type: String,
        required: true,
        default:"DEFAULT" 
    },
    dishes:{
        type:[itemSchema],
        required:true,
        default:[]
    },
    owner_id:{
        type:String,
        required: true,
        default:"not-set"
    },
    categories:{
        type:[],
        required:false,
        default:[]
    },
    subcategories:{
        type:[],
        required:false,
        default:[]
    },
    all_modifiers:{
        type:[],
        required:false,
        default:[]
    },
    items:{
        type:[],
        required:true,
        default:[]
    },
    config:{
        type:Object,
        default:{
            modifier_groups:[],
            tax_groups:[],
            hour_groups:[]
        },
        required:true
    },
    display_options:{
        type:Object,
        default:{
            timings:{start:"00:00", stop:"00:00"},
            days_of_week:[],
        }
    }

},{timestamps: true});

var Menu2 = mongoose.model('Menu2', menuSchema);
module.exports = Menu2;

