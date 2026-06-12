let mongoose=require('mongoose');
let userSchema= new mongoose.Schema({
    name:{
        type:String
    },
    email:{
        type:String,
        required:[true,'email is required!!'],
        unique:true,
    },
    password:{
    type:String,
    required:[true, 'password is required'],
    minlength:[4 , 'password must be 4 charactor!']
    },
    role:{
        type:String,
        enum:["admin" ,"student"],
        default:"student"
    },
    phone:{
        type:String,
        required:[true , 'phone number is required!'],
        minlength:[10, 'phone number must be 10 digit'],
        maxlength:[10, 'phone number must be 10 digit']
    }
});

let User= mongoose.model('User',userSchema);

module.exports=User;