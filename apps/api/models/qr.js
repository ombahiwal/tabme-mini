const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const QRSchema = new Schema({
    table_number: {
        type: String,
        required: false,
        default:null
    },
    gastro:{
        type:Object,
        required:true
    },
    gastro_url:{
        type:String,
        requred:false,
        default:""
    },
    alias:{
        type:String,
        required:false,
        default:""
    },
    label:{
        type:String, 
        required:false,
        default:""
    },
    metadata:{
        type:Object,
        required:false, 
        default:{}
    }
    

},{timestamps: true});


var QR = mongoose.model('QRCode', QRSchema);

module.exports = QR;