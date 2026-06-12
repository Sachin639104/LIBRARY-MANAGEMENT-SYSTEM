let mongoose = require('mongoose')
let express =require('express')
let session=require('express-session')
const connectDB = require('./config/connectdb')
const Router =require('./routes/library.route')
let app = express()

app.set('view engine','ejs')
app.use(express.urlencoded({extended:true}))
app.use(express.json())
app.use(express.static('public'))

connectDB();


app.use(session({
    secret: 'lms-secret',
    resave: false,
    saveUninitialized: false
}))

app.use('/',Router)


app.listen(5000,()=>{
    console.log('server is running http://localhost:5000');
})