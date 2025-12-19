const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const TLinkSchema = new Schema({
    gastro_id: {
        type: String,
        required: false
    },
    links:{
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


var TLink = mongoose.model('Tlink', TLinkSchema);

module.exports = TLink;