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

const modifierSchema = new Schema({
    title:{
        type:String
    },
    optional_id:{
        type:String,
        required:false,
        default:""
    },
    type:{
        type:String,
    },
    required:{
        type:Boolean
    },
    values:[optionValueSchema],
    calculation_type:{
        type:String,
        default:'default'
    }

},{timestamps: true});

const categorySchema = new Schema({
    name:{
        type:String,
        default:""
    },
    images:{
        type:[],
        default:[]
    },
    show_image:{
        type:Boolean,
        default:true
    },
    hour_group_ids:{
        type:[],
        default:[]
    }
},{timestamps: true});

const subCategorySchema = new Schema({
    name:{
        type:String,
        default:""
    },
    images:{
        type:[],
        default:[]
    },
    show_image:{
        type:Boolean,
        default:true
    },
    hour_group_ids:{
        type:[],
        default:[]
    }
},{timestamps: true});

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

const MenuConfigSchema = new Schema({
    owner_id:{
        type:String
    },
    subcategories:[subCategorySchema],
    categories:[categorySchema],
    modifier_groups:[modifierSchema],
    items:{
        type:[itemSchema],
        default:[]
    },
    surcharges:{
        type:[],
        default:[{label:"default", tax_flat:0, tax_percent:0, condition:false}]
    },
    hour_groups:[],

},{timestamps: true});

var MenuConfig = mongoose.model('MenuConfig', MenuConfigSchema);
module.exports = MenuConfig;
