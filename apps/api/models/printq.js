const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const PrintQSchema = new Schema({
    m_id: {
        type: String,
        required: false
    },
    type: {
        type: String,
        required: true,
        default:"ORDER"
    },
    status: {
        type: String,
        required: true,
        default:"QUEUED"
    },
    options:{
        type:[],
        required:false,
        default:[]
    },
    job:{
        type:Object,
        required:false,
        default:{}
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
    }
},{timestamps: true});


var PrintQ = mongoose.model('PrintQ', PrintQSchema);

module.exports = PrintQ;