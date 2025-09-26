const express = require('express')
const session = require('express-session')
const Controller = require('./controllers/controller')
const app = express()
const port = 3000

app.set('view engine', 'ejs')
app.use(express.urlencoded({extended:false}))

app.use(session({
  secret: 'rahasia', 
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: false, 
    httpOnly: true,
    maxAge: 3600000 
  }
}))

app.use((req, res, next) => {
  res.locals.user = req.session.User || null;
  next();
});

app.get('/', Controller.home)

// --Customer--
app.get('/add', Controller.getMerchantAdd)
app.post('/add', Controller.postMerchantAdd)
app.get('/merchant/:merchantId', Controller.merchantFoodById)

// --Admin--
app.get('/merchant/:merchantId/add', Controller.getFoodAdd)
app.post('/merchant/:merchantId/add', Controller.postFoodAdd)
app.post('/merchant/:merchantId/buy', Controller.create)
app.get('/merchant/:merchantId/edit/:beverageId', Controller.getFoodEdit)
app.post('/merchant/:merchantId/edit/:beverageId', Controller.postFoodedit)
app.get('/merchant/:merchantId/delete/:beverageId', Controller.deleteFood)

// --login-logout--
app.get('/register', Controller.getRegister)
app.post('/register', Controller.postRegister)
app.get('/login', Controller.getLogin)
app.post('/login', Controller.postLogin)
app.get('/logout', Controller.logout)


app.listen(port, () => {
  console.log(`Example app listening on port ${port}`)
})