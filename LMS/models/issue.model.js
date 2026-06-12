let mongoose=require('mongoose')

let issueSchema = new mongoose.Schema({
    student:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'User',
        required:true
    },
    book:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'Book'
    },
    issueDate:{
        type:Date,
         default:Date.now
    },
    returnDate:Date,
     returned:{
        type:Boolean,
        default:false
    },
    actualReturnDate:{
        type:Date
    },
    fine:{
        type:Number,
        default:0
    },
   
})
let Issue =mongoose.model('Issue',issueSchema)

module.exports=Issue;