let Router = require('express').Router();
let {register ,register_page ,login ,login_page ,adminDashboard ,
     userDashboard,alluser ,deleteUser,
     bookPage,addBook,showBook ,edit ,editBook ,deleteBook
      ,issueBOOK,overdueBOOK ,allFines,
      studentAllBooks,issueBookPage,issueBook,
      myBook,myFine,returnBook
       }= require('../controller/library.controller');
Router.get('/',register)
Router.get('/login-page',login)
Router.post('/register',register_page)
Router.post('/login-page',login_page)

Router.get('/adminDashboard',adminDashboard)
Router.get('/all-users', alluser)
Router.get('/delete-user/:id', deleteUser);


Router.get('/add-book',bookPage);
Router.post('/add-book',addBook)

Router.get('/all-book',showBook)

Router.get('/edit-book/:id',edit)
Router.post('/edit-book/:id',editBook)
Router.get('/delete-book/:id',deleteBook)

Router.get('/issued-book',issueBOOK)
Router.get('/overdue-book',overdueBOOK)

Router.get('/all-fine',allFines)

//user part
Router.get('/userDashboard', userDashboard)
Router.get('/show-all-book', studentAllBooks)
Router.get('/issue-book/:bookId/:studentId', issueBookPage)
Router.post('/issue-book/:bookId/:studentId', issueBook)

Router.get('/my-book', myBook)
Router.get('/my-fine', myFine)
Router.post('/return-book/:id', returnBook)


module.exports=Router;
