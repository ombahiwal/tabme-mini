const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const VCodeSchema = new Schema({
    user_id: {
        type: String,
        required: false,
        default:""
    },
    vcode:{
        type:String,
        requred:false,
        default:""
    },
    initcode:{
        type:String,
        required:false,
        default:""
    },
    coronacode:{
        type:String,
        required:false,
        default:""
    }
    

},{timestamps: true});


var VCode = mongoose.model('VCode', VCodeSchema);

module.exports = VCode;