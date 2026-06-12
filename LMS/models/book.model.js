let mongoose=require('mongoose');
let bookSchema= new mongoose.Schema({
    title:{
        type:String,
        required:[true,'title required!!'],
    },
    author:{
        type:String,
        required:[true,'author required!!'],
    
    },
    category:{
       type:String,
        required:[true, 'category required'],
    },
    quantity:{
        type:Number,
        required:[true,'quantity required!!'],
    },
    createAt:{
        type:Date,
        default:Date.now
    }
});

let Book= mongoose.model('Book',bookSchema);

module.exports=Book;