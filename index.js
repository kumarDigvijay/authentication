const express = require('express')
const app = express()
const session = require('express-session')
const bcrypt = require('bcryptjs')
const mongoose = require('mongoose')
const User = require('./mdels/userModel')
const MongoStore = require('connect-mongo')
//db connect
mongoose.connect('mongodb://127.0.0.1/user-Auth')
    .then(() => console.log('server is connected'))
    .catch(err => console.log(err))

//middleware
app.set('view engine', 'ejs')
app.use(express.urlencoded({ extended: false }))
app.use(express.json())

//session
app.use(session({
    secret: 'secretPassword',
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
        mongoUrl: 'mongodb://127.0.0.1:27017/userAuth-session',
        collectionName: 'auth-session'
    }),
    // cookie: 1000 * 60 * 60 * 24
}))
let checklogin = (req, res, next) => {
    if (req.session.user) {
        next()
    } else {
        res.redirect('login')
    }
}
app.get('/', checklogin, (req, res) => {
    res.send(`<h1>Home Page</h1>
         <p>${req.session.user}</p>
         <a href='/logout'>Logout</a>
         `)

})
app.get('/profile', checklogin, (req, res) => {
    res.send(`<h1>Profile Page</h1> 
        <p>${req.session.user}</p>
        <a href='/logout'>Logout</a>
        `)

})
app.get('/login', (req, res) => {
    if (req.session.user) {
        res.redirect('/')
    } else {
        res.render('login', { error: null })
    }
})
app.get('/register', (req, res) => {
    res.render('register', { error: null })
})
app.post('/register', async (req, res) => {
    const { username, userpassword } = req.body
    const hasedPassword = await bcrypt.hash(userpassword, 10)
    // res.send({ username, userpassword: hasedPassword })
    await User.create({ username, userpassword: hasedPassword })
    res.redirect('/login')
})


app.post('/login', async (req, res) => {
    const { username, userpassword } = req.body
    const user = await User.findOne({ username })
    // res.send(user)
    if (!user) return res.render('login', { error: 'user not found' })

    const isMatch = await bcrypt.compare(userpassword, user.userpassword)
    if (!isMatch) return res.render('login', { error: 'Invalid password' })
    // res.redirect('/')
    req.session.user = username
    res.redirect('/')
})

app.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login')
    })
})
app.listen(3000, () => {
    console.log(`server is on 3000`);
})