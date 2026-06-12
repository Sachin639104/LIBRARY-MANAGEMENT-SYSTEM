let mongoose=require('mongoose');
let connectDB=()=>{
     mongoose.connect('mongodb://localhost:27017/LMsystem')
.then(()=>console.log('databse connected!'))
.catch((err)=>console.log('database error', err))
}

module.exports=connectDB;