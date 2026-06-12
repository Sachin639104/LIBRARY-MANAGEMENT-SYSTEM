let mongoose =require('mongoose')
let User = require('../models/library.model')
let Book=  require('../models/book.model')
let Issue=require('../models/issue.model')

//register page
let register = (req,res)=>{
    res.render('register',{err:null})
}

 let register_page = async(req,res)=>{

    let {name,email,password,cpassword,role,phone}=req.body;
  
    if(password !== cpassword){
        return res.render('register',{ err:'passwords match nahi hua'});
       }
     let exitingemail = await User.findOne({email});

    if(exitingemail)
        return res.render('register',{err:'email existing already!'})

    let allowRoles =['admin' ,'student']
    if(!allowRoles.includes(role)){
        role='student';
    }
    try{
    await User.create({name,email,password,role,phone})
    res.redirect('/login-page? msg = Registration successfull!! ')
    }catch(err){
      let error = Object.values(err.errors)[0].message;
      res.render('register',{err :error})
    }
}

// login-page

let login = (req,res)=>{
    res.render('login-page',{err:null})
 }

let login_page = async(req,res)=>{
    let {email, password }=req.body;

    let user = await User.findOne({email}) 
    if(!user){
        return res.render('login-page',{ err:'email not exist!'});
       }

    if(user.password !== password){
        return res.render('login-page',{ err:'passwords not exist'});
       }

       //req.session.user=user;

    if(user.role==="admin"){
        res.redirect('/adminDashboard')
    }else{
        req.session.user=user;
        console.log("session set " ,req.session.user)
    res.redirect('/userDashboard')
    }

}
// admin dashboard
let adminDashboard = async(req,res)=>{

    let totalUsers= await User.countDocuments({role:'student'});
    let totalBooks= await Book.countDocuments();
    let totalQuantity= await Book.aggregate([{$group:{_id:null ,total:{$sum :'$quantity'}}}]);
    let issuedBooks= await Issue.countDocuments({returned: false});
    let returnedBooks= await Issue.countDocuments({returned: true});

    let today = new Date();
    let lateBooks= await Issue.countDocuments({returned: false ,returnDate:{$lt:today}});

    let totalFine= await Issue.aggregate([{$group:{_id:null ,total:{$sum :'$fine'}}}]);

    res.render('admin/adminDashboard',{
      totalUsers,totalBooks,
      totalQuantity:totalQuantity[0]?.total||0,
      issuedBooks,returnedBooks,lateBooks,
      totalFine:totalFine[0]?.total||0  
    })
}
//admin/all-user  and delete
let alluser = async(req,res)=>{
  let users= await User.find({ });
  res.render('admin/all-users',{users})
}
   let deleteUser= async(req,res)=>{
        try{
           if(!mongoose.Types.ObjectId.isValid(req.params.id))
            return res.render('add-users',{message:'invalid id!'})
     await User.findByIdAndDelete(req.params.id,req.body)

        res.redirect('/all-users?msg=record has been delete!!')
}catch(err){
  res.redirect('/all-users',{message:err})
}}


//admin  add-book
let bookPage = (req,res)=>{
    res.render('admin/add-book',{err:null , success:null})
}
let addBook =async (req,res)=>{
    let {title,author,category,quantity}=req.body;
    try{
     let books= await Book.create({title,author,category,quantity});
       return res.render('admin/add-book',{err:null , success:'book suceesfully saved!'})
       
}catch(e){
return res.render('admin/add-book',{err:e.message ,success:'null'})
}
}
//show all books edit and delete
let showBook = async(req,res)=>{
  let books= await Book.find({ });
  res.render('admin/all-book',{books})
}

let edit= async(req,res)=>{
    let book= await Book.findById(req.params.id)
    if(!book){
        return res.redirect('/all-book');
    }
    res.render('admin/edit-book',{book})
}
 let editBook= async(req,res)=>{
    let book= await Book.findByIdAndUpdate(req.params.id,req.body)
        res.redirect('/all-book?msg=record has been updated!!')
    }

let deleteBook= async(req,res)=>{
     await Book.findByIdAndDelete(req.params.id)
        res.redirect('/all-book');
  }

//issued book

let issueBOOK=async(req,res)=>{
  let issues= await Issue.find({returned: false})
  .populate('student')
  .populate('book')
  issues = issues.filter(i=>i.book !== null && i.student !== null);
  res.render('admin/issued-book',{issues : issues})
}

// overdue book it means return with fine charges
let overdueBOOK=async(req,res)=>{
    let today = new Date();
  let iss= await Issue.find({returned: false}) //return date h
  .populate('student')
  .populate('book')
  let issues = iss.filter(i=>{
    i.book !== null && i.student !== null
      new Date(i.returnDate)<today;
     });
  res.render('admin/overdue-book',{issues})
}

//fines
let allFines =async(req,res)=>{
    let today = new Date ();

    let issues =await Issue.find({returned:false})
     .populate('student')
     .populate('book')
 issues = issues.filter(i=>i.book !== null && i.student !== null);

    let fineData =issues.map(issue =>{
        let returnDate =new Date(issue.returnDate);
        let lateDays=Math.floor((today-returnDate)/(1000*60*60*24));
        let fine =lateDays > 0 ? lataeDays*5 :0;
        return {issue ,returnDate, fine}
    })
    res.render('admin/all-fine',{fineData})
}
// user--> student part start
//user dashboard
// ========== USER DASHBOARD ==========
let userDashboard = (req, res) => {
    res.render('student/userDashboard', {
     user:req.session.user
    })
}

// ========== ALL BOOKS ==========
let studentAllBooks = async(req, res) => {
    let show = await Book.find({});
    res.render('student/show-all-book', { show , user: req.session.user })
}

// ========== ISSUE BOOK PAGE ==========
let issueBookPage = async(req, res) => {
    let {bookId,studentId} = req.params;
    const book=await Book.findById(bookId);
    const student=await User.findById(studentId);
    res.render('student/issue-book', { book ,student })
}

// ========== ISSUE BOOK ==========
let issueBook = async(req, res) => {
    try{
    const {bookId , studentId}=req.params;

    let count = await Issue.countDocuments({
        student: studentId,
        returned: false
    });

    if(count >= 3){
        return res.send('Maximum 3 boooks allow');
    }

    // Quantity check
    let book = await Book.findById(bookId);
    if(book.quantity <= 0){
        return res.send('book not available');
    }

    // Return date 14 din baad
    let returnDate = new Date();
    returnDate.setDate(returnDate.getDate() + 14);

    // Issue banao
    await Issue.create({
        student: studentId,
        book: bookId,
        issueDate:new Date(),
        returnDate:returnDate
    });

    // Quantity -1
     await Book.findByIdAndUpdate(bookId, {$inc:{quantity:-1}
    });

      res.redirect('/userDashboard');
}catch(err){
 console.log(err);
 res.send('error issued'+err.message)
}
};

// my book
let myBook= async(req,res)=>{
    let issues = await Issue.find({student:req.session.user._id ,returned: false})
    .populate('book')
    issues = issues.filter(issue=>issue.book !== null);
    res.render('student/my-book',{issues})
}
//my fine
let myFine= async(req,res)=>{
    let issues = await Issue.find({student:req.session.user._id})
    .populate('book')
    issues = issues.filter(issue=>issue.book !== null);
    res.render('student/my-fine',{issues})

}
//retuern
let returnBook = async(req,res)=>{
    let issue = await Issue.findById(req.params.id);
 //fine calculate
 
 let today = new Date();
 let returnDate= new Date(issue.returnDate);
 let lateDays =Math.floor((today - returnDate)/(1000*60*60*24));
 let fine =lateDays>0?lateDays*5:0;
//issue uodate

await Issue.findByIdAndUpdate(req.params.id,{
    returned:true,
    actualReturnDate:today,
    fine:fine
})
 await Book.findByIdAndUpdate(issue.book,{$inc:{quantity:1}});
res.redirect('/my-book')
}

module.exports={register ,register_page ,login
     ,login_page ,adminDashboard ,userDashboard ,
     alluser ,deleteUser ,
    bookPage,addBook,showBook ,edit ,editBook ,deleteBook,
      issueBOOK,overdueBOOK , allFines,
    
    studentAllBooks,issueBookPage,issueBook,
       myBook,myFine,returnBook   };